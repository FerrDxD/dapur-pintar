import { useCallback, useMemo, useRef, useState, type FormEvent } from "react";
import { Plus, RefreshCw, ShoppingCart, Trash2 } from "lucide-react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { UNITS, type ShoppingSource, type Unit } from "@dapur-pintar/shared";
import { Button } from "../components/ui/Button";
import {
  useClearCompleted,
  useCreateShopping,
  useDeleteShopping,
  useShopping,
  useSyncLowStock,
  useToggleShopping,
} from "../hooks/use-shopping";
import { cn, formatQuantity } from "../lib/utils";

const SOURCE_LABELS: Record<ShoppingSource, string> = {
  MANUAL: "Manual",
  LOW_STOCK: "Stok menipis",
  RECIPE: "Dari resep",
};

export function ShoppingPage() {
  const { data: items = [], isPending, isError, refetch } = useShopping();
  const create = useCreateShopping();
  const toggle = useToggleShopping();
  const remove = useDeleteShopping();
  const sync = useSyncLowStock();
  const clear = useClearCompleted();

  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [unit, setUnit] = useState<Unit>("pcs");

  const handleAdd = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (name.trim() === "") {
      return;
    }
    create.mutate(
      { itemName: name.trim(), quantity: Number(quantity) || 1, unit },
      {
        onSuccess: () => {
          setName("");
          setQuantity("1");
        },
      },
    );
  };

  const pendingCount = items.filter((item) => !item.isChecked).length;

  // Virtualized list: only the rows inside the scroll viewport are rendered,
  // so a 500-item shopping list costs the same as a 10-item one.
  const scrollRef = useRef<HTMLDivElement>(null);
  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 64,
    overscan: 4,
  });

  const toggleItem = useCallback(
    (id: string, isChecked: boolean) => toggle.mutate({ id, isChecked }),
    [toggle],
  );

  return (
    <section aria-label="Daftar Belanja">
      <form onSubmit={handleAdd} className="mb-3 flex flex-col gap-2 sm:flex-row">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Tambah item belanja..."
          aria-label="Nama item belanja"
          className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
        />
        <div className="flex gap-2">
          <input
            type="number"
            min={0}
            step="0.01"
            inputMode="decimal"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            aria-label="Jumlah item belanja"
            className="w-24 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
          />
          <select
            value={unit}
            onChange={(event) => setUnit(event.target.value as Unit)}
            aria-label="Satuan item belanja"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
          >
            {UNITS.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
          <Button type="submit" disabled={create.isPending || name.trim() === ""}>
            <Plus className="size-4" aria-hidden="true" />
            Tambah
          </Button>
        </div>
      </form>

      <div className="mb-4 flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" onClick={() => sync.mutate()} disabled={sync.isPending}>
          <RefreshCw className={cn("size-4", sync.isPending && "animate-spin")} aria-hidden="true" />
          Tarik Stok Menipis
        </Button>
        <Button variant="ghost" size="sm" onClick={() => clear.mutate()} disabled={clear.isPending}>
          <Trash2 className="size-4" aria-hidden="true" />
          Hapus Selesai
        </Button>
        <span className="ml-auto self-center text-xs text-slate-400">
          {pendingCount} item belum dibeli
        </span>
      </div>

      {isPending ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-14 animate-pulse rounded-xl bg-slate-100" />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
          Gagal memuat daftar belanja.{" "}
          <button type="button" onClick={() => void refetch()} className="font-semibold underline">
            Coba lagi
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <ShoppingCart className="size-10 text-slate-300" aria-hidden="true" />
          <h2 className="mt-3 text-base font-bold text-slate-900">Daftar belanja kosong</h2>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            Tambah item manual, atau tarik bahan yang stoknya menipis dari dapur.
          </p>
        </div>
      ) : (
        <div
          ref={scrollRef}
          className="max-h-[calc(100dvh-19rem)] overflow-y-auto overscroll-contain"
          aria-label="Daftar item belanja"
          role="list"
        >
          <ul
            className="relative w-full"
            style={{ height: `${virtualizer.getTotalSize()}px` }}
          >
            {virtualizer.getVirtualItems().map((virtualRow) => {
              const item = items[virtualRow.index];
              if (!item) {
                return null;
              }
              return (
                <li
                  key={item.id}
                  data-index={virtualRow.index}
                  ref={virtualizer.measureElement}
                  className="absolute left-0 w-full pb-2"
                  style={{ transform: `translateY(${virtualRow.start}px)` }}
                >
                  <div
                    className={cn(
                      "flex items-center gap-2 rounded-xl border bg-white px-2 py-1.5 transition",
                      item.isChecked ? "border-slate-100 opacity-60" : "border-slate-200",
                    )}
                  >
                    <label className="flex size-10 shrink-0 cursor-pointer items-center justify-center">
                      <input
                        type="checkbox"
                        checked={item.isChecked}
                        onChange={(event) =>
                          toggleItem(item.id, event.target.checked)
                        }
                        aria-label={`Tandai ${item.itemName} ${item.isChecked ? "belum dibeli" : "sudah dibeli"}`}
                        className="size-5 accent-emerald-600"
                      />
                    </label>
                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          "truncate text-sm font-medium",
                          item.isChecked ? "text-slate-400 line-through" : "text-slate-800",
                        )}
                      >
                        {item.itemName}
                      </p>
                      <p className="text-xs text-slate-400">
                        {formatQuantity(item.quantity)} {item.unit} · {SOURCE_LABELS[item.source]}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove.mutate(item.id)}
                      aria-label={`Hapus ${item.itemName} dari daftar belanja`}
                      className="flex size-10 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-rose-600"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
