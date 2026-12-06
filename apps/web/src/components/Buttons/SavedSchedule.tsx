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
import { Star } from "lucide-react";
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
});

type Snapshot = z.infer<typeof savedSchedule>;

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
      <div className="ml-auto flex items-center gap-2">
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
      {savedEntries.length > 0 && (
        <div className="flex w-full flex-wrap items-center gap-2">
          <select
            className="max-w-full rounded-md border bg-background px-2 py-1 text-sm"
            aria-label={t("savedSchedule.open")}
            value={saved ? hash : ""}
            onChange={event => open(event.target.value)}
          >
            <option value="" disabled>
              {t("savedSchedule.open")}
            </option>
            {savedEntries.map(([id, snapshot]) => (
              <option key={id} value={id}>
                {Object.keys(snapshot.selected).join(", ")} · #{id.slice(-8)}
              </option>
            ))}
          </select>
          {saved && (
            <p className="text-xs text-muted-foreground">
              {t("savedSchedule.updated")}{" "}
              <time dateTime={saved.updatedAt}>
                {new Date(saved.updatedAt).toLocaleString(i18n.language)}
              </time>
            </p>
          )}
        </div>
      )}
    </>
  );
}
