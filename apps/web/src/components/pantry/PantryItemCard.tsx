import { memo, useEffect, useRef, useState } from "react";
import { Clock, MapPin, Minus, Pencil, Plus, Trash2 } from "lucide-react";
import type { PantryItem } from "@dapur-pintar/shared";
import {
  categoryLabel,
  cn,
  expiryLabel,
  expiryStatus,
  formatQuantity,
  storageLabel,
} from "../../lib/utils";

type PantryItemCardProps = {
  item: PantryItem;
  onAdjust: (delta: number) => void;
  onEdit: () => void;
  onDelete: () => void;
};

const iconButtonClass =
  "lift press flex size-9 items-center justify-center rounded-lg text-ink-3 transition-colors hover:bg-paper-raised hover:text-ink";

const stepperClass =
  "lift press flex size-9 touch-manipulation items-center justify-center rounded-lg border border-rule-strong bg-card text-ink transition hover:border-ink-3 active:scale-95 disabled:pointer-events-none disabled:opacity-40";

/**
 * One ingredient = one kraft tag on the fridge: punched hole, stamped
 * quantity, and a rubber-stamp status mark instead of a colored chip.
 */
export const PantryItemCard = memo(function PantryItemCard({
  item,
  onAdjust,
  onEdit,
  onDelete,
}: PantryItemCardProps) {
  const isOut = item.quantity <= 0;
  const isLow = !isOut && item.quantity <= item.minThreshold;
  const expiry = expiryStatus(item.expiryDate);
  const expiryText = expiryLabel(item.expiryDate);

  // The status stamp re-inks for a beat whenever the state changes.
  const previousStatus = useRef(`${item.quantity}|${item.minThreshold}|${item.expiryDate}`);
  const [justChanged, setJustChanged] = useState(false);
  useEffect(() => {
    const current = `${item.quantity}|${item.minThreshold}|${item.expiryDate}`;
    if (previousStatus.current === current) {
      return;
    }
    previousStatus.current = current;
    setJustChanged(true);
    const timer = setTimeout(() => setJustChanged(false), 300);
    return () => clearTimeout(timer);
  }, [item.quantity, item.minThreshold, item.expiryDate]);

  return (
    <article
      className={cn(
        "tag lift flex flex-col gap-3 rounded-2xl p-4 pl-6",
        isOut && "opacity-70",
      )}
    >
      <header className="flex items-start justify-between gap-2">
        <span className="figure rounded-md border border-rule bg-paper px-2 py-0.5 text-[11px] font-semibold text-ink-2">
          {categoryLabel(item.category)}
        </span>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit ${item.name}`}
            className={iconButtonClass}
          >
            <Pencil className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Hapus ${item.name}`}
            className={cn(iconButtonClass, "hover:text-stamp-exp")}
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="min-w-0">
        <h3 className="truncate text-base font-bold tracking-tight text-ink">{item.name}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-2">
          <MapPin className="size-3.5" aria-hidden="true" />
          {storageLabel(item.storageLocation)}
        </p>
        {expiryText ? (
          <p
            className={cn(
              "mt-0.5 flex items-center gap-1.5 text-xs font-semibold",
              expiry === "none" ? "text-ink-2" : "text-stamp-exp",
            )}
          >
            <Clock className="size-3.5" aria-hidden="true" />
            {expiryText}
          </p>
        ) : null}

        <div className="mt-2 flex flex-wrap gap-1.5">
          {isLow ? (
            <span
              className={cn(
                "stamp text-stamp-low [--stamp-wash:var(--color-stamp-low-soft)]",
                justChanged && "stamp-press",
              )}
            >
              Stok menipis
            </span>
          ) : null}
          {isOut ? (
            <span
              className={cn(
                "stamp text-stamp-exp [--stamp-wash:var(--color-stamp-exp-soft)]",
                justChanged && "stamp-press",
              )}
            >
              Habis
            </span>
          ) : null}
          {expiry !== "none" ? (
            <span
              className={cn(
                "stamp text-stamp-exp [--stamp-wash:var(--color-stamp-exp-soft)]",
                justChanged && "stamp-press",
              )}
            >
              {expiry === "expired" ? "Kedaluwarsa" : "Segera kedaluwarsa"}
            </span>
          ) : null}
        </div>
      </div>

      <footer className="rule mt-auto flex items-center justify-between gap-2 pt-3">
        <p
          className={cn(
            "figure text-xl font-bold",
            isOut ? "text-stamp-exp" : "text-ink",
          )}
        >
          {formatQuantity(item.quantity)}{" "}
          <span className="text-xs font-medium text-ink-2">{item.unit}</span>
        </p>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onAdjust(-1)}
            disabled={isOut}
            aria-label={`Kurangi stok ${item.name}`}
            className={stepperClass}
          >
            <Minus className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onAdjust(1)}
            aria-label={`Tambah stok ${item.name}`}
            className={stepperClass}
          >
            <Plus className="size-4" aria-hidden="true" />
          </button>
        </div>
      </footer>
    </article>
  );
});