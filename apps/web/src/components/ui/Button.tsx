import type { ButtonHTMLAttributes } from "react";
import { cn } from "../../lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "md" | "sm" | "icon";

const VARIANTS: Record<Variant, string> = {
  // Solid stamped action in the one brand ink.
  primary:
    "bg-accent text-paper-raised border border-accent-hover hover:bg-accent-hover",
  // Ink outline on paper.
  secondary:
    "bg-card text-ink border border-rule-strong hover:border-ink-3 hover:bg-paper-raised",
  ghost: "text-ink-2 border border-transparent hover:bg-paper-raised hover:text-ink",
  danger: "bg-stamp-exp text-paper-raised border border-stamp-exp hover:brightness-95",
};

const SIZES: Record<Size, string> = {
  md: "min-h-11 px-4 text-sm",
  sm: "min-h-9 px-3 text-xs",
  icon: "size-9 shrink-0",
};

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "lift press inline-flex items-center justify-center gap-2 rounded-xl font-semibold",
        "focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-50",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    />
  );
}