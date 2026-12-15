import { memo } from "react";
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
  "flex size-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400";

const stepperClass =
  "flex size-9 touch-manipulation items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 active:scale-95 disabled:pointer-events-none disabled:opacity-40";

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

  return (
    <article
      className={cn(
        "flex flex-col gap-3 rounded-2xl border p-4 transition",
        isOut
          ? "border-slate-200 bg-slate-50 opacity-60"
          : isLow
            ? "border-amber-300 bg-amber-50/30"
            : "border-slate-200 bg-white",
      )}
    >
      <header className="flex items-start justify-between gap-2">
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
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
            className={cn(iconButtonClass, "hover:text-rose-600")}
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="min-w-0">
        <h3 className="truncate text-base font-bold text-slate-900">{item.name}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
          <MapPin className="size-3.5" aria-hidden="true" />
          {storageLabel(item.storageLocation)}
        </p>
        {expiryText ? (
          <p
            className={cn(
              "mt-0.5 flex items-center gap-1.5 text-xs font-medium",
              expiry === "none" ? "text-slate-500" : "text-rose-600",
            )}
          >
            <Clock className="size-3.5" aria-hidden="true" />
            {expiryText}
          </p>
        ) : null}
        <div className="mt-2 flex flex-wrap gap-1.5">
          {isLow ? (
            <span className="rounded-lg bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
              Stok menipis!
            </span>
          ) : null}
          {isOut ? (
            <span className="rounded-lg bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
              Habis!
            </span>
          ) : null}
          {expiry !== "none" ? (
            <span className="rounded-lg bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
              {expiry === "expired" ? "Kedaluwarsa" : "Segera kedaluwarsa"}
            </span>
          ) : null}
        </div>
      </div>

      <footer className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <p
          className={cn(
            "text-lg font-bold tabular-nums",
            isOut ? "text-rose-600" : "text-slate-900",
          )}
        >
          {formatQuantity(item.quantity)}{" "}
          <span className="text-xs font-medium text-slate-500">{item.unit}</span>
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
