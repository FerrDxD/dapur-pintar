import { useId, type InputHTMLAttributes } from "react";
import { cn } from "../../lib/utils";

const FIELD =
  "w-full rounded-xl border bg-card px-3 py-2.5 text-sm text-ink outline-none transition placeholder:text-ink-3";

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  hint?: string;
};

export function Input({ label, error, hint, className, id, ...props }: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={inputId} className="block text-xs font-semibold uppercase tracking-[0.08em] text-ink-2">
        {label}
      </label>
      <input
        id={inputId}
        className={cn(
          FIELD,
          error ? "border-stamp-exp focus:outline-stamp-exp" : "border-rule-strong focus:outline-accent",
        )}
        aria-invalid={error ? true : undefined}
        {...props}
      />
      {hint && !error ? <p className="text-xs text-ink-3">{hint}</p> : null}
      {error ? <p className="text-xs font-medium text-stamp-exp">{error}</p> : null}
    </div>
  );
}

export type SelectProps = InputHTMLAttributes<HTMLSelectElement> & {
  label: string;
  error?: string;
  options: Array<{ value: string; label: string }>;
};

export function Select({ label, error, options, className, id, ...props }: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={selectId} className="block text-xs font-semibold uppercase tracking-[0.08em] text-ink-2">
        {label}
      </label>
      <select
        id={selectId}
        className={cn(FIELD, error ? "border-stamp-exp" : "border-rule-strong")}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error ? <p className="text-xs font-medium text-stamp-exp">{error}</p> : null}
    </div>
  );
}