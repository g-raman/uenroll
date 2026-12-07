"use client";

import * as React from "react";

import { cn } from "@repo/ui/lib/utils";
import {
  CLOCK_WIDTH,
  applyHours,
  applyMeridiem,
  applyMinutes,
  applySeconds,
  formatTime,
  getHours,
  getMeridiem,
  getMinutes,
  isTimeDisabled,
  pad2,
  referenceDate,
  type Meridiem,
  type TimeView,
} from "./time-picker-utils";

type SelectionState = "shallow" | "partial" | "finish";

function clockNumberOffset(indexFromTwelve: number, inner: boolean) {
  const angle = (indexFromTwelve / 12) * 2 * Math.PI - Math.PI / 2;
  const radius = ((CLOCK_WIDTH - 32) / 2) * (inner ? 0.62 : 1);
  return {
    x: Math.round(Math.cos(angle) * radius),
    y: Math.round(Math.sin(angle) * radius),
  };
}

function viewValueForDate(date: Date, view: TimeView, ampm: boolean) {
  if (view === "minutes") return date.getMinutes();
  if (view === "seconds") return date.getSeconds();
  return ampm ? date.getHours() % 12 : date.getHours();
}

export interface TimeClockProps {
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (value: Date | null) => void;
  ampm?: boolean;
  ampmInClock?: boolean;
  views?: TimeView[];
  view?: TimeView;
  openTo?: TimeView;
  onViewChange?: (view: TimeView) => void;
  minutesStep?: number;
  disabled?: boolean;
  readOnly?: boolean;
  autoFocus?: boolean;
  minTime?: Date;
  maxTime?: Date;
  shouldDisableTime?: (value: Date, view: TimeView) => boolean;
  className?: string;
}

