import { TimePickerSettings } from "@repo/ui/components/time-picker-settings";
import { Tabs } from "@repo/ui/components/tabs";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@repo/ui/components/accordion";
import { ToggleGroup, ToggleGroupItem } from "@repo/ui/components/toggle-group";
import type { TimeBlock } from "./types";
import type { ColouredCourse } from "@/types/Types";
import { Checkbox } from "@repo/ui/components/checkbox";
import { Button } from "@repo/ui/components/button";
import { TimePicker } from "@repo/ui/components/time-picker";
import { formatTime as formatCalendarTime } from "./dateUtils";
import { formatTime } from "@repo/ui/components/time-picker-utils";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@repo/ui/components/popover";
import { ListFilter, X } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { dayOfWeekToNumberMap } from "@/utils/constants";
import { DAYS_OF_WEEK } from "./constants";

const dayOptions = [
  ...Object.keys(dayOfWeekToNumberMap).filter(
    day => dayOfWeekToNumberMap[day]! > 0,
  ),
  "all",
];

export function TimeBlockFilter({
  blocks,
  onChange,
  courses,
  excludedProfessors,
  onProfessorChange,
}: {
  courses: ColouredCourse[];
  excludedProfessors: Record<string, string[]>;
  onProfessorChange: (
    course: string,
    professor: string,
    checked: boolean,
  ) => void;
  blocks: TimeBlock[];
  onChange: (blocks: TimeBlock[]) => void;
}) {
  const { t, i18n } = useTranslation();
  const weekday = new Intl.DateTimeFormat(i18n.language, {
    weekday: "long",
    timeZone: "UTC",
  });
  const [ampm, setAmpm] = useState(true);
  const displayTime = (time: string) =>
    ampm
      ? formatCalendarTime({
          hour: Number(time.slice(0, 2)),
          minute: Number(time.slice(3)),
        })
      : time;
  const [addingBlock, setAddingBlock] = useState(false);
  const [day, setDay] = useState("all");
  const dayLabel = (value: string) =>
    value === "all"
      ? t("scheduleGeneration.everyDay")
      : t(DAYS_OF_WEEK[dayOfWeekToNumberMap[value]!]!);
  const [start, setStart] = useState<Date | null>(null);
  const from = formatTime(start, false);
  const [end, setEnd] = useState<Date | null>(null);
  const to = formatTime(end, false);
  const canAdd =
    from.length === 5 &&
    to.length === 5 &&
    from < to &&
    !blocks.some(
      block => block.day === day && block.from === from && block.to === to,
    );

  const groups = courses
    .map(course => ({
      code: course.courseCode,
      professors: [
        ...new Set(
          Object.values(course.sections)
            .flat()
            .flatMap(section =>
              section.sessions
                .filter(session => session.dayOfWeek !== "N/A")
                .map(session => session.instructor.trim())
                .filter(Boolean),
            ),
        ),
      ].sort((a, b) => a.localeCompare(b, i18n.language)),
    }))
    .filter(group => group.professors.length);
  const activeCount =
    blocks.length +
    groups.reduce(
      (count, group) =>
        count +
        group.professors.filter(name =>
          excludedProfessors[group.code]?.includes(name),
        ).length,
      0,
    );
  return (
    <Popover
      onOpenChange={open => {
        if (!open) setAddingBlock(false);
      }}
    >
      <PopoverTrigger
        render={
          <Button
            size="icon"
            className="relative size-11"
            variant={activeCount ? "secondary" : "outline"}
          />
        }
        aria-label={
          activeCount
            ? t("scheduleGeneration.activeFilters", { count: activeCount })
            : t("scheduleGeneration.filters")
        }
      >
        <ListFilter />
        {activeCount > 0 && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 -right-1 min-w-4 rounded-full bg-primary px-1 text-[10px] leading-4 font-semibold text-primary-foreground tabular-nums"
          >
            {activeCount}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="max-h-[min(85dvh,var(--available-height))] w-[25rem] max-w-[calc(100vw-1rem)] overflow-hidden rounded-xl p-4 sm:p-5"
      >
        <PopoverTitle className="sr-only">
          {t("scheduleGeneration.filters")}
        </PopoverTitle>
        <Tabs.Root defaultValue="times" className="flex min-h-0 flex-col gap-5">
          <Tabs.List
            aria-label={t("scheduleGeneration.filters")}
            className="grid h-9 shrink-0 grid-cols-2 divide-x divide-input overflow-hidden rounded-lg border border-input bg-background shadow-xs dark:bg-input/32"
          >
            {(["times", "professors"] as const).map(tab => (
              <Tabs.Tab
                key={tab}
                value={tab}
                className="px-2 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset data-active:bg-accent data-active:text-accent-foreground"
              >
                {t(
                  tab === "times"
                    ? "scheduleGeneration.blockedTimes"
                    : "scheduleGeneration.professors",
                )}
              </Tabs.Tab>
            ))}
          </Tabs.List>
          <Tabs.Panel value="times" className="min-h-0 overflow-y-auto">
            <div className="grid gap-4">
              {addingBlock || !blocks.length ? (
                <form
                  className="grid grid-cols-2 gap-x-3 gap-y-4"
                  onSubmit={event => {
                    event.preventDefault();
                    if (!canAdd) return;
                    onChange([...blocks, { day, from, to }]);
                    setStart(null);
                    setEnd(null);
                    setAddingBlock(true);
                  }}
                >
                  <fieldset className="col-span-2 min-w-0">
                    <legend className="mb-1.5 text-sm font-medium">
                      {t("scheduleGeneration.day")}
                    </legend>
                    <ToggleGroup
                      size="sm"
                      className="grid h-9 w-full grid-cols-8 divide-x divide-input overflow-hidden rounded-lg border border-input bg-background shadow-xs dark:bg-input/32"
                      aria-label={t("scheduleGeneration.day")}
                      value={[day]}
                      onValueChange={([next]) => {
                        if (next) setDay(next);
                      }}
                    >
                      {dayOptions.map(value => {
                        // January 1, 2024 was a Monday.
                        const name =
                          value === "all"
                            ? dayLabel(value)
                            : weekday.format(
                                new Date(
                                  Date.UTC(
                                    2024,
                                    0,
                                    dayOfWeekToNumberMap[value]!,
                                  ),
                                ),
                              );
                        return (
                          <ToggleGroupItem
                            key={value}
                            value={value}
                            type="button"
                            title={name}
                            aria-label={name}
                            className="h-full min-w-0 text-muted-foreground focus-visible:ring-inset aria-pressed:bg-accent aria-pressed:font-semibold aria-pressed:text-accent-foreground"
                          >
                            {value === "all"
                              ? t("scheduleGeneration.all")
                              : dayLabel(value).charAt(0)}
                          </ToggleGroupItem>
                        );
                      })}
                    </ToggleGroup>
                  </fieldset>
                  <TimePickerSettings.Provider
                    value={{
                      labels: {
                        time: t("timePicker.time"),
                        selectTime: t("timePicker.selectTime"),
                        chooseTime: t("timePicker.chooseTime"),
                        clearTime: t("timePicker.clearTime"),
                        hours: t("timePicker.hours"),
                        minutes: t("timePicker.minutes"),
                        seconds: t("timePicker.seconds"),
                        meridiem: t("timePicker.meridiem"),
                        cancel: t("timePicker.cancel"),
                        ok: t("timePicker.ok"),
                        minTime: t("timePicker.minTime"),
                        maxTime: t("timePicker.maxTime"),
                        shouldDisableTime: t("timePicker.shouldDisableTime"),
                      },
                      snapHourToZero: true,
                    }}
                  >
                    <TimePicker
                      className="min-w-0 [&>div]:min-w-0"
                      label={t("scheduleGeneration.from")}
                      ampm={ampm}
                      timeSteps={{ minutes: 1 }}
                      value={start}
                      onChange={setStart}
                    />
                    <TimePicker
                      className="min-w-0 [&>div]:min-w-0"
                      label={t("scheduleGeneration.to")}
                      ampm={ampm}
                      timeSteps={{ minutes: 1 }}
                      value={end}
                      onChange={setEnd}
                    />
                  </TimePickerSettings.Provider>
                  <div className="col-span-2 flex flex-wrap items-center justify-between gap-3">
                    <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                      <Checkbox
                        checked={!ampm}
                        onCheckedChange={checked => setAmpm(!checked)}
                      />
                      {t("scheduleGeneration.use24Hour")}
                    </label>
                    <Button
                      className="ml-auto"
                      type="submit"
                      disabled={!canAdd}
                    >
                      {t("scheduleGeneration.addBlock")}
                    </Button>
                  </div>
                </form>
              ) : (
                <Button variant="outline" onClick={() => setAddingBlock(true)}>
                  {t("scheduleGeneration.addBlock")}
                </Button>
              )}
              {blocks.length > 0 && (
                <ul className="grid max-h-40 gap-2 overflow-y-auto border-t pt-4">
                  {blocks.map(block => (
                    <li
                      key={block.day + block.from + block.to}
                      className="flex items-center gap-3 rounded-lg border border-input bg-background py-1 pr-1.5 pl-3 dark:bg-input/32"
                    >
                      <span className="rounded bg-muted px-1.5 py-0.5 text-xs font-medium text-muted-foreground">
                        {dayLabel(block.day)}
                      </span>
                      <span className="text-sm tabular-nums">
                        {displayTime(block.from)} – {displayTime(block.to)}
                      </span>
                      <Button
                        size="icon-sm"
                        className="ml-auto text-muted-foreground hover:text-foreground"
                        variant="ghost"
                        aria-label={t("scheduleGeneration.removeBlock", {
                          from: displayTime(block.from),
                          to: displayTime(block.to),
                          day: dayLabel(block.day),
                        })}
                        onClick={() =>
                          onChange(blocks.filter(item => item !== block))
                        }
                      >
                        <X />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Tabs.Panel>
          <Tabs.Panel value="professors" className="min-h-0 overflow-y-auto">
            {groups.length === 0 && (
              <p className="text-sm text-muted-foreground">
                {t("scheduleGeneration.noProfessors")}
              </p>
            )}
            <Accordion multiple={false}>
              {groups.map(({ code, professors }) => {
                const excluded = professors.filter(name =>
                  excludedProfessors[code]?.includes(name),
                ).length;
                return (
                  <AccordionItem key={code} value={code}>
                    <AccordionTrigger className="items-center gap-2 py-2.5 [&_svg]:stroke-current">
                      <span>{code}</span>
                      <span className="ml-auto text-xs font-normal text-muted-foreground">
                        {excluded
                          ? t("scheduleGeneration.professorsExcluded", {
                              excluded,
                              total: professors.length,
                            })
                          : t("scheduleGeneration.allSelected")}
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="grid gap-1 pb-2">
                      {professors.map(name => (
                        <label
                          key={name}
                          className="flex cursor-pointer items-center gap-2 py-1"
                        >
                          <Checkbox
                            checked={!excludedProfessors[code]?.includes(name)}
                            onCheckedChange={checked =>
                              onProfessorChange(code, name, checked)
                            }
                          />
                          {name}
                        </label>
                      ))}
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          </Tabs.Panel>
        </Tabs.Root>
      </PopoverContent>
    </Popover>
  );
}
