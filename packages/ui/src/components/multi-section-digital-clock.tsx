"use client";
import { useTimePickerSettings } from "./time-picker-settings";

import * as React from "react";

import { cn } from "@repo/ui/lib/utils";
import {
  DEFAULT_TIME_STEPS,
  applyHours,
  applyMeridiem,
  applyMinutes,
  applySeconds,
  getMeridiem,
  isTimeDisabled,
  pad2,
  referenceDate,
  toHours12,
  type Meridiem,
  type TimeSteps,
  type TimeView,
} from "./time-picker-utils";

export interface MultiSectionDigitalClockProps {
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (value: Date | null) => void;
  ampm?: boolean;
  views?: TimeView[];
  timeSteps?: TimeSteps;
  disabled?: boolean;
  readOnly?: boolean;
  skipDisabled?: boolean;
  minTime?: Date;
  maxTime?: Date;
  shouldDisableTime?: (value: Date, view: TimeView) => boolean;
  className?: string;
}

function range(max: number, step: number) {
  const values: number[] = [];
  for (let value = 0; value < max; value += step) values.push(value);
  return values;
}

function hourOptions(ampm: boolean, step: number) {
  if (!ampm) return range(24, step);
  const hours: number[] = [12];
  for (let hour = step; hour < 12; hour += step) hours.push(hour);
  return hours;
}

function MultiSectionDigitalClock({
  value: valueProp,
  defaultValue = null,
  onChange,
  ampm = true,
  views = ["hours", "minutes"],
  timeSteps,
  disabled = false,
  readOnly = false,
  skipDisabled = false,
  minTime,
  maxTime,
  shouldDisableTime,
  className,
}: MultiSectionDigitalClockProps) {
  const { labels, snapHourToZero } = useTimePickerSettings();
  const [uncontrolled, setUncontrolled] = React.useState<Date | null>(
    defaultValue,
  );
  const isControlled = valueProp !== undefined;
  const value = isControlled ? valueProp : uncontrolled;
  const date = referenceDate(value);
  const empty = value == null;
  const steps = { ...DEFAULT_TIME_STEPS, ...timeSteps };
  const meridiem = getMeridiem(date);

  const setValue = React.useCallback(
    (next: Date | null) => {
      if (!isControlled) setUncontrolled(next);
      onChange?.(next);
    },
    [isControlled, onChange],
  );

  const validation = { minTime, maxTime, shouldDisableTime };

  const columns: Array<{
    key: TimeView | "meridiem";
    label: string;
    items: Array<{
      value: string;
      selected: boolean;
      disabled: boolean;
      onSelect: () => void;
    }>;
  }> = [];

  if (views.includes("hours")) {
    const selectedHour = empty
      ? null
      : ampm
        ? toHours12(date.getHours())
        : date.getHours();
    columns.push({
      key: "hours",
      label: labels.hours,
      items: hourOptions(ampm, steps.hours).flatMap(hour => {
        const next = applyHours(
          date,
          ampm ? hour % 12 : hour,
          ampm,
          meridiem,
          snapHourToZero,
        );
        const optionDisabled = isTimeDisabled(next, "hours", validation);
        if (skipDisabled && optionDisabled) return [];
        return [
          {
            value: pad2(hour),
            selected: selectedHour === hour,
            disabled: optionDisabled,
            onSelect: () => setValue(next),
          },
        ];
      }),
    });
  }

  if (views.includes("minutes")) {
    const selectedMinute = empty ? null : date.getMinutes();
    columns.push({
      key: "minutes",
      label: labels.minutes,
      items: range(60, steps.minutes).flatMap(minute => {
        const next = applyMinutes(date, minute);
        const optionDisabled = isTimeDisabled(next, "minutes", validation);
        if (skipDisabled && optionDisabled) return [];
        return [
          {
            value: pad2(minute),
            selected: selectedMinute === minute,
            disabled: optionDisabled,
            onSelect: () => setValue(next),
          },
        ];
      }),
    });
  }

  if (views.includes("seconds")) {
    const selectedSecond = empty ? null : date.getSeconds();
    columns.push({
      key: "seconds",
      label: labels.seconds,
      items: range(60, steps.seconds).flatMap(second => {
        const next = applySeconds(date, second);
        const optionDisabled = isTimeDisabled(next, "seconds", validation);
        if (skipDisabled && optionDisabled) return [];
        return [
          {
            value: pad2(second),
            selected: selectedSecond === second,
            disabled: optionDisabled,
            onSelect: () => setValue(next),
          },
        ];
      }),
    });
  }

  if (ampm) {
    columns.push({
      key: "meridiem",
      label: labels.meridiem,
      items: (["am", "pm"] as Meridiem[]).flatMap(nextMeridiem => {
        const next = applyMeridiem(date, nextMeridiem);
        const optionDisabled = isTimeDisabled(next, "hours", validation);
        if (skipDisabled && optionDisabled) return [];
        return [
          {
            value: nextMeridiem.toUpperCase(),
            selected: !empty && meridiem === nextMeridiem,
            disabled: optionDisabled,
            onSelect: () => setValue(next),
          },
        ];
      }),
    });
  }

  return (
    <div
      className={cn("flex h-[19.5rem] min-w-0", className)}
      data-slot="multi-section-digital-clock"
    >
      {columns.map((column, index) => (
        <ClockColumn
          key={column.key}
          disabled={disabled}
          items={column.items}
          label={column.label}
          readOnly={readOnly}
          showDivider={index < columns.length - 1}
        />
      ))}
    </div>
  );
}

