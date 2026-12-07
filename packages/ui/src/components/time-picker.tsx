"use client";
import { useTimePickerSettings } from "./time-picker-settings";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { ClockIcon } from "lucide-react";
import * as React from "react";

import { DigitalClock } from "./digital-clock";
import { MultiSectionDigitalClock } from "./multi-section-digital-clock";
import { TimeClock } from "./time-clock";
import { TimeField } from "./time-field";
import { cn } from "@repo/ui/lib/utils";
import {
  applyMeridiem,
  getMeridiem,
  pad2,
  referenceDate,
  toHours12,
  type TimeSteps,
  type TimeValidationError,
  type TimeView,
} from "./time-picker-utils";

const DESKTOP_MODE_MEDIA_QUERY = "(pointer: fine)";

type FieldChrome = {
  label?: React.ReactNode;
  description?: React.ReactNode;
  error?: boolean | string;
  onError?: (error: TimeValidationError, value: Date | null) => void;
  minTime?: Date;
  maxTime?: Date;
  shouldDisableTime?: (value: Date, view: TimeView) => boolean;
  skipDisabled?: boolean;
  clearable?: boolean;
  id?: string;
  "aria-label"?: string;
};

type PickerProps = FieldChrome & {
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (value: Date | null) => void;
  onAccept?: (value: Date | null) => void;
  ampm?: boolean;
  views?: TimeView[];
  openTo?: TimeView;
  timeStep?: number;
  timeSteps?: TimeSteps;
  minutesStep?: number;
  disabled?: boolean;
  readOnly?: boolean;
  name?: string;
  className?: string;
};

export type TimePickerProps = PickerProps & {
  desktopModeMediaQuery?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  closeOnSelect?: boolean;
  thresholdToRenderTimeInASingleColumn?: number;
};

function fieldChrome(props: FieldChrome) {
  return {
    label: props.label,
    description: props.description,
    error: props.error,
    onError: props.onError,
    minTime: props.minTime,
    maxTime: props.maxTime,
    shouldDisableTime: props.shouldDisableTime,
    clearable: props.clearable,
    id: props.id,
    "aria-label": props["aria-label"],
  };
}

function useTimeDraft(current: Date | null, open: boolean) {
  const [draft, setDraft] = React.useState(current);
  const [source, setSource] = React.useState({ current, open });
  if (source.current !== current || source.open !== open) {
    setSource({ current, open });
    if (open) setDraft(current);
  }
  return [draft, setDraft] as const;
}

function useControllableTime({
  value,
  defaultValue = null,
  onChange,
}: {
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (value: Date | null) => void;
}) {
  const [uncontrolled, setUncontrolled] = React.useState<Date | null>(
    defaultValue,
  );
  const isControlled = value !== undefined;
  const current = isControlled ? value : uncontrolled;
  const setValue = React.useCallback(
    (next: Date | null) => {
      if (!isControlled) setUncontrolled(next);
      onChange?.(next);
    },
    [isControlled, onChange],
  );
  return [current, setValue] as const;
}

function useDesktopMode(query: string) {
  const subscribe = React.useCallback(
    (onStoreChange: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onStoreChange);
      return () => media.removeEventListener("change", onStoreChange);
    },
    [query],
  );
  const getSnapshot = React.useCallback(
    () => window.matchMedia(query).matches,
    [query],
  );
  return React.useSyncExternalStore(subscribe, getSnapshot, () => true);
}

function TimePicker({
  desktopModeMediaQuery = DESKTOP_MODE_MEDIA_QUERY,
  ...props
}: TimePickerProps) {
  const desktop = useDesktopMode(desktopModeMediaQuery);
  if (desktop) return <DesktopTimePicker {...props} />;
  return <MobileTimePicker {...props} />;
}

