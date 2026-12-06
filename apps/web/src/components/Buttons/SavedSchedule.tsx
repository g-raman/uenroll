import { useDataParam } from "@/hooks/useDataParam";
import { useTermParam } from "@/hooks/useTermParam";
import {
  useGeneratorActions,
  useSchedules,
  useSelectedSchedule,
} from "@/stores/generatorStore";
import { useMode, useUserSettingsActions } from "@/stores/modeStore";
import { scheduleToSelected } from "@/utils/mappers/schedule";
import { Button } from "@repo/ui/components/button";
import moment from "moment";
import { ChevronDown, Star } from "lucide-react";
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

function defaultName(id: string, snapshot: Snapshot) {
  return Object.keys(snapshot.selected).join(", ") + " · #" + id.slice(-8);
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
    <input
      className="min-w-0 flex-1 truncate bg-transparent px-2"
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

function readSchedules() {
  const records: Record<string, Snapshot> = {};
  const keys = [storageKey];
  for (let index = 0; index < localStorage.length; index++) {
    const key = localStorage.key(index);
    if (key?.startsWith(storagePrefix)) keys.push(key);
  }
  for (const key of keys) {
    const raw = localStorage.getItem(key);
    if (!raw) continue;
    try {
      const snapshot = savedSchedule.parse(JSON.parse(raw));
      records[scheduleHash(snapshot.term, snapshot.selected)] = snapshot;
    } catch {
      // Other saved schedules remain usable if a record is damaged.
    }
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
          <span className="w-24 shrink-0 text-right text-xs whitespace-nowrap text-muted-foreground">
            {saved && (
              <time
                dateTime={saved.updatedAt}
                title={t("savedSchedule.updated")}
              >
                <span className="sr-only">{t("savedSchedule.updated")} </span>
                {i18n.language.startsWith("en")
                  ? moment(saved.updatedAt).locale("en").format("MMM Do, YYYY")
                  : new Date(saved.updatedAt).toLocaleDateString(
                      i18n.language,
                      {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      },
                    )}
              </time>
            )}
          </span>
        )}
        {savedEntries.length > 0 && (
          <div className="flex h-9 w-48 min-w-0 items-stretch rounded-md border bg-background text-sm">
            {saved && (
              <ScheduleNameInput
                key={hash}
                name={saved.name ?? defaultName(hash, saved)}
                onRename={rename}
              />
            )}
            <div
              className={
                saved ? "relative w-8 shrink-0" : "relative min-w-0 flex-1"
              }
            >
              <select
                className="h-full w-full cursor-pointer appearance-none truncate bg-transparent pr-7 pl-2"
                style={saved ? { color: "transparent" } : undefined}
                aria-label={t("savedSchedule.open")}
                value={saved ? hash : ""}
                onChange={event => open(event.target.value)}
              >
                <option value="" disabled>
                  {t("savedSchedule.open")}
                </option>
                {savedEntries.map(([id, snapshot]) => (
                  <option
                    className="bg-background text-foreground"
                    key={id}
                    value={id}
                  >
                    {snapshot.name
                      ? snapshot.name + " · #" + id.slice(-8)
                      : defaultName(id, snapshot)}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-2 size-4 -translate-y-1/2"
              />
            </div>
          </div>
        )}
        <Button
          variant="outline"
          size="icon-lg"
          aria-label={t(saved ? "savedSchedule.success" : "savedSchedule.save")}
          title={t(saved ? "savedSchedule.success" : "savedSchedule.save")}
          disabled={!hash}
          onClick={save}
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