function ClockColumn({
  label,
  items,
  disabled,
  readOnly,
  showDivider,
}: {
  label: string;
  items: Array<{
    value: string;
    selected: boolean;
    disabled: boolean;
    onSelect: () => void;
  }>;
  disabled: boolean;
  readOnly: boolean;
  showDivider: boolean;
}) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const listRef = React.useRef<HTMLUListElement>(null);
  const selectedIndex = items.findIndex(item => item.selected);
  const focusedIndex = selectedIndex === -1 ? 0 : selectedIndex;

  React.useLayoutEffect(() => {
    const container = rootRef.current;
    const active = container?.querySelector<HTMLElement>(
      '[role="option"][aria-selected="true"], [role="option"][tabindex="0"]',
    );
    if (!container || !active) return;
    const containerRect = container.getBoundingClientRect();
    const activeRect = active.getBoundingClientRect();
    container.scrollTop +=
      activeRect.top +
      activeRect.height / 2 -
      (containerRect.top + containerRect.height / 2);
  }, [selectedIndex]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
    const children =
      listRef.current?.querySelectorAll<HTMLElement>('[role="option"]');
    if (!children?.length) return;
    const current = Array.from(children).findIndex(
      child => child === event.currentTarget.ownerDocument.activeElement,
    );
    const index = current === -1 ? focusedIndex : current;
    if (event.key === "ArrowDown") {
      children[Math.min(children.length - 1, index + 1)]?.focus();
      event.preventDefault();
    }
    if (event.key === "ArrowUp") {
      children[Math.max(0, index - 1)]?.focus();
      event.preventDefault();
    }
    if (event.key === "Home") {
      children[0]?.focus();
      event.preventDefault();
    }
    if (event.key === "End") {
      children[children.length - 1]?.focus();
      event.preventDefault();
    }
  };

  return (
    <div
      ref={rootRef}
      className={cn(
        "scrollbar-hide h-full min-w-[3.75rem] flex-1 overflow-y-auto overscroll-contain",
        showDivider && "border-r border-border/80",
      )}
    >
      <ul
        ref={listRef}
        role="listbox"
        aria-label={label}
        className="flex flex-col items-center gap-0.5 px-1.5 py-2"
        onKeyDown={handleKeyDown}
      >
        {items.map((item, index) => (
          <li key={item.value}>
            <button
              type="button"
              role="option"
              aria-selected={item.selected}
              disabled={disabled || item.disabled}
              tabIndex={index === focusedIndex ? 0 : -1}
              className={cn(
                "flex size-9 items-center justify-center rounded-md text-[13px] tabular-nums outline-none",
                "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
                item.selected
                  ? "bg-primary text-primary-foreground"
                  : "text-foreground hover:bg-accent",
                (disabled || item.disabled) && "opacity-48",
              )}
              onClick={() => {
                if (disabled || readOnly || item.disabled) return;
                item.onSelect();
              }}
            >
              {item.value}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export { MultiSectionDigitalClock };