function DesktopTimePicker({
  value,
  defaultValue = null,
  onChange,
  onAccept,
  ampm = true,
  views = ["hours", "minutes"],
  timeStep = 30,
  timeSteps,
  minutesStep = 5,
  disabled = false,
  readOnly = false,
  name,
  className,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  closeOnSelect = false,
  thresholdToRenderTimeInASingleColumn = 24,
  skipDisabled = false,
  ...chrome
}: TimePickerProps) {
  const { labels } = useTimePickerSettings();
  const [current, setCurrent] = useControllableTime({
    value,
    defaultValue,
    onChange,
  });
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolledOpen;
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  };
  const [draft, setDraft] = useTimeDraft(current, open);
  const fieldRef = React.useRef<HTMLDivElement>(null);

  const handleOpenChange = (next: boolean, details?: { reason?: string }) => {
    if (!next) {
      if (
        details?.reason === "escape-key" ||
        details?.reason === "trigger-press"
      ) {
        setDraft(current);
      } else if (
        details?.reason === "outside-press" ||
        details?.reason === "focus-out"
      ) {
        setCurrent(draft);
        onAccept?.(draft);
      }
    }
    setOpen(next);
  };

  const steps = { minutes: minutesStep, ...timeSteps };
  const optionCount = Math.floor((24 * 60) / timeStep);
  const useDigitalClock = optionCount <= thresholdToRenderTimeInASingleColumn;
  const validation = {
    minTime: chrome.minTime,
    maxTime: chrome.maxTime,
    shouldDisableTime: chrome.shouldDisableTime,
  };

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={handleOpenChange}>
      <div
        ref={fieldRef}
        className={cn("relative w-full min-w-[11rem]", className)}
        data-slot="desktop-time-picker"
      >
        <TimeField
          {...fieldChrome(chrome)}
          ampm={ampm}
          disabled={disabled}
          name={name}
          open={open}
          readOnly={readOnly}
          value={open ? draft : current}
          views={views}
          onChange={open ? setDraft : setCurrent}
          onOpen={() => setOpen(true)}
          openButton={
            <PopoverPrimitive.Trigger
              disabled={disabled}
              nativeButton
              aria-label={labels.chooseTime}
              className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ClockIcon className="size-4" />
            </PopoverPrimitive.Trigger>
          }
        />
        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Positioner
            anchor={fieldRef}
            side="bottom"
            align="start"
            sideOffset={4}
            className="z-50"
          >
            <PopoverPrimitive.Popup
              className={cn(
                "relative origin-(--transform-origin) overflow-hidden rounded-lg border bg-popover bg-clip-padding text-popover-foreground shadow-lg outline-none",
                "before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)]",
                "data-ending-style:scale-98 data-ending-style:opacity-0 data-starting-style:scale-98 data-starting-style:opacity-0",
                "dark:before:shadow-[0_-1px_--theme(--color-white/8%)]",
              )}
            >
              {useDigitalClock ? (
                <DigitalClock
                  ampm={ampm}
                  autoFocus
                  disabled={disabled}
                  readOnly={readOnly}
                  skipDisabled={skipDisabled}
                  timeStep={timeStep}
                  value={draft}
                  onChange={next => {
                    setDraft(next);
                    if (closeOnSelect) {
                      setCurrent(next);
                      onAccept?.(next);
                      setOpen(false);
                    }
                  }}
                  {...validation}
                />
              ) : (
                <MultiSectionDigitalClock
                  ampm={ampm}
                  disabled={disabled}
                  readOnly={readOnly}
                  skipDisabled={skipDisabled}
                  timeSteps={steps}
                  value={draft}
                  views={views}
                  onChange={setDraft}
                  {...validation}
                />
              )}
              <div className="flex justify-end gap-1 border-t border-border/80 px-1.5 py-1">
                <button
                  type="button"
                  className="rounded-md px-2.5 py-1.5 text-xs font-semibold tracking-[0.08em] text-primary uppercase hover:bg-primary/8"
                  onClick={() => {
                    setDraft(current);
                    setOpen(false);
                  }}
                >
                  {labels.cancel}
                </button>
                <button
                  type="button"
                  className="rounded-md px-2.5 py-1.5 text-xs font-semibold tracking-[0.08em] text-primary uppercase hover:bg-primary/8"
                  onClick={() => {
                    setCurrent(draft);
                    onAccept?.(draft);
                    setOpen(false);
                  }}
                >
                  {labels.ok}
                </button>
              </div>
            </PopoverPrimitive.Popup>
          </PopoverPrimitive.Positioner>
        </PopoverPrimitive.Portal>
      </div>
    </PopoverPrimitive.Root>
  );
}