function TimeClock({
  value: valueProp,
  defaultValue = null,
  onChange,
  ampm = true,
  ampmInClock = false,
  views = ["hours", "minutes"],
  view: viewProp,
  openTo,
  onViewChange,
  minutesStep = 1,
  disabled = false,
  readOnly = false,
  autoFocus = false,
  minTime,
  maxTime,
  shouldDisableTime,
  className,
}: TimeClockProps) {
  const [uncontrolled, setUncontrolled] = React.useState<Date | null>(
    defaultValue,
  );
  const isControlled = valueProp !== undefined;
  const value = isControlled ? valueProp : uncontrolled;
  const date = referenceDate(value);

  const setValue = React.useCallback(
    (next: Date | null) => {
      if (!isControlled) setUncontrolled(next);
      onChange?.(next);
    },
    [isControlled, onChange],
  );

  const [uncontrolledView, setUncontrolledView] = React.useState<TimeView>(
    openTo ?? views[0] ?? "hours",
  );
  const view = viewProp ?? uncontrolledView;
  const setView = React.useCallback(
    (next: TimeView) => {
      if (viewProp === undefined) setUncontrolledView(next);
      onViewChange?.(next);
    },
    [onViewChange, viewProp],
  );

  const meridiem = getMeridiem(date);
  const viewValue = viewValueForDate(date, view, ampm);
  const isInner =
    !ampm && view === "hours" && (viewValue < 1 || viewValue > 12);
  const isBetweenTwoClockValues = view !== "hours" && viewValue % 5 !== 0;

  const goToNextView = React.useCallback(
    (nextDate: Date) => {
      const index = views.indexOf(view);
      const nextView = views[index + 1];
      setValue(nextDate);
      if (nextView) setView(nextView);
    },
    [setValue, setView, view, views],
  );

  const validation = React.useMemo(
    () => ({ minTime, maxTime, shouldDisableTime }),
    [maxTime, minTime, shouldDisableTime],
  );

  const commitViewValue = React.useCallback(
    (raw: number, selection: SelectionState) => {
      if (disabled || readOnly) return;
      let next = date;
      if (view === "hours") next = applyHours(date, raw, ampm, meridiem);
      if (view === "minutes") next = applyMinutes(date, raw);
      if (view === "seconds") next = applySeconds(date, raw);
      if (isTimeDisabled(next, view, validation)) return;
      if (selection === "finish") goToNextView(next);
      else setValue(next);
    },
    [
      ampm,
      date,
      disabled,
      goToNextView,
      meridiem,
      readOnly,
      setValue,
      validation,
      view,
    ],
  );

  const handleMeridiemChange = (next: Meridiem) => {
    if (disabled || readOnly) return;
    const nextDate = applyMeridiem(date, next);
    if (isTimeDisabled(nextDate, "hours", validation)) return;
    setValue(nextDate);
  };

  const max = view === "hours" ? (ampm ? 11 : 23) : 59;
  const min = 0;
  const step = view === "minutes" ? minutesStep : 1;
  const circle = (n: number) => ((n % (max + 1)) + (max + 1)) % (max + 1);

  const numbers = React.useMemo(() => {
    if (view === "hours" && !ampm) {
      return [
        ...Array.from({ length: 12 }, (_, i) => {
          const hour = i === 0 ? 12 : i;
          const next = applyHours(date, hour, false, meridiem);
          return {
            label: pad2(hour),
            value: hour,
            inner: false,
            index: hour % 12,
            disabled: isTimeDisabled(next, "hours", validation),
          };
        }),
        ...Array.from({ length: 12 }, (_, i) => {
          const hour = i === 0 ? 0 : i + 12;
          const next = applyHours(date, hour, false, meridiem);
          return {
            label: pad2(hour),
            value: hour,
            inner: true,
            index: i,
            disabled: isTimeDisabled(next, "hours", validation),
          };
        }),
      ];
    }
    if (view === "hours") {
      return Array.from({ length: 12 }, (_, i) => {
        const hour = i + 1;
        const next = applyHours(date, hour % 12, true, meridiem);
        return {
          label: String(hour),
          value: hour % 12,
          inner: false,
          index: hour % 12,
          disabled: isTimeDisabled(next, "hours", validation),
        };
      });
    }
    return Array.from({ length: 12 }, (_, i) => {
      const n = i * 5;
      const next =
        view === "seconds" ? applySeconds(date, n) : applyMinutes(date, n);
      return {
        label: pad2(n),
        value: n,
        inner: false,
        index: i,
        disabled: isTimeDisabled(next, view, validation),
      };
    });
  }, [ampm, date, meridiem, validation, view]);

  const selectedId = `time-clock-${view}-${viewValue}`;
  const formatted = formatTime(value, ampm, views);

  return (
    <div
      className={cn("relative flex items-center justify-center p-3", className)}
      data-slot="time-clock"
    >
      <ClockFace
        autoFocus={autoFocus}
        disabled={disabled}
        formatted={formatted}
        isBetweenTwoClockValues={isBetweenTwoClockValues}
        isInner={isInner}
        max={max}
        min={min}
        ampm={ampm}
        minutesStep={minutesStep}
        numbers={numbers}
        onCommit={commitViewValue}
        readOnly={readOnly}
        selectedId={selectedId}
        step={step}
        view={view}
        viewValue={viewValue}
        value={value}
        onKeyStep={delta =>
          commitViewValue(circle(viewValue + delta), "partial")
        }
        onKeyClamp={next =>
          commitViewValue(Math.max(min, Math.min(max, next)), "partial")
        }
      />
      {ampm && ampmInClock && (
        <>
          <MeridiemButton
            className="absolute bottom-6 left-6"
            disabled={disabled}
            selected={meridiem === "am"}
            onClick={() => handleMeridiemChange("am")}
          >
            AM
          </MeridiemButton>
          <MeridiemButton
            className="absolute right-6 bottom-6"
            disabled={disabled}
            selected={meridiem === "pm"}
            onClick={() => handleMeridiemChange("pm")}
          >
            PM
          </MeridiemButton>
        </>
      )}
    </div>
  );
}

