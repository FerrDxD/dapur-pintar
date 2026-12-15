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
  // Steps arrive lazily: only when a card is actually opened.
  const detail = useRecipeDetail(recipe?.id ?? null);

  if (!recipe) {
    return null;
  }

  const stock: PantryStock[] = pantry.map((item) => ({
    ingredientId: item.ingredientId,
    name: item.name,
    quantity: item.quantity,
    unit: item.unit,
  }));

  const handleCook = async (allowPartial: boolean) => {
    const outcome = await cook.mutateAsync({ id: recipe.id, allowPartial });
    if (outcome.kind === "cooked") {
      onClose();
    }
  };

  const ready = recipe.matchPercent === 100;

  return (
    <Modal
      open
      title={recipe.title}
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
              onClick={() => addMissing.mutate(recipe.id)}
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
          <h3 className="mb-2 text-sm font-bold text-slate-900">Bahan</h3>
          <ul className="divide-y divide-slate-100 rounded-xl border border-slate-100">
            {recipe.ingredients.map((ingredient) => {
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
                  className="flex items-center justify-between gap-3 px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-700">
                      {ingredient.name}
                      {ingredient.isOptional ? (
                        <span className="ml-1 text-xs font-normal text-slate-400">
                          (opsional)
                        </span>
                      ) : null}
                    </p>
                    <p className="text-xs text-slate-500">
                      Butuh {formatQuantity(ingredient.requiredQty)} {ingredient.unit} ·
                      Stok {formatQuantity(available)} {ingredient.unit}
                    </p>
                  </div>
                  {enough ? (
                    <CheckCircle2
                      className="size-4 shrink-0 text-emerald-600"
                      aria-label="Stok cukup"
                    />
                  ) : (
                    <XCircle className="size-4 shrink-0 text-rose-500" aria-label="Stok kurang" />
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-label="Langkah memasak">
          <h3 className="mb-2 text-sm font-bold text-slate-900">Langkah memasak</h3>
          {detail.isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="h-5 animate-pulse rounded bg-slate-100" />
              ))}
            </div>
          ) : detail.isError ? (
            <p className="text-sm text-rose-600">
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
                <li key={index} className="flex gap-3 text-sm text-slate-600">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-700">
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