function MobileTimePicker({
  value,
  defaultValue = null,
  onChange,
  onAccept,
  ampm = true,
  views = ["hours", "minutes"],
  openTo,
  minutesStep = 1,
  disabled = false,
  readOnly = false,
  name,
  className,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  ...chrome
}: TimePickerProps) {
  const { labels } = useTimePickerSettings();
  const [current, setCurrent] = useControllableTime({
    value,
    defaultValue,
    onChange,
  });
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolledOpen;
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  };
  const [draft, setDraft] = useTimeDraft(current, open);

  const handleOpenChange = (next: boolean) => {
    if (!next) setDraft(current);
    setOpen(next);
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={handleOpenChange}>
      <div
        className={cn("w-full min-w-[11rem]", className)}
        data-slot="mobile-time-picker"
      >
        <TimeField
          {...fieldChrome(chrome)}
          ampm={ampm}
          disabled={disabled}
          name={name}
          open={open}
          readOnly
          value={current}
          views={views}
          onChange={setCurrent}
          onOpen={() => {
            if (disabled) return;
            setOpen(true);
          }}
        />
        <DialogPrimitive.Portal>
          <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-black/32 backdrop-blur-sm transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />
          <div className="fixed inset-0 z-50 grid place-items-end p-0 sm:place-items-center sm:p-4">
            <DialogPrimitive.Popup
              aria-label={labels.selectTime}
              className={cn(
                "w-full max-w-sm overflow-hidden border bg-popover text-popover-foreground shadow-lg outline-none sm:rounded-2xl",
                "data-ending-style:opacity-0 data-starting-style:opacity-0 max-sm:data-ending-style:translate-y-4 max-sm:data-starting-style:translate-y-4",
              )}
            >
              <PickerBody
                ampm={ampm}
                draft={draft}
                maxTime={chrome.maxTime}
                minTime={chrome.minTime}
                minutesStep={minutesStep}
                openTo={openTo}
                readOnly={readOnly}
                shouldDisableTime={chrome.shouldDisableTime}
                views={views}
                onCancel={() => setOpen(false)}
                onChange={setDraft}
                onOk={() => {
                  setCurrent(draft);
                  onAccept?.(draft);
                  setOpen(false);
                }}
              />
            </DialogPrimitive.Popup>
          </div>
        </DialogPrimitive.Portal>
      </div>
    </DialogPrimitive.Root>
  );
}

function StaticTimePicker({
  value,
  defaultValue = null,
  onChange,
  onAccept,
  ampm = true,
  views = ["hours", "minutes"],
  openTo,
  minutesStep = 1,
  disabled = false,
  readOnly = false,
  className,
  minTime,
  maxTime,
  shouldDisableTime,
}: PickerProps) {
  const [current, setCurrent] = useControllableTime({
    value,
    defaultValue,
    onChange,
  });
  const snapshot = React.useRef(current);

  return (
    <div
      className={cn(
        "w-full max-w-sm overflow-hidden rounded-2xl border bg-popover text-popover-foreground shadow-xs",
        className,
      )}
      data-slot="static-time-picker"
    >
      <PickerBody
        ampm={ampm}
        disabled={disabled}
        draft={current}
        maxTime={maxTime}
        minTime={minTime}
        minutesStep={minutesStep}
        openTo={openTo}
        readOnly={readOnly}
        shouldDisableTime={shouldDisableTime}
        views={views}
        onCancel={() => setCurrent(snapshot.current)}
        onChange={setCurrent}
        onOk={() => {
          snapshot.current = current;
          onAccept?.(current);
        }}
      />
    </div>
  );
}

