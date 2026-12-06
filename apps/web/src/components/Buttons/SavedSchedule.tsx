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
import { InputGroup, InputGroupInput } from "@repo/ui/components/input-group";
import { Button } from "@repo/ui/components/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@repo/ui/components/tooltip";
import moment from "moment";
import { ChevronDown, Info, Star, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { z } from "zod";

const storageKey = "uenroll.savedSchedule.v1";
const storagePrefix = "uenroll.savedSchedule.v2.";
const savedSchedule = z.object({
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
      className="relative z-10 mr-8 h-full truncate"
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

export function SavedSchedule({ children }: { children: React.ReactNode }) {
  const { t, i18n } = useTranslation();
  const [records, setRecords] = useState<Record<string, Snapshot>>({});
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
  const saved = records[hash];
  const savedEntries = Object.entries(records).sort(([, a], [, b]) =>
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

  function save() {
    if (!hash || !selected || saved) return;
    const snapshot = { term, selected, updatedAt: new Date().toISOString() };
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
      const legacy = readSnapshot(storageKey);
      if (legacy && scheduleHash(legacy.term, legacy.selected) === id) {
        localStorage.removeItem(storageKey);
      }
      localStorage.removeItem(storagePrefix + id);
      setRecords(readSchedules());
    } catch {
      toast.error(t("savedSchedule.deleteError"));
    }
  }

  function open(id: string) {
    const snapshot = records[id];
    if (!snapshot) return;
    resetSchedules();
    if (generating) toggleMode();
    void setTerm(snapshot.term);
    void setData(snapshot.selected);
  }

  return (
    <>
      <div className="ml-auto flex max-w-full min-w-0 items-center gap-2">
        {savedEntries.length > 0 && (
          <Tooltip>
            <TooltipTrigger
              className="-mr-2 inline-flex h-10 shrink-0 items-center justify-center rounded-sm px-1.5 focus-visible:outline-2 focus-visible:outline-ring"
              aria-label={t("savedSchedule.info")}
            >
              <Info className="size-4" aria-hidden="true" />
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
        )}
        {savedEntries.length > 0 && (
          <InputGroup className="h-10 w-56">
            {saved && (
              <ScheduleNameInput
                key={hash}
                name={scheduleName(saved)}
                onRename={rename}
              />
            )}
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label={t("savedSchedule.open")}
                render={
                  <Button
                    variant="ghost"
                    size="lg"
                    className={`absolute -inset-px h-auto px-2.5 font-normal ${saved ? "justify-end" : "justify-between"}`}
                  />
                }
              >
                {!saved && (
                  <span className="truncate">{t("savedSchedule.open")}</span>
                )}
                <ChevronDown className="size-4 text-muted-foreground" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-0">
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
          disabled={!hash}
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