function MeridiemButton({
  selected,
  className,
  ...props
}: React.ComponentProps<"button"> & { selected: boolean }) {
  return (
    <button
      type="button"
      className={cn(
        "z-10 flex size-9 items-center justify-center rounded-full text-xs font-medium transition-colors outline-none",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
        selected
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:bg-accent",
        className,
      )}
      aria-pressed={selected}
      {...props}
    />
  );
}

function ClockFace({
  ampm,
  autoFocus,
  disabled,
  formatted,
  isBetweenTwoClockValues,
  isInner,
  max,
  min,
  minutesStep,
  numbers,
  onCommit,
  onKeyClamp,
  onKeyStep,
  readOnly,
  selectedId,
  step,
  view,
  viewValue,
  value,
}: {
  ampm: boolean;
  autoFocus: boolean;
  disabled: boolean;
  formatted: string;
  isBetweenTwoClockValues: boolean;
  isInner: boolean;
  max: number;
  min: number;
  minutesStep: number;
  numbers: {
    label: string;
    value: number;
    inner: boolean;
    index: number;
    disabled?: boolean;
  }[];
  onCommit: (value: number, selection: SelectionState) => void;
  onKeyClamp: (value: number) => void;
  onKeyStep: (delta: number) => void;
  readOnly: boolean;
  selectedId: string;
  step: number;
  view: TimeView;
  viewValue: number;
  value: Date | null;
}) {
  const maskRef = React.useRef<HTMLDivElement>(null);
  const listRef = React.useRef<HTMLDivElement>(null);
  const isMoving = React.useRef(false);
  const pointerIdRef = React.useRef<number | null>(null);
  const removeListeners = React.useRef<(() => void) | undefined>(undefined);
  const previousType = React.useRef<TimeView | null>(null);
  const animated =
    previousType.current !== null && previousType.current !== view;

  React.useEffect(() => {
    previousType.current = view;
  }, [view]);

  React.useEffect(() => {
    if (autoFocus) listRef.current?.focus();
  }, [autoFocus]);

  const setTimeFromEvent = React.useCallback(
    (event: PointerEvent | React.PointerEvent, selection: SelectionState) => {
      const mask = maskRef.current;
      if (!mask) return;
      const rect = mask.getBoundingClientRect();
      const offsetX = event.clientX - rect.left;
      const offsetY = event.clientY - rect.top;
      const next =
        view === "hours"
          ? getHours(offsetX, offsetY, ampm)
          : getMinutes(offsetX, offsetY, minutesStep);
      onCommit(next, selection);
    },
    [ampm, minutesStep, onCommit, view],
  );

  const stopTracking = React.useCallback(() => {
    isMoving.current = false;
    pointerIdRef.current = null;
    removeListeners.current?.();
  }, []);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button > 0 || event.isPrimary === false || disabled || readOnly) {
      return;
    }
    stopTracking();
    isMoving.current = true;
    pointerIdRef.current = event.pointerId;
    const doc = event.currentTarget.ownerDocument;
    const onMove = (next: PointerEvent) => {
      if (next.pointerId !== pointerIdRef.current) return;
      next.preventDefault();
      setTimeFromEvent(next, "shallow");
    };
    const onUp = (next: PointerEvent) => {
      if (next.pointerId !== pointerIdRef.current) return;
      stopTracking();
      setTimeFromEvent(next, "finish");
    };
    const onCancel = (next: PointerEvent) => {
      if (next.pointerId !== pointerIdRef.current) return;
      stopTracking();
    };
    doc.addEventListener("pointermove", onMove);
    doc.addEventListener("pointerup", onUp);
    doc.addEventListener("pointercancel", onCancel);
    removeListeners.current = () => {
      doc.removeEventListener("pointermove", onMove);
      doc.removeEventListener("pointerup", onUp);
      doc.removeEventListener("pointercancel", onCancel);
      removeListeners.current = undefined;
    };
    setTimeFromEvent(event.nativeEvent, "shallow");
  };

  React.useEffect(() => () => removeListeners.current?.(), []);

  const angleMax = view === "hours" ? 12 : 60;
  let angle = (360 / angleMax) * viewValue;
  if (view === "hours" && viewValue > 12) angle -= 360;
  const pointerHeight = Math.round((isInner ? 0.26 : 0.42) * CLOCK_WIDTH);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (isMoving.current) return;
    switch (event.key) {
      case "Home":
        onKeyClamp(min);
        event.preventDefault();
        break;
      case "End":
        onKeyClamp(max);
        event.preventDefault();
        break;
      case "ArrowUp":
        onKeyStep(step);
        event.preventDefault();
        break;
      case "ArrowDown":
        onKeyStep(-step);
        event.preventDefault();
        break;
      case "PageUp":
        onKeyClamp(viewValue + 5);
        event.preventDefault();
        break;
      case "PageDown":
        onKeyClamp(viewValue - 5);
        event.preventDefault();
        break;
      case "Enter":
      case " ":
        onCommit(viewValue, "finish");
        event.preventDefault();
        break;
      default:
        break;
    }
  };

  return (
    <div
      className="relative size-[220px] shrink-0 rounded-full bg-black/[0.07] dark:bg-white/[0.08]"
      data-slot="time-clock-face"
    >
      <div
        ref={maskRef}
        className={cn(
          "absolute inset-0 touch-none rounded-full outline-none select-none",
          !disabled && !readOnly && "cursor-pointer active:cursor-move",
        )}
        data-testid="clock"
        onPointerDown={handlePointerDown}
      />
      {value != null && (
        <>
          <div
            aria-hidden="true"
            className="absolute top-1/2 left-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary"
          />
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute bottom-1/2 left-[calc(50%-1px)] w-0.5 origin-bottom bg-primary",
              animated &&
                "motion-safe:transition-[transform,height] motion-safe:duration-200",
            )}
            style={{ height: pointerHeight, transform: `rotateZ(${angle}deg)` }}
          >
            <div
              className={cn(
                "absolute top-0 left-1/2 size-8 -translate-x-1/2 -translate-y-1/2 rounded-full",
                isBetweenTwoClockValues
                  ? "border-[3px] border-primary bg-transparent"
                  : "bg-primary",
              )}
            />
          </div>
        </>
      )}
      <div
        ref={listRef}
        role="listbox"
        tabIndex={disabled ? -1 : 0}
        aria-activedescendant={value ? selectedId : undefined}
        aria-label={
          formatted
            ? `Select ${view}. Selected time is ${formatted}`
            : `Select ${view}`
        }
        className="pointer-events-none absolute inset-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        onKeyDown={handleKeyDown}
      >
        {numbers.map(number => {
          const selected =
            view === "hours"
              ? number.value === viewValue
              : number.value === viewValue ||
                (number.value === 0 && viewValue === 0);
          const { x, y } = clockNumberOffset(number.index, number.inner);
          const optionId = `time-clock-${view}-${number.value}`;
          return (
            <span
              key={`${number.inner ? "in" : "out"}-${number.value}`}
              id={optionId}
              role="option"
              aria-selected={selected}
              aria-disabled={number.disabled || undefined}
              className={cn(
                "pointer-events-none absolute top-1/2 left-1/2 -mt-4 -ml-4 flex size-8 items-center justify-center rounded-full text-[13px] tabular-nums",
                number.inner && "text-xs",
                selected
                  ? "z-10 font-medium text-primary-foreground"
                  : "text-foreground/80",
                number.disabled && "opacity-32",
              )}
              style={{ transform: `translate(${x}px, ${y}px)` }}
            >
              {number.label}
            </span>
          );
        })}
      </div>
    </div>
  );
}

export { TimeClock };
