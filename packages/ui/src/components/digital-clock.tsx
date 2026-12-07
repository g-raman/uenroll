"use client";
import { useTimePickerSettings } from "./time-picker-settings";

import * as React from "react";

import { cn } from "@repo/ui/lib/utils";
import {
  formatTime,
  isTimeDisabled,
  referenceDate,
  sameTime,
  type TimeView,
} from "./time-picker-utils";

export interface DigitalClockProps {
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (value: Date | null) => void;
  ampm?: boolean;
  timeStep?: number;
  minutesStep?: number;
  disabled?: boolean;
  readOnly?: boolean;
  autoFocus?: boolean;
  skipDisabled?: boolean;
  shouldDisableTime?: (value: Date, view: TimeView) => boolean;
  minTime?: Date;
  maxTime?: Date;
  className?: string;
}

function buildTimeOptions(reference: Date, timeStep: number) {
  const options: Date[] = [];
  const start = new Date(reference);
  start.setHours(0, 0, 0, 0);
  for (let minutes = 0; minutes < 24 * 60; minutes += timeStep) {
    const option = new Date(start);
    option.setMinutes(minutes);
    options.push(option);
  }
  return options;
}

function DigitalClock({
  value: valueProp,
  defaultValue = null,
  onChange,
  ampm = true,
  timeStep = 30,
  minutesStep = 1,
  disabled = false,
  readOnly = false,
  autoFocus = false,
  skipDisabled = false,
  shouldDisableTime,
  minTime,
  maxTime,
  className,
}: DigitalClockProps) {
  const { labels } = useTimePickerSettings();
  const [uncontrolled, setUncontrolled] = React.useState<Date | null>(
    defaultValue,
  );
  const isControlled = valueProp !== undefined;
  const value = isControlled ? valueProp : uncontrolled;
  const date = referenceDate(value);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const listRef = React.useRef<HTMLUListElement>(null);

  const setValue = React.useCallback(
    (next: Date | null) => {
      if (!isControlled) setUncontrolled(next);
      onChange?.(next);
    },
    [isControlled, onChange],
  );

  const isDisabledOption = React.useCallback(
    (option: Date) => {
      if (option.getMinutes() % minutesStep !== 0) return true;
      return isTimeDisabled(option, "hours", {
        minTime,
        maxTime,
        shouldDisableTime,
      });
    },
    [maxTime, minTime, minutesStep, shouldDisableTime],
  );

  const options = React.useMemo(
    () => buildTimeOptions(date, timeStep),
    [date, timeStep],
  );

  React.useLayoutEffect(() => {
    const container = rootRef.current;
    if (!container) return;
    const active = container.querySelector<HTMLElement>(
      '[role="option"][aria-selected="true"], [role="option"][tabindex="0"]',
    );
    if (!active) return;
    const containerRect = container.getBoundingClientRect();
    const activeRect = active.getBoundingClientRect();
    const delta =
      activeRect.top +
      activeRect.height / 2 -
      (containerRect.top + containerRect.height / 2);
    container.scrollTop += delta;
    if (autoFocus) active.focus({ preventScroll: true });
  }, [autoFocus, value]);

  const selectedIndex = options.findIndex(
    option =>
      !isDisabledOption(option) &&
      sameTime(option, value, ["hours", "minutes"]),
  );
  const focusedIndex =
    selectedIndex >= 0
      ? selectedIndex
      : options.findIndex(option => !isDisabledOption(option));
  const handleKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
    const steps: Record<string, number> = {
      ArrowUp: -1,
      ArrowDown: 1,
      PageUp: -5,
      PageDown: 5,
    };
    const step = steps[event.key];
    if (!step) return;
    const options = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>(
        'button[role="option"]:enabled',
      ),
    );
    const index = options.indexOf(event.target as HTMLButtonElement);
    if (index < 0) return;
    event.preventDefault();
    options[Math.min(options.length - 1, Math.max(0, index + step))]?.focus();
  };

  return (
    <div
      ref={rootRef}
      className={cn(
        "scrollbar-hide max-h-72 w-full overflow-y-auto overscroll-contain",
        className,
      )}
      data-slot="digital-clock"
    >
      <ul
        ref={listRef}
        role="listbox"
        aria-label={labels.selectTime}
        className="flex flex-col py-1"
        onKeyDown={handleKeyDown}
      >
        {options.map((option, index) => {
          const optionDisabled = isDisabledOption(option);
          if (skipDisabled && optionDisabled) return null;
          const selected = sameTime(option, value, ["hours", "minutes"]);
          const formatted = formatTime(option, ampm);
          const tabIndex = index === focusedIndex ? 0 : -1;
          return (
            <li
              key={`${option.getHours()}-${option.getMinutes()}`}
              className="px-1.5"
            >
              <button
                type="button"
                role="option"
                aria-selected={selected}
                aria-disabled={readOnly || undefined}
                disabled={disabled || optionDisabled}
                tabIndex={tabIndex}
                className={cn(
                  "flex w-full items-center rounded-md px-2.5 py-1.5 text-sm tabular-nums outline-none",
                  "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
                  selected
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-accent",
                  (disabled || optionDisabled) && "opacity-48",
                )}
                onClick={() => {
                  if (readOnly || optionDisabled) return;
                  setValue(option);
                }}
              >
                {formatted}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export { DigitalClock };
