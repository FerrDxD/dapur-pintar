import {
  useCallback,
  useDeferredValue,
  memo,
  useMemo,
  useState,
  type CSSProperties,
} from "react";
import { PackageOpen, Plus, Search } from "lucide-react";
import {
  PANTRY_CATEGORIES,
  PANTRY_CATEGORY_LABELS,
  type PantryCategory,
  type PantryItem,
} from "@dapur-pintar/shared";
import { Button } from "../components/ui/Button";
import { PantryItemCard } from "../components/pantry/PantryItemCard";
import { PantryItemModal } from "../components/pantry/PantryItemModal";
import {
  useAdjustPantry,
  useCreatePantry,
  useDeletePantry,
  usePantry,
} from "../hooks/use-pantry";
import { toast } from "../lib/toast";

type CategoryFilter = "ALL" | PantryCategory;

type GridItemProps = {
  item: PantryItem;
  adjust: ReturnType<typeof useAdjustPantry>;
  remove: ReturnType<typeof useDeletePantry>;
  create: ReturnType<typeof useCreatePantry>;
  onEdit: (item: PantryItem) => void;
};

/**
 * Per-item container: keeps the card's callbacks referentially stable so the
 * memoized PantryItemCard only re-renders when its own data changes.
 */
const GridItem = memo(function GridItem({ item, adjust, remove, create, onEdit }: GridItemProps) {
  const handleAdjust = useCallback(
    (delta: number) => adjust.mutate({ id: item.id, delta }),
    [adjust, item.id],
  );
  const handleOpenEdit = useCallback(() => onEdit(item), [onEdit, item]);
  const handleDelete = useCallback(() => {
    remove.mutate(item.id, {
      onSuccess: () => {
        toast(`"${item.name}" dihapus`, {
          label: "Urungkan",
          onClick: () =>
            create.mutate({
              name: item.name,
              category: item.category,
              storageLocation: item.storageLocation,
              quantity: item.quantity,
              unit: item.unit,
              minThreshold: item.minThreshold,
              expiryDate: item.expiryDate,
            }),
        });
      },
    });
  }, [remove, create, item]);

  return (
    <PantryItemCard
      item={item}
      onAdjust={handleAdjust}
      onEdit={handleOpenEdit}
      onDelete={handleDelete}
    />
  );
});

export function PantryPage() {
  const { data: items = [], isPending, isError, refetch } = usePantry();
  const adjust = useAdjustPantry();
  const remove = useDeletePantry();
  const create = useCreatePantry();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PantryItem | null>(null);

  // The text input updates instantly; the filtering runs on the deferred value
  // so typing never blocks rendering.
  const deferredSearch = useDeferredValue(search);

  const filtered = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();
    return items.filter((item) => {
      const matchesSearch = query === "" || item.name.toLowerCase().includes(query);
      const matchesCategory = category === "ALL" || item.category === category;
      return matchesSearch && matchesCategory;
    });
  }, [items, deferredSearch, category]);

  const openCreate = useCallback(() => {
    setEditing(null);
    setModalOpen(true);
  }, []);

  const handleEdit = useCallback((item: PantryItem) => {
    setEditing(item);
    setModalOpen(true);
  }, []);

  return (
    <section aria-label="Stok Dapur">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-3"
            aria-hidden="true"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari bahan dapur..."
            aria-label="Cari bahan dapur"
            className="w-full rounded-xl border border-rule-strong bg-card py-2.5 pl-9 pr-3 text-sm text-ink outline-none transition placeholder:text-ink-3 focus:outline-accent"
          />
        </div>
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value as CategoryFilter)}
          aria-label="Filter kategori"
          className="rounded-xl border border-rule-strong bg-card px-3 py-2.5 text-sm text-ink-2 outline-none focus:outline-accent"
        >
          <option value="ALL">Semua Kategori</option>
          {PANTRY_CATEGORIES.map((value) => (
            <option key={value} value={value}>
              {PANTRY_CATEGORY_LABELS[value]}
            </option>
          ))}
        </select>
        <Button onClick={openCreate}>
          <Plus className="size-4" aria-hidden="true" />
          Tambah Bahan
        </Button>
      </div>

      {isPending ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-44 animate-pulse rounded-2xl bg-paper-raised" />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-rule bg-card p-6 text-center text-sm text-ink-2">
          Gagal memuat stok dapur.{" "}
          <button type="button" onClick={() => void refetch()} className="font-semibold underline">
            Coba lagi
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <EmptySheet
          empty={items.length === 0}
          onReset={() => {
            setSearch("");
            setCategory("ALL");
          }}
          onAdd={openCreate}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((item, index) => (
            <div
              key={item.id}
              className="stagger-item"
              style={{ "--stagger-index": index } as CSSProperties }
            >
              <GridItem
                item={item}
                adjust={adjust}
                remove={remove}
                create={create}
                onEdit={handleEdit}
              />
            </div>
          ))}
        </div>
      )}

      <PantryItemModal open={modalOpen} item={editing} onClose={() => setModalOpen(false)} />
    </section>
  );
}

/** A stamped blank sheet: dashed rules, drawn icon, one action. */
function EmptySheet({
  empty,
  onReset,
  onAdd,
}: {
  empty: boolean;
  onReset: () => void;
  onAdd: () => void;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-rule-strong bg-card px-6 py-14 text-center">
      <PackageOpen className="size-10 text-ink-3" aria-hidden="true" />
      <h2 className="mt-3 text-base font-bold text-ink">
        {empty ? "Stok dapur masih kosong" : "Tidak ada bahan yang cocok"}
      </h2>
      <p className="mt-1 max-w-sm text-sm text-ink-2">
        {empty
          ? "Mulai catat bahan pertamamu agar tidak ada yang terlewat atau kedaluwarsa."
          : "Coba kata kunci lain atau ganti filter kategori."}
      </p>
      {empty ? (
        <Button onClick={onAdd} className="mt-4">
          <Plus className="size-4" aria-hidden="true" />
          Tambah Bahan Pertama
        </Button>
      ) : (
        <Button variant="secondary" onClick={onReset} className="mt-4">
          Reset Filter
        </Button>
      )}
    </div>
  );
}