"use client";
import { useTimePickerSettings } from "./time-picker-settings";

import { ClockIcon, XIcon } from "lucide-react";
import * as React from "react";

import { cn } from "@repo/ui/lib/utils";
import {
  applyHours,
  applyMeridiem,
  applyMinutes,
  applySeconds,
  getMeridiem,
  getTimeValidationError,
  pad2,
  referenceDate,
  toHours12,
  type Meridiem,
  type TimeValidationError,
  type TimeView,
} from "./time-picker-utils";

type Section = "hours" | "minutes" | "seconds" | "meridiem";

export interface TimeFieldProps {
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (value: Date | null) => void;
  onError?: (error: TimeValidationError, value: Date | null) => void;
  ampm?: boolean;
  views?: TimeView[];
  disabled?: boolean;
  readOnly?: boolean;
  name?: string;
  id?: string;
  label?: React.ReactNode;
  description?: React.ReactNode;
  error?: boolean | string;
  minTime?: Date;
  maxTime?: Date;
  shouldDisableTime?: (value: Date, view: TimeView) => boolean;
  clearable?: boolean;
  "aria-label"?: string;
  onOpen?: () => void;
  open?: boolean;
  openButton?: React.ReactNode;
  className?: string;
}

function sectionOrder(views: TimeView[], ampm: boolean): Section[] {
  const order: Section[] = [];
  if (views.includes("hours")) order.push("hours");
  if (views.includes("minutes")) order.push("minutes");
  if (views.includes("seconds")) order.push("seconds");
  if (ampm) order.push("meridiem");
  return order;
}

