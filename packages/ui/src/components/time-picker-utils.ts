export type TimeView = "hours" | "minutes" | "seconds";
export type Meridiem = "am" | "pm";
export type TimeSteps = {
  hours?: number;
  minutes?: number;
  seconds?: number;
};

export const DEFAULT_TIME_STEPS: Required<TimeSteps> = {
  hours: 1,
  minutes: 5,
  seconds: 5,
};

export const CLOCK_WIDTH = 220;
export const CLOCK_HOUR_WIDTH = 36;

const clockCenter = { x: CLOCK_WIDTH / 2, y: CLOCK_WIDTH / 2 };
const baseClockPoint = { x: clockCenter.x, y: 0 };
const cx = baseClockPoint.x - clockCenter.x;
const cy = baseClockPoint.y - clockCenter.y;

function rad2deg(rad: number) {
  return rad * (180 / Math.PI);
}

function getAngleValue(step: number, offsetX: number, offsetY: number) {
  const x = offsetX - clockCenter.x;
  const y = offsetY - clockCenter.y;
  const atan = Math.atan2(cx, cy) - Math.atan2(x, y);
  let deg = rad2deg(atan);
  deg = Math.round(deg / step) * step;
  deg %= 360;
  const value = Math.floor(deg / step) || 0;
  const distance = Math.sqrt(x ** 2 + y ** 2);
  return { value, distance };
}

/** Pointer-to-minute conversion used by MUI's TimeClock. */
export function getMinutes(offsetX: number, offsetY: number, step = 1) {
  const angleStep = step * 6;
  let { value } = getAngleValue(angleStep, offsetX, offsetY);
  value = (value * step) % 60;
  return value;
}

/** Pointer-to-hour conversion used by MUI's TimeClock. */
export function getHours(offsetX: number, offsetY: number, ampm: boolean) {
  const { value, distance } = getAngleValue(30, offsetX, offsetY);
  let hour = value || 12;

  if (!ampm) {
    if (distance < CLOCK_WIDTH / 2 - CLOCK_HOUR_WIDTH) {
      hour += 12;
      hour %= 24;
    }
  } else {
    hour %= 12;
  }

  return hour;
}

export function pad2(n: number) {
  return String(n).padStart(2, "0");
}

export function getMeridiem(date: Date): Meridiem {
  return date.getHours() >= 12 ? "pm" : "am";
}

export function toHours12(hours: number) {
  return hours % 12 || 12;
}

export function formatTime(
  date: Date | null,
  ampm: boolean,
  views: TimeView[] = ["hours", "minutes"],
) {
  if (!date) return "";
  const includeSeconds = views.includes("seconds");
  const m = pad2(date.getMinutes());
  const s = pad2(date.getSeconds());
  if (ampm) {
    const h = pad2(toHours12(date.getHours()));
    const mer = getMeridiem(date).toUpperCase();
    return includeSeconds ? `${h}:${m}:${s} ${mer}` : `${h}:${m} ${mer}`;
  }
  const h = pad2(date.getHours());
  return includeSeconds ? `${h}:${m}:${s}` : `${h}:${m}`;
}

export function referenceDate(value: Date | null) {
  if (value) return new Date(value.getTime());
  const next = new Date();
  next.setMinutes(0, 0, 0);
  return next;
}

export function applyHours(
  date: Date,
  hours: number,
  ampm: boolean,
  meridiem: Meridiem,
) {
  const next = new Date(date.getTime());
  if (!ampm) {
    next.setHours(hours, 0, 0, 0);
    return next;
  }
  let nextHours = hours % 12;
  if (meridiem === "pm") nextHours += 12;
  next.setHours(nextHours, 0, 0, 0);
  return next;
}

export function applyMinutes(date: Date, minutes: number) {
  const next = new Date(date.getTime());
  next.setMinutes(minutes);
  return next;
}

export function applySeconds(date: Date, seconds: number) {
  const next = new Date(date.getTime());
  next.setSeconds(seconds);
  return next;
}

export function applyMeridiem(date: Date, meridiem: Meridiem) {
  const next = new Date(date.getTime());
  const hours = next.getHours();
  if (meridiem === "pm" && hours < 12) next.setHours(hours + 12);
  if (meridiem === "am" && hours >= 12) next.setHours(hours - 12);
  return next;
}

export function sameTime(a: Date | null, b: Date | null, views: TimeView[]) {
  if (!a || !b) return a === b;
  if (views.includes("hours") && a.getHours() !== b.getHours()) return false;
  if (views.includes("minutes") && a.getMinutes() !== b.getMinutes())
    return false;
  if (views.includes("seconds") && a.getSeconds() !== b.getSeconds())
    return false;
  return true;
}

export type TimeValidationError =
  | "minTime"
  | "maxTime"
  | "shouldDisableTime"
  | null;

export type TimeValidationOptions = {
  minTime?: Date;
  maxTime?: Date;
  shouldDisableTime?: (value: Date, view: TimeView) => boolean;
};

function clockSeconds(date: Date) {
  return date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds();
}

/** Compare two dates by clock time only (date part ignored). */
export function compareClockTime(a: Date, b: Date) {
  return clockSeconds(a) - clockSeconds(b);
}

export function isTimeDisabled(
  date: Date,
  view: TimeView,
  options: TimeValidationOptions = {},
) {
  const { minTime, maxTime, shouldDisableTime } = options;
  if (minTime && compareClockTime(date, minTime) < 0) return true;
  if (maxTime && compareClockTime(date, maxTime) > 0) return true;
  if (shouldDisableTime?.(date, view)) return true;
  return false;
}

export function getTimeValidationError(
  date: Date | null,
  options: TimeValidationOptions = {},
): TimeValidationError {
  if (!date) return null;
  if (options.minTime && compareClockTime(date, options.minTime) < 0)
    return "minTime";
  if (options.maxTime && compareClockTime(date, options.maxTime) > 0)
    return "maxTime";
  if (
    options.shouldDisableTime &&
    (["hours", "minutes", "seconds"] as TimeView[]).some(view =>
      options.shouldDisableTime?.(date, view),
    )
  ) {
    return "shouldDisableTime";
  }
  return null;
}

export function timeErrorMessage(error: TimeValidationError) {
  if (error === "minTime") return "Pick a later time.";
  if (error === "maxTime") return "Pick an earlier time.";
  if (error === "shouldDisableTime") return "That time is not available.";
  return null;
}
