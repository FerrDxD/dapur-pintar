import { X } from "lucide-react";
import { useToastStore } from "../../lib/toast";
import { cn } from "../../lib/utils";

/** A stamped note slid onto the sheet from below. */
export function Toaster() {
  const toasts = useToastStore((state) => state.toasts);
  const dismiss = useToastStore((state) => state.dismiss);

  if (toasts.length === 0) {
    return null;
  }

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4"
    >
      {toasts.map((item) => (
        <div
          key={item.id}
          className={cn(
            "tag pointer-events-auto flex w-full max-w-md items-center justify-between gap-4 px-4 py-3",
            item.leaving
              ? "anim-toast-exit"
              : "animate-[toast-in_160ms_ease-out]",
          )}
        >
          <span className="text-sm leading-snug text-ink">{item.message}</span>
          <div className="flex shrink-0 items-center gap-2">
            {item.action ? (
              <button
                type="button"
                onClick={() => {
                  item.action?.onClick();
                  dismiss(item.id);
                }}
                className="text-xs font-bold uppercase tracking-[0.08em] text-accent hover:text-accent-hover"
              >
                {item.action.label}
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => dismiss(item.id)}
              aria-label="Tutup notifikasi"
              className="lift press flex size-7 items-center justify-center rounded-md text-ink-3 hover:bg-paper-raised hover:text-ink"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}