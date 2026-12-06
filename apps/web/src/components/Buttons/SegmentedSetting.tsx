import { useId } from "react";

type Option = { value: string; label: string };

export function SegmentedSetting({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly [Option, Option];
  value: string;
  onChange: (value: string) => void;
}) {
  const group = useId();
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="w-36 shrink-0 rounded-md bg-muted p-1"
    >
      <div className="relative grid grid-cols-2">
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 left-0 w-1/2 rounded-sm bg-background shadow-sm transition-transform motion-reduce:transition-none ${value === options[1].value ? "translate-x-full" : ""}`}
        />
        {options.map(option => (
          <label key={option.value} className="relative cursor-pointer">
            <input
              className="peer sr-only"
              type="radio"
              name={group}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            <span className="flex h-8 items-center justify-center rounded-sm text-xs font-medium text-muted-foreground peer-checked:text-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}
