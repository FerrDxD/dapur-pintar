import { useState } from "react";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import {
  getAvailableQuantity,
  type PantryStock,
  type RecipeMatch,
} from "@dapur-pintar/shared";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";
import { usePantry } from "../../hooks/use-pantry";
import {
  useAddMissingToShopping,
  useCookRecipe,
  useRecipeDetail,
} from "../../hooks/use-recipes";
import { formatQuantity } from "../../lib/utils";

type RecipeDetailModalProps = {
  recipe: RecipeMatch | null;
  onClose: () => void;
};

export function RecipeDetailModal({ recipe, onClose }: RecipeDetailModalProps) {
  const cook = useCookRecipe();
  const addMissing = useAddMissingToShopping();
  const { data: pantry = [] } = usePantry();
  // Keeps the last opened recipe mounted so the modal can play its exit
  // animation after the card that owned it is gone.
  const [lastRecipe, setLastRecipe] = useState(recipe);
  if (recipe && recipe !== lastRecipe) {
    setLastRecipe(recipe);
  }
  const active = recipe ?? lastRecipe;
  const detail = useRecipeDetail(active?.id ?? null);

  if (!active) {
    return null;
  }

  const ready = active.matchPercent === 100;
  const stock: PantryStock[] = pantry.map((item) => ({
    ingredientId: item.ingredientId,
    name: item.name,
    quantity: item.quantity,
    unit: item.unit,
  }));

  const handleCook = async (allowPartial: boolean) => {
    const outcome = await cook.mutateAsync({ id: active.id, allowPartial });
    if (outcome.kind === "cooked") {
      onClose();
    }
  };

  return (
    <Modal
      open={recipe !== null}
      title={active.title}
      onClose={onClose}
      footer={
        ready ? (
          <Button
            className="w-full"
            onClick={() => void handleCook(false)}
            disabled={cook.isPending}
          >
            {cook.isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
            Masak Sekarang (Kurangi Stok)
          </Button>
        ) : (
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              className="flex-1"
              onClick={() => addMissing.mutate(active.id)}
              disabled={addMissing.isPending}
            >
              Masukkan Bahan Kurang ke Belanja
            </Button>
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => void handleCook(true)}
              disabled={cook.isPending}
            >
              {cook.isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              Tetap Masak
            </Button>
          </div>
        )
      }
    >
      <div className="space-y-5">
        <section aria-label="Bahan dan stok">
          <h3 className="mb-2 text-sm font-bold text-ink">Bahan</h3>
          <ul className="divide-y divide-rule overflow-hidden rounded-xl border border-rule">
            {active.ingredients.map((ingredient) => {
              const available = getAvailableQuantity(
                {
                  ingredientId: ingredient.ingredientId,
                  name: ingredient.name,
                  requiredQty: ingredient.requiredQty,
                  unit: ingredient.unit,
                  isOptional: ingredient.isOptional,
                },
                stock,
              );
              const enough = available + 1e-9 >= ingredient.requiredQty;
              return (
                <li
                  key={ingredient.id}
                  className="flex items-center justify-between gap-3 bg-card px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">
                      {ingredient.name}
                      {ingredient.isOptional ? (
                        <span className="ml-1 text-xs font-normal text-ink-3">(opsional)</span>
                      ) : null}
                    </p>
                    <p className="figure text-xs text-ink-2">
                      Butuh {formatQuantity(ingredient.requiredQty)} {ingredient.unit} · Stok{" "}
                      {formatQuantity(available)} {ingredient.unit}
                    </p>
                  </div>
                  {enough ? (
                    <CheckCircle2 className="size-4 shrink-0 text-accent" aria-label="Stok cukup" />
                  ) : (
                    <XCircle className="size-4 shrink-0 text-stamp-exp" aria-label="Stok kurang" />
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-label="Langkah memasak">
          <h3 className="mb-2 text-sm font-bold text-ink">Langkah memasak</h3>
          {detail.isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="h-5 animate-pulse rounded bg-paper-raised" />
              ))}
            </div>
          ) : detail.isError ? (
            <p className="text-sm text-stamp-exp">
              Gagal memuat langkah memasak.{" "}
              <button
                type="button"
                onClick={() => void detail.refetch()}
                className="font-semibold underline"
              >
                Coba lagi
              </button>
            </p>
          ) : (
            <ol className="space-y-2">
              {(detail.data?.steps ?? []).map((step, index) => (
                <li key={index} className="flex gap-3 text-sm text-ink-2">
                  <span className="figure flex size-6 shrink-0 items-center justify-center rounded-md border border-rule bg-paper text-xs font-bold text-accent">
                    {index + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </Modal>
  );
}