import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { usePresence } from "../../hooks/use-presence";
import { cn } from "../../lib/utils";

type ModalProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
};

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** A paper slip: punched holes along the top edge, ink rule, paper shadow. */
export function Modal({ open, title, onClose, children, footer }: ModalProps) {
  // Keeps the slip mounted for its 120ms exit when `open` flips to false.
  const { mounted, phase } = usePresence(open, 120);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mounted) {
      return;
    }
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    const focusables = (): HTMLElement[] =>
      Array.from(panel?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []).filter(
        (element) => element.offsetParent !== null,
      );

    focusables()[0]?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") {
        return;
      }
      const items = focusables();
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) {
        return;
      }
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      previouslyFocused?.focus();
    };
  }, [mounted, onClose]);

  if (!mounted) {
    return null;
  }

  return (
    <div
      className={cn(
        "fixed inset-0 z-40 flex items-end justify-center bg-ink/40 backdrop-blur-[2px] sm:items-center sm:p-4",
        phase === "enter" ? "anim-fade" : "anim-fade-out",
      )}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          "tag relative flex max-h-[92dvh] w-full flex-col rounded-t-2xl pt-6 shadow-[2px_2px_0_rgba(33,29,23,0.05),10px_18px_36px_-14px_rgba(33,29,23,0.35)] sm:max-w-lg sm:rounded-2xl",
          phase === "enter" ? "anim-modal-enter" : "anim-modal-exit",
        )}
      >
        {/* punch holes */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center gap-10 pt-2">
          {Array.from({ length: 3 }).map((_, index) => (
            <span
              key={index}
              className="block size-2 rounded-full bg-paper shadow-[inset_0_1px_1px_rgba(33,29,23,0.35),0_0_0_1px_var(--color-rule)]"
            />
          ))}
        </div>

        <header className="flex shrink-0 items-center justify-between border-b border-rule px-4 pb-3">
          <h2 className="text-lg font-bold tracking-tight text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="lift press flex size-9 items-center justify-center rounded-lg text-ink-2 hover:bg-paper-raised"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </header>
        <div className="overflow-y-auto px-4 py-4">{children}</div>
        {footer ? (
          <footer className="shrink-0 border-t border-rule px-4 py-3">{footer}</footer>
        ) : null}
      </div>
    </div>
  );
}

export function SectionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("text-xs font-semibold uppercase tracking-[0.08em] text-ink-2", className)}>
      {children}
    </p>
  );
}