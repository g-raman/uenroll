import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@repo/ui/components/alert-dialog";
import { TRPCClientError } from "@trpc/client";
import type { CourseSearchResult } from "@repo/db/types";
import { useTRPC } from "@/router";
import { useQueryClient } from "@tanstack/react-query";
import { useDataParam } from "@/hooks/useDataParam";
import { useTermParam } from "@/hooks/useTermParam";
import {
  useGeneratorActions,
  useSchedules,
  useSelectedSchedule,
} from "@/stores/generatorStore";
import { useMode, useUserSettingsActions } from "@/stores/modeStore";
import { scheduleToSelected } from "@/utils/mappers/schedule";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@repo/ui/components/dropdown-menu";
import { Skeleton } from "@repo/ui/components/skeleton";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@repo/ui/components/input-group";
import { Button } from "@repo/ui/components/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@repo/ui/components/tooltip";
import moment from "moment";
import {
  ChevronDown,
  Info,
  Pencil,
  RefreshCw,
  Star,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { z } from "zod";

const storageKey = "uenroll.savedSchedule.v1";
const storagePrefix = "uenroll.savedSchedule.v2.";
const snapshotVersion = 2;
const savedSchedule = z.object({
  version: z.literal(snapshotVersion).default(snapshotVersion),
  term: z.string().min(1),
  selected: z.record(z.string(), z.array(z.string())),
  updatedAt: z.iso.datetime(),
  name: z.string().optional(),
});

type Snapshot = z.infer<typeof savedSchedule>;

function scheduleName(snapshot: Snapshot) {
  return snapshot.name ?? Object.keys(snapshot.selected).join(", ");
}

function ScheduleNameInput({
  name,
  onRename,
}: {
  name: string;
  onRename: (name: string) => void;
}) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <InputGroupInput
      className="relative z-10 mr-8 h-full truncate border-r border-input"
      aria-label={t("savedSchedule.name")}
      title={t("savedSchedule.name")}
      value={draft ?? name}
      onFocus={event => event.currentTarget.select()}
      onChange={event => setDraft(event.target.value)}
      onBlur={() => {
        if (draft !== null && draft.trim() !== name) onRename(draft.trim());
        setDraft(null);
      }}
      onKeyDown={event => {
        if (event.nativeEvent.isComposing) return;
        if (event.key === "Enter") event.currentTarget.blur();
        if (event.key === "Escape") setDraft(null);
      }}
    />
  );
}

function scheduleHash(term: string, selected: Snapshot["selected"]) {
  const courses = Object.keys(selected)
    .sort()
    .map(code => [code, [...new Set(selected[code])].sort()]);
  // FNV-1a over a canonical representation of the term and course selections.
  let hash = 0xcbf29ce484222325n;
  for (const byte of new TextEncoder().encode(
    JSON.stringify([term, courses]),
  )) {
    hash = BigInt.asUintN(64, (hash ^ BigInt(byte)) * 0x100000001b3n);
  }
  return hash.toString(16).padStart(16, "0");
}

function readSnapshot(key: string) {
  const raw = localStorage.getItem(key);
  if (!raw) return;
  try {
    return savedSchedule.parse(JSON.parse(raw));
  } catch {
    // Ignore damaged records while keeping other saved schedules available.
  }
}

function readSchedules() {
  const records: Record<string, Snapshot> = {};
  const keys = [storageKey];
  for (let index = 0; index < localStorage.length; index++) {
    const key = localStorage.key(index);
    if (key?.startsWith(storagePrefix)) keys.push(key);
  }
  for (const key of keys) {
    const snapshot = readSnapshot(key);
    if (snapshot)
      records[scheduleHash(snapshot.term, snapshot.selected)] = snapshot;
  }
  return records;
}

function deleteStoredSchedule(id: string) {
  const legacy = readSnapshot(storageKey);
  if (legacy && scheduleHash(legacy.term, legacy.selected) === id) {
    localStorage.removeItem(storageKey);
  }
  localStorage.removeItem(storagePrefix + id);
}

type CourseRefresh = {
  id: string;
  courses: CourseSearchResult[];
  missing: string[];
};

