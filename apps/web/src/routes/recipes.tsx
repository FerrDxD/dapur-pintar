import { useMemo, useState } from "react";
import { ChefHat } from "lucide-react";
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
      <div className="mb-4 flex items-center justify-between gap-3">
        <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-600">
          <input
            type="checkbox"
            checked={onlyReady}
            onChange={(event) => setOnlyReady(event.target.checked)}
            className="size-4 accent-emerald-600"
          />
          Hanya yang bahannya lengkap (100%)
        </label>
        <span className="text-xs text-slate-400">{filtered.length} resep</span>
      </div>

      {isPending ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-56 animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
          Gagal memuat ide masakan.{" "}
          <button type="button" onClick={() => void refetch()} className="font-semibold underline">
            Coba lagi
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <ChefHat className="size-10 text-slate-300" aria-hidden="true" />
          <h2 className="mt-3 text-base font-bold text-slate-900">
            {onlyReady ? "Belum ada resep yang 100% siap" : "Belum ada resep"}
          </h2>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            {onlyReady
              ? "Lengkapi stok bahannya dulu, atau matikan filter untuk melihat semua resep."
              : "Resep akan muncul setelah data resep tersedia."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((recipe) => (
            <RecipeMatchCard
              key={recipe.id}
              recipe={recipe}
              onOpen={() => setSelectedId(recipe.id)}
            />
          ))}
        </div>
      )}

      <RecipeDetailModal recipe={selected} onClose={() => setSelectedId(null)} />
    </section>
  );
}
