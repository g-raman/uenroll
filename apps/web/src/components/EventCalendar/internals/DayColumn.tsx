import { useTranslation } from "react-i18next";
import { dayOfWeekToNumberMap } from "@/utils/constants";
import type { DayColumn, TimeBlock } from "@/components/EventCalendar/types";
import { CurrentTimeIndicator } from "./CurrentTimeIndicator";
import { Temporal } from "temporal-polyfill";
import { formatTime } from "../dateUtils";
import {
  CalendarItemCard,
  EventBlock,
} from "@/components/EventCalendar/EventBlock";

export interface DayColumnProps {
  column: DayColumn;
  blocks: TimeBlock[];
  hourHeight: number;
  gridHeight: number;
  paddingHeight: number;
  dayStartHour: number;
  dayEndHour: number;
  currentTimePosition: number | null;
  popoverDisabled?: boolean;
}

export function DayColumnComponent({
  column,
  blocks,
  hourHeight,
  gridHeight,
  paddingHeight,
  dayStartHour,
  dayEndHour,
  currentTimePosition,
  popoverDisabled,
}: DayColumnProps) {
  const { t } = useTranslation();
  const totalHours = dayEndHour - dayStartHour + 1;
  const contentHeight = totalHours * hourHeight;

  return (
    <div
      className="relative flex-1 border-r last:border-r-0"
      style={{ height: gridHeight }}
    >
      {/* Hour grid lines */}
      {Array.from({ length: totalHours + 1 }, (_, i) => (
        <div
          key={i}
          className="absolute right-0 left-0 border-b border-border/50"
          style={{ top: paddingHeight + i * hourHeight }}
        />
      ))}

      {/* Current time indicator */}
      {currentTimePosition !== null && (
        <CurrentTimeIndicator
          position={currentTimePosition}
          paddingHeight={paddingHeight}
          contentHeight={contentHeight}
        />
      )}

      {/* Events container */}
      <div
        className="absolute right-0 left-0"
        style={{ top: paddingHeight, height: contentHeight }}
      >
        {blocks.map(block => {
          if (
            block.day !== "all" &&
            dayOfWeekToNumberMap[block.day] !== column.date.dayOfWeek
          )
            return null;
          const minutes = (time: string) =>
            Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
          const top = Math.max(0, minutes(block.from) - dayStartHour * 60);
          const bottom = Math.min(
            totalHours * 60,
            minutes(block.to) - dayStartHour * 60,
          );
          if (bottom <= top) return null;
          const label = t("scheduleGeneration.calendarBlock", {
            from: block.from,
            to: block.to,
          });
          return (
            <div
              key={block.day + block.from + block.to}
              title={label}
              className="absolute inset-x-0 overflow-hidden px-0.5"
              style={{
                top: (top * hourHeight) / 60,
                height: ((bottom - top) * hourHeight) / 60,
              }}
            >
              <CalendarItemCard
                colour="border-l-slate-500 bg-slate-300 text-black"
                title={t("scheduleGeneration.blocked")}
                from={formatTime(Temporal.PlainTime.from(block.from))}
                to={formatTime(Temporal.PlainTime.from(block.to))}
              />
            </div>
          );
        })}
        {column.events.map(event => (
          <EventBlock
            key={event.id}
            event={event}
            popoverDisabled={popoverDisabled}
          />
        ))}
      </div>
    </div>
  );
}