export function SavedSchedule({ children }: { children: React.ReactNode }) {
  const { t, i18n } = useTranslation();
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const [pending, setPending] = useState<CourseRefresh | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [records, setRecords] = useState<Record<string, Snapshot> | null>(null);
  const [term, setTerm] = useTermParam();
  const [data, setData] = useDataParam();
  const generating = useMode();
  const schedules = useSchedules();
  const index = useSelectedSchedule();
  const generated = index === null ? undefined : schedules[index];
  const selected = generating
    ? generated && scheduleToSelected(generated)
    : data;
  const { resetSchedules } = useGeneratorActions();
  const { toggleMode } = useUserSettingsActions();

  const hash =
    term && selected && Object.keys(selected).length
      ? scheduleHash(term, selected)
      : "";
  const saved = records?.[hash];
  const hasSelectedSessions =
    selected && Object.values(selected).some(sessions => sessions.length > 0);
  const savedEntries = Object.entries(records ?? {}).sort(([, a], [, b]) =>
    b.updatedAt.localeCompare(a.updatedAt),
  );

  useEffect(() => {
    function readSaved() {
      try {
        setRecords(readSchedules());
      } catch {
        setRecords({});
      }
    }
    function onStorage(event: StorageEvent) {
      if (
        event.key?.startsWith(storagePrefix) ||
        event.key === storageKey ||
        event.key === null
      )
        readSaved();
    }
    readSaved();
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  async function refresh() {
    if (!saved || refreshing) return;
    setRefreshing(true);
    try {
      const terms = await queryClient.fetchQuery(
        trpc.getAvailableTerms.queryOptions({ fresh: true }, { staleTime: 0 }),
      );
      if (!terms.some(term => term.value === saved.term)) {
        toast.warning(t("savedSchedule.termUnavailable"));
        return;
      }
      const codes = Object.keys(saved.selected);
      const results = await Promise.all(
        codes.map(async courseCode => {
          try {
            return await queryClient.fetchQuery(
              trpc.getCourseByTermAndCourseCode.queryOptions(
                { term: saved.term, courseCode, fresh: true },
                { staleTime: 0, retry: false },
              ),
            );
          } catch (error) {
            if (
              error instanceof TRPCClientError &&
              error.data?.code === "NOT_FOUND"
            )
              return null;
            throw error;
          }
        }),
      );
      const result = {
        id: hash,
        courses: results.filter(course => course !== null),
        missing: codes.filter((_, index) => results[index] === null),
      };
      if (result.missing.length) setPending(result);
      else applyRefresh(result);
    } catch {
      toast.error(t("savedSchedule.refreshError"));
    } finally {
      setRefreshing(false);
    }
  }

  function applyRefresh(result: CourseRefresh) {
    try {
      const records = readSchedules();
      const latest = records[result.id];
      if (!latest) return;
      const selected = { ...latest.selected };
      for (const code of result.missing) delete selected[code];
      const newId = scheduleHash(latest.term, selected);
      if (result.courses.length) {
        localStorage.setItem(
          storagePrefix + newId,
          JSON.stringify({
            ...(records[newId] ?? latest),
            selected,
            updatedAt: new Date().toISOString(),
          }),
        );
      }
      if (newId !== result.id) deleteStoredSchedule(result.id);
      setRecords(readSchedules());
      if (result.missing.length && hash === result.id) {
        resetSchedules();
        if (generating) toggleMode();
        void setData(result.courses.length ? selected : null);
      }
      for (const course of result.courses) {
        queryClient.setQueryData(
          trpc.getCourseByTermAndCourseCode.queryKey({
            term: latest.term,
            courseCode: course.courseCode,
          }),
          course,
        );
      }
    } catch {
      toast.error(t("savedSchedule.refreshError"));
    } finally {
      setPending(null);
    }
  }

  function save() {
    if (!hash || !hasSelectedSessions || saved) return;
    const snapshot: Snapshot = {
      version: snapshotVersion,
      term,
      selected,
      updatedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(storagePrefix + hash, JSON.stringify(snapshot));
      setRecords(readSchedules());
      toast.success(t("savedSchedule.success"));
    } catch {
      toast.error(t("savedSchedule.error"));
    }
  }

  function rename(name: string) {
    if (!saved) return;
    try {
      localStorage.setItem(
        storagePrefix + hash,
        JSON.stringify({ ...saved, name: name || undefined }),
      );
      setRecords(readSchedules());
    } catch {
      toast.error(t("savedSchedule.error"));
    }
  }

  function remove(id: string) {
    try {
      deleteStoredSchedule(id);
      setRecords(readSchedules());
    } catch {
      toast.error(t("savedSchedule.deleteError"));
    }
  }

  function open(id: string) {
    const snapshot = records?.[id];
    if (!snapshot) return;
    resetSchedules();
    if (generating) toggleMode();
    void setTerm(snapshot.term);
    void setData(snapshot.selected);
  }

  return (
    <>
      {pending && pending.id === hash && saved && (
        <AlertDialog
          open
          onOpenChange={open => {
            if (!open) setPending(null);
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {t("savedSchedule.missingTitle")}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {t("savedSchedule.missingCourses", {
                  courses: pending.missing.join(", "),
                })}{" "}
                {t(
                  pending.courses.length
                    ? "savedSchedule.overwritePrompt"
                    : "savedSchedule.emptyPrompt",
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t("savedSchedule.cancel")}</AlertDialogCancel>
              <AlertDialogAction onClick={() => applyRefresh(pending)}>
                {t(
                  pending.courses.length
                    ? "savedSchedule.overwrite"
                    : "savedSchedule.removeSchedule",
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
      <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:flex-nowrap @min-[56rem]/calendar:ml-auto @min-[56rem]/calendar:w-auto">
        <Tooltip>
          <TooltipTrigger
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-sm px-1.5 focus-visible:outline-2 focus-visible:outline-ring"
            aria-label={t(
              saved ? "savedSchedule.refresh" : "savedSchedule.info",
            )}
            aria-busy={saved && refreshing}
            onClick={saved ? refresh : undefined}
          >
            {saved ? (
              <RefreshCw
                className={
                  refreshing ? "size-4 motion-safe:animate-spin" : "size-4"
                }
                aria-hidden="true"
              />
            ) : (
              <Info className="size-4" aria-hidden="true" />
            )}
          </TooltipTrigger>
          <TooltipContent className="max-w-64">
            <p>{t("savedSchedule.localOnly")}</p>
            {saved && (
              <p className="mt-[1lh]">
                {t("savedSchedule.updated")}{" "}
                <time dateTime={saved.updatedAt}>
                  {i18n.language.startsWith("en")
                    ? moment(saved.updatedAt)
                        .locale("en")
                        .format("MMM Do, YYYY")
                    : new Date(saved.updatedAt).toLocaleDateString(
                        i18n.language,
                        {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        },
                      )}
                </time>
              </p>
            )}
          </TooltipContent>
        </Tooltip>
        {records === null ? (
          <Skeleton
            aria-busy="true"
            aria-label={t("savedSchedule.open")}
            className="h-10 min-w-0 flex-1 @min-[56rem]/calendar:w-56 @min-[56rem]/calendar:flex-initial"
          />
        ) : (
          <InputGroup className="h-10 flex-1 @min-[56rem]/calendar:w-56 @min-[56rem]/calendar:flex-initial">
            {saved && (
              <>
                <InputGroupAddon className="z-10 h-full w-8 shrink-0 justify-center border-r border-input pl-0">
                  <Pencil aria-hidden="true" />
                </InputGroupAddon>
                <ScheduleNameInput
                  key={hash}
                  name={scheduleName(saved)}
                  onRename={rename}
                />
              </>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label={t("savedSchedule.open")}
                render={
                  <Button
                    variant="ghost"
                    size="lg"
                    className="absolute -inset-px h-auto justify-end gap-0 px-0 font-normal"
                  />
                }
              >
                {!saved && (
                  <>
                    <span className="flex w-8 shrink-0 items-center justify-center self-stretch border-r border-input">
                      <Pencil
                        className="size-4 text-muted-foreground"
                        aria-hidden="true"
                      />
                    </span>
                    <span className="flex min-w-0 flex-1 items-center self-stretch border-r border-input px-1.5">
                      <span className="truncate">
                        {t("savedSchedule.open")}
                      </span>
                    </span>
                  </>
                )}
                <span className="flex w-8 shrink-0 justify-center">
                  <ChevronDown className="size-4 text-muted-foreground" />
                </span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-0">
                {savedEntries.length === 0 && (
                  <DropdownMenuItem disabled>
                    {t("savedSchedule.empty")}
                  </DropdownMenuItem>
                )}
                {savedEntries.map(([id, snapshot]) => (
                  <div
                    className="flex items-center rounded-sm data-[current=true]:bg-accent"
                    key={id}
                    data-current={id === hash}
                  >
                    <DropdownMenuItem
                      className="min-w-0 flex-1"
                      aria-current={id === hash ? "true" : undefined}
                      onClick={() => open(id)}
                    >
                      <Pencil aria-hidden="true" />
                      <span className="truncate">{scheduleName(snapshot)}</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      variant="destructive"
                      aria-label={t("savedSchedule.delete", {
                        name: scheduleName(snapshot),
                      })}
                      onClick={() => remove(id)}
                    >
                      <Trash2 aria-hidden="true" />
                    </DropdownMenuItem>
                  </div>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </InputGroup>
        )}
        <Button
          variant="outline"
          size="icon-lg"
          aria-label={t("savedSchedule.save")}
          aria-pressed={Boolean(saved)}
          title={t(saved ? "savedSchedule.unsave" : "savedSchedule.save")}
          disabled={
            records === null || !hash || (!saved && !hasSelectedSessions)
          }
          onClick={() => (saved ? remove(hash) : save())}
        >
          <Star
            aria-hidden="true"
            className={saved ? "fill-yellow-400 text-yellow-500" : undefined}
          />
        </Button>
        {children}
      </div>
    </>
  );
}
