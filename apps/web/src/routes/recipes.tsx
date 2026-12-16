import { useMemo, useState, type CSSProperties } from "react";
import { ChefHat } from "lucide-react";
import { Button } from "../components/ui/Button";
import { RecipeMatchCard } from "../components/recipes/RecipeMatchCard";
import { RecipeDetailModal } from "../components/recipes/RecipeDetailModal";
import { useRecipes } from "../hooks/use-recipes";

export function RecipesPage() {
  const { data: recipes = [], isPending, isError, refetch } = useRecipes();
  const [onlyReady, setOnlyReady] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(
    () => (onlyReady ? recipes.filter((recipe) => recipe.matchPercent === 100) : recipes),
    [recipes, onlyReady],
  );

  const selected = recipes.find((recipe) => recipe.id === selectedId) ?? null;

  return (
    <section aria-label="Ide Masakan">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-ink-2">
          <input
            type="checkbox"
            checked={onlyReady}
            onChange={(event) => setOnlyReady(event.target.checked)}
            className="size-4 accent-[var(--color-accent)]"
          />
          Hanya yang bahannya lengkap (100%)
        </label>
        <span className="figure text-xs text-ink-3">{filtered.length} resep</span>
      </div>

      {isPending ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-56 animate-pulse rounded-2xl bg-paper-raised" />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-rule bg-card p-6 text-center text-sm text-ink-2">
          Gagal memuat ide masakan.{" "}
          <button type="button" onClick={() => void refetch()} className="font-semibold underline">
            Coba lagi
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-rule-strong bg-card px-6 py-14 text-center">
          <ChefHat className="size-10 text-ink-3" aria-hidden="true" />
          <h2 className="mt-3 text-base font-bold text-ink">
            {onlyReady ? "Belum ada resep yang 100% siap" : "Belum ada resep"}
          </h2>
          <p className="mt-1 max-w-sm text-sm text-ink-2">
            {onlyReady
              ? "Lengkapi stok bahannya dulu, atau matikan filter untuk melihat semua resep."
              : "Resep akan muncul setelah data resep tersedia."}
          </p>
          {onlyReady ? (
            <Button variant="secondary" className="mt-4" onClick={() => setOnlyReady(false)}>
              Lihat Semua Resep
            </Button>
          ) : null}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((recipe, index) => (
            <div
              key={recipe.id}
              className="stagger-item"
              style={{ "--stagger-index": index } as CSSProperties }
            >
              <RecipeMatchCard
                recipe={recipe}
                onOpen={() => setSelectedId(recipe.id)}
              />
            </div>
          ))}
        </div>
      )}

      <RecipeDetailModal recipe={selected} onClose={() => setSelectedId(null)} />
    </section>
  );
}