function TimeField({
  value: valueProp,
  defaultValue = null,
  onChange,
  onError,
  ampm = true,
  views = ["hours", "minutes"],
  disabled = false,
  readOnly = false,
  name,
  id: idProp,
  label,
  description,
  error,
  minTime,
  maxTime,
  shouldDisableTime,
  clearable = false,
  "aria-label": ariaLabel,
  onOpen,
  open,
  openButton,
  className,
}: TimeFieldProps) {
  const { labels, snapHourToZero } = useTimePickerSettings();
  const generatedId = React.useId();
  const id = idProp ?? generatedId;
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;
  const [uncontrolled, setUncontrolled] = React.useState<Date | null>(
    defaultValue,
  );
  const isControlled = valueProp !== undefined;
  const value = isControlled ? valueProp : uncontrolled;
  const date = referenceDate(value);
  const empty = value == null;
  const [section, setSection] = React.useState<Section | null>(null);
  const buffer = React.useRef("");
  const sectionRefs = React.useRef<
    Partial<Record<Section, HTMLSpanElement | null>>
  >({});

  const setValue = React.useCallback(
    (next: Date | null) => {
      if (!isControlled) setUncontrolled(next);
      onChange?.(next);
    },
    [isControlled, onChange],
  );

  const order = sectionOrder(views, ampm);
  const includeHours = views.includes("hours");
  const includeMinutes = views.includes("minutes");
  const includeSeconds = views.includes("seconds");
  const hours = empty
    ? null
    : ampm
      ? toHours12(date.getHours())
      : date.getHours();
  const minutes = empty ? null : date.getMinutes();
  const seconds = empty ? null : date.getSeconds();
  const meridiem: Meridiem | null = empty ? null : getMeridiem(date);

  const validationError = getTimeValidationError(value, {
    minTime,
    maxTime,
    shouldDisableTime,
  });
  const previousError = React.useRef<TimeValidationError>(undefined);
  React.useEffect(() => {
    if (previousError.current === validationError) return;
    previousError.current = validationError;
    onError?.(validationError, value);
  }, [onError, validationError, value]);

  const invalid =
    error === true || typeof error === "string" || validationError != null;
  const errorText =
    typeof error === "string"
      ? error
      : validationError
        ? labels[validationError]
        : null;
  const describedBy = [
    description ? descriptionId : null,
    errorText ? errorId : null,
  ]
    .filter(Boolean)
    .join(" ");

  const commitHours = (nextHours: number) => {
    const clamped = ampm
      ? Math.min(12, Math.max(1, nextHours))
      : Math.min(23, Math.max(0, nextHours));
    const clockHours = ampm ? clamped % 12 : clamped;
    setValue(
      applyHours(date, clockHours, ampm, meridiem ?? "am", snapHourToZero),
    );
  };

  const focusSection = (next: Section | undefined) => {
    if (!next) return;
    setSection(next);
    sectionRefs.current[next]?.focus();
  };

  const handleTypedDigits = (nextSection: Section, digit: string) => {
    if (nextSection === "meridiem") return;
    buffer.current = (buffer.current + digit).slice(-2);
    const parsed = Number.parseInt(buffer.current, 10);
    if (Number.isNaN(parsed)) return;
    if (nextSection === "hours") commitHours(parsed);
    if (nextSection === "minutes") {
      setValue(applyMinutes(date, Math.min(59, parsed)));
    }
    if (nextSection === "seconds") {
      setValue(applySeconds(date, Math.min(59, parsed)));
    }
    if (buffer.current.length >= 2) {
      buffer.current = "";
      const index = order.indexOf(nextSection);
      focusSection(order[index + 1] ?? nextSection);
    }
  };

  const bump = (nextSection: Section, delta: number) => {
    if (nextSection === "hours") {
      if (ampm) {
        const current = hours ?? 12;
        const next = ((current - 1 + delta + 12) % 12) + 1;
        commitHours(next);
      } else {
        commitHours(((hours ?? 0) + delta + 24) % 24);
      }
      return;
    }
    if (nextSection === "minutes") {
      setValue(applyMinutes(date, ((minutes ?? 0) + delta + 60) % 60));
      return;
    }
    if (nextSection === "seconds") {
      setValue(applySeconds(date, ((seconds ?? 0) + delta + 60) % 60));
      return;
    }
    setValue(applyMeridiem(date, meridiem === "pm" ? "am" : "pm"));
  };

  const onSectionKeyDown = (
    nextSection: Section,
    event: React.KeyboardEvent,
  ) => {
    if (disabled) return;
    const index = order.indexOf(nextSection);
    if (event.key === "ArrowDown" && event.altKey) {
      onOpen?.();
      event.preventDefault();
      return;
    }
    if (event.key === "Enter") {
      onOpen?.();
      event.preventDefault();
      return;
    }
    if (event.key === "ArrowLeft") {
      focusSection(order[index - 1]);
      event.preventDefault();
      return;
    }
    if (event.key === "ArrowRight") {
      focusSection(order[index + 1]);
      event.preventDefault();
      return;
    }
    if (readOnly) {
      if (event.key === " ") onOpen?.();
      return;
    }
    if (event.key === "ArrowUp") {
      bump(nextSection, 1);
      event.preventDefault();
    } else if (event.key === "ArrowDown") {
      bump(nextSection, -1);
      event.preventDefault();
    } else if (event.key === "Backspace" || event.key === "Delete") {
      setValue(null);
      buffer.current = "";
      event.preventDefault();
    } else if (/^[0-9]$/.test(event.key)) {
      handleTypedDigits(nextSection, event.key);
      event.preventDefault();
    } else if (nextSection === "meridiem" && /^[ap]$/i.test(event.key)) {
      setValue(
        applyMeridiem(date, event.key.toLowerCase() === "p" ? "pm" : "am"),
      );
      event.preventDefault();
    }
  };

  const hiddenValue =
    value == null
      ? ""
      : `${pad2(value.getHours())}:${pad2(value.getMinutes())}${
          includeSeconds ? `:${pad2(value.getSeconds())}` : ""
        }`;

  const showClear = clearable && !disabled && !readOnly && value != null;

  return (
    <div
      className={cn("flex w-full min-w-[11rem] flex-col gap-1.5", className)}
    >
      {label ? (
        <label
          htmlFor={`${id}-${order[0] ?? "hours"}`}
          className="text-sm/4 text-foreground"
          onClick={() => focusSection(order[0])}
        >
          {label}
        </label>
      ) : null}
      <div
        id={id}
        role="group"
        aria-label={label ? undefined : (ariaLabel ?? labels.time)}
        aria-describedby={describedBy || undefined}
        aria-invalid={invalid || undefined}
        aria-disabled={disabled || undefined}
        data-slot="time-field"
        data-disabled={disabled || undefined}
        data-invalid={invalid || undefined}
        className={cn(
          "relative inline-flex h-9 w-full items-center rounded-lg border border-input bg-background bg-clip-padding pr-1 shadow-xs ring-ring/24 transition-shadow",
          "before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)]",
          "focus-within:border-ring focus-within:shadow-none focus-within:ring-[3px]",
          "aria-invalid:border-destructive/36 focus-within:aria-invalid:border-destructive/64 focus-within:aria-invalid:ring-destructive/16",
          "dark:bg-input/32 dark:before:shadow-[0_-1px_--theme(--color-white/8%)]",
          disabled && "opacity-64",
        )}
      >
        {name ? <input type="hidden" name={name} value={hiddenValue} /> : null}
        <div className="flex min-w-0 flex-1 items-center px-2.5 text-sm tabular-nums">
          {includeHours ? (
            <FieldSection
              ref={node => {
                sectionRefs.current.hours = node;
              }}
              disabled={disabled}
              id={`${id}-hours`}
              label={labels.hours}
              max={ampm ? 12 : 23}
              min={ampm ? 1 : 0}
              now={hours}
              placeholder={ampm ? "hh" : "HH"}
              selected={section === "hours"}
              value={hours == null ? null : pad2(hours)}
              onBlur={() =>
                setSection(current => (current === "hours" ? null : current))
              }
              onFocus={() => {
                buffer.current = "";
                setSection("hours");
              }}
              onKeyDown={event => onSectionKeyDown("hours", event)}
            />
          ) : null}
          {includeHours && includeMinutes ? <Separator /> : null}
          {includeMinutes ? (
            <FieldSection
              ref={node => {
                sectionRefs.current.minutes = node;
              }}
              disabled={disabled}
              id={`${id}-minutes`}
              label={labels.minutes}
              max={59}
              min={0}
              now={minutes}
              placeholder="mm"
              selected={section === "minutes"}
              value={minutes == null ? null : pad2(minutes)}
              onBlur={() =>
                setSection(current => (current === "minutes" ? null : current))
              }
              onFocus={() => {
                buffer.current = "";
                setSection("minutes");
              }}
              onKeyDown={event => onSectionKeyDown("minutes", event)}
            />
          ) : null}
          {includeMinutes && includeSeconds ? <Separator /> : null}
          {includeHours && includeSeconds && !includeMinutes ? (
            <Separator />
          ) : null}
          {includeSeconds ? (
            <FieldSection
              ref={node => {
                sectionRefs.current.seconds = node;
              }}
              disabled={disabled}
              id={`${id}-seconds`}
              label={labels.seconds}
              max={59}
              min={0}
              now={seconds}
              placeholder="ss"
              selected={section === "seconds"}
              value={seconds == null ? null : pad2(seconds)}
              onBlur={() =>
                setSection(current => (current === "seconds" ? null : current))
              }
              onFocus={() => {
                buffer.current = "";
                setSection("seconds");
              }}
              onKeyDown={event => onSectionKeyDown("seconds", event)}
            />
          ) : null}
          {ampm ? (
            <FieldSection
              ref={node => {
                sectionRefs.current.meridiem = node;
              }}
              className="ml-1.5"
              disabled={disabled}
              id={`${id}-meridiem`}
              label={labels.meridiem}
              max={1}
              min={0}
              now={meridiem == null ? null : meridiem === "pm" ? 1 : 0}
              placeholder="aa"
              selected={section === "meridiem"}
              value={meridiem ? meridiem.toUpperCase() : null}
              onBlur={() =>
                setSection(current => (current === "meridiem" ? null : current))
              }
              onFocus={() => {
                buffer.current = "";
                setSection("meridiem");
              }}
              onKeyDown={event => onSectionKeyDown("meridiem", event)}
            />
          ) : null}
        </div>
        {showClear ? (
          <button
            type="button"
            aria-label={labels.clearTime}
            className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            onClick={() => {
              setValue(null);
              buffer.current = "";
            }}
          >
            <XIcon className="size-3.5" />
          </button>
        ) : null}
        {openButton ??
          (onOpen ? (
            <button
              type="button"
              disabled={disabled}
              aria-expanded={open}
              aria-haspopup="dialog"
              aria-label={labels.chooseTime}
              className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => onOpen()}
            >
              <ClockIcon className="size-4" />
            </button>
          ) : null)}
      </div>
      {description ? (
        <p id={descriptionId} className="text-xs text-muted-foreground">
          {description}
        </p>
      ) : null}
      {errorText ? (
        <p id={errorId} className="text-xs text-destructive-foreground">
          {errorText}
        </p>
      ) : null}
    </div>
  );
}