function PickerBody({
  draft,
  onChange,
  onOk,
  onCancel,
  ampm,
  views,
  openTo,
  minutesStep,
  disabled,
  readOnly,
  minTime,
  maxTime,
  shouldDisableTime,
}: {
  draft: Date | null;
  onChange: (value: Date | null) => void;
  onOk: () => void;
  onCancel: () => void;
  ampm: boolean;
  views: TimeView[];
  openTo?: TimeView;
  minutesStep: number;
  disabled?: boolean;
  readOnly?: boolean;
  minTime?: Date;
  maxTime?: Date;
  shouldDisableTime?: (value: Date, view: TimeView) => boolean;
}) {
  const { labels } = useTimePickerSettings();
  const titleId = React.useId();
  const [view, setView] = React.useState<TimeView>(
    openTo ?? views[0] ?? "hours",
  );
  const date = referenceDate(draft);
  const meridiem = getMeridiem(date);
  const empty = draft == null;

  return (
    <div className="flex flex-col">
      <div className="flex items-start justify-between gap-4 bg-primary px-5 pt-4 pb-3.5 text-primary-foreground">
        <div className="flex min-w-0 flex-col gap-2">
          <h2
            id={titleId}
            className="text-[11px] font-medium tracking-[0.12em] text-primary-foreground/70 uppercase"
          >
            {labels.selectTime}
          </h2>
          <div className="flex items-baseline text-[2.5rem] leading-none font-semibold tracking-tight tabular-nums">
            {views.includes("hours") ? (
              <ToolbarUnit
                active={view === "hours"}
                label={labels.hours}
                onClick={() => setView("hours")}
              >
                {empty
                  ? "--"
                  : pad2(ampm ? toHours12(date.getHours()) : date.getHours())}
              </ToolbarUnit>
            ) : null}
            {views.includes("minutes") ? (
              <>
                <span className="px-0.5 text-primary-foreground/50">:</span>
                <ToolbarUnit
                  active={view === "minutes"}
                  label={labels.minutes}
                  onClick={() => setView("minutes")}
                >
                  {empty ? "--" : pad2(date.getMinutes())}
                </ToolbarUnit>
              </>
            ) : null}
            {views.includes("seconds") ? (
              <>
                <span className="px-0.5 text-primary-foreground/50">:</span>
                <ToolbarUnit
                  active={view === "seconds"}
                  label={labels.seconds}
                  onClick={() => setView("seconds")}
                >
                  {empty ? "--" : pad2(date.getSeconds())}
                </ToolbarUnit>
              </>
            ) : null}
          </div>
        </div>
        {ampm ? (
          <div className="flex flex-col overflow-hidden rounded-md border border-primary-foreground/20 text-xs font-medium">
            <button
              type="button"
              className={cn(
                "px-2.5 py-1.5",
                meridiem === "am"
                  ? "bg-primary-foreground/16"
                  : "text-primary-foreground/60 hover:bg-primary-foreground/8",
              )}
              aria-pressed={meridiem === "am"}
              disabled={disabled || readOnly}
              onClick={() => onChange(applyMeridiem(date, "am"))}
            >
              AM
            </button>
            <button
              type="button"
              className={cn(
                "px-2.5 py-1.5",
                meridiem === "pm"
                  ? "bg-primary-foreground/16"
                  : "text-primary-foreground/60 hover:bg-primary-foreground/8",
              )}
              aria-pressed={meridiem === "pm"}
              disabled={disabled || readOnly}
              onClick={() => onChange(applyMeridiem(date, "pm"))}
            >
              PM
            </button>
          </div>
        ) : null}
      </div>
      <TimeClock
        ampm={ampm}
        disabled={disabled}
        maxTime={maxTime}
        minTime={minTime}
        minutesStep={minutesStep}
        readOnly={readOnly}
        shouldDisableTime={shouldDisableTime}
        value={draft}
        view={view}
        views={views}
        onChange={onChange}
        onViewChange={setView}
      />
      <div className="flex justify-end gap-1 px-2 pb-2">
        <button
          type="button"
          className="rounded-md px-3 py-1.5 text-sm font-medium text-foreground/80 hover:bg-accent hover:text-foreground"
          onClick={onCancel}
        >
          {labels.cancel}
        </button>
        <button
          type="button"
          className="rounded-md px-3 py-1.5 text-sm font-medium text-foreground/80 hover:bg-accent hover:text-foreground"
          onClick={onOk}
        >
          {labels.ok}
        </button>
      </div>
    </div>
  );
}

function ToolbarUnit({
  active,
  label,
  children,
  onClick,
}: {
  active: boolean;
  label: string;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      className={cn(
        "rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground/60",
        active ? "text-primary-foreground" : "text-primary-foreground/45",
      )}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export {
  TimePicker,
  DesktopTimePicker,
  MobileTimePicker,
  StaticTimePicker,
  TimeField,
  TimeClock,
  DigitalClock,
  MultiSectionDigitalClock,
};

export type { TimeValidationError };