function Separator() {
  return (
    <span aria-hidden="true" className="text-muted-foreground/70">
      :
    </span>
  );
}

const FieldSection = React.forwardRef<
  HTMLSpanElement,
  {
    id?: string;
    value: string | null;
    placeholder: string;
    label: string;
    selected: boolean;
    disabled: boolean;
    min: number;
    max: number;
    now: number | null;
    className?: string;
    onFocus: () => void;
    onBlur: () => void;
    onKeyDown: (event: React.KeyboardEvent<HTMLSpanElement>) => void;
  }
>(function FieldSection(
  {
    id,
    value,
    placeholder,
    label,
    selected,
    disabled,
    min,
    max,
    now,
    className,
    onFocus,
    onBlur,
    onKeyDown,
  },
  ref,
) {
  return (
    <span
      ref={ref}
      id={id}
      role="spinbutton"
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={now ?? undefined}
      aria-valuetext={value ?? placeholder}
      tabIndex={disabled ? -1 : 0}
      data-placeholder={value == null || undefined}
      className={cn(
        "inline-flex h-5 items-center rounded-sm px-0.5 leading-none outline-none",
        selected && "bg-foreground/8 text-foreground",
        !selected && value == null && "text-muted-foreground/64",
        className,
      )}
      onFocus={onFocus}
      onBlur={onBlur}
      onKeyDown={onKeyDown}
    >
      {value ?? placeholder}
    </span>
  );
});

export { TimeField };
