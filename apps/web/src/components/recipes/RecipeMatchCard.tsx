import { memo } from "react";
import { CheckCircle2, Clock, Flame, XCircle } from "lucide-react";
import {
  RECIPE_DIFFICULTY_LABELS,
  type RecipeMatch,
} from "@dapur-pintar/shared";
import { cn, formatQuantity } from "../../lib/utils";

type RecipeMatchCardProps = {
  recipe: RecipeMatch;
  onOpen: () => void;
};

function badgeClass(percent: number): string {
  if (percent === 100) {
    return "bg-emerald-100 text-emerald-800";
  }
  if (percent >= 60) {
    return "bg-amber-100 text-amber-800";
  }
  return "bg-slate-100 text-slate-600";
}

export const RecipeMatchCard = memo(function RecipeMatchCard({ recipe, onOpen }: RecipeMatchCardProps) {
  const missingIds = new Set(
    recipe.missingIngredients.map((ingredient) => ingredient.ingredientId),
  );
  const preview = recipe.ingredients.slice(0, 4);

  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4">
      <header className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-base font-bold text-slate-900">{recipe.title}</h3>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <Clock className="size-3.5" aria-hidden="true" />
              {recipe.prepTimeMins} menit
            </span>
            <span className="flex items-center gap-1">
              <Flame className="size-3.5" aria-hidden="true" />
              {RECIPE_DIFFICULTY_LABELS[recipe.difficulty]}
            </span>
          </p>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-lg px-2 py-1 text-xs font-bold tabular-nums",
            badgeClass(recipe.matchPercent),
          )}
          aria-label={`Kecocokan ${recipe.matchPercent} persen`}
        >
          {recipe.matchPercent}%
        </span>
      </header>

      <ul className="space-y-1.5">
        {preview.map((ingredient) => {
          const missing = missingIds.has(ingredient.ingredientId);
          return (
            <li key={ingredient.id} className="flex items-center gap-2 text-sm">
              {missing ? (
                <XCircle className="size-4 shrink-0 text-rose-500" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="size-4 shrink-0 text-emerald-600" aria-hidden="true" />
              )}
              <span
                className={cn(
                  "truncate",
                  missing ? "text-rose-600 line-through" : "text-slate-600",
                )}
              >
                {ingredient.name}
              </span>
              <span className="ml-auto shrink-0 text-xs text-slate-400">
                {formatQuantity(ingredient.requiredQty)} {ingredient.unit}
              </span>
            </li>
          );
        })}
        {recipe.ingredients.length > preview.length ? (
          <li className="text-xs text-slate-400">
            +{recipe.ingredients.length - preview.length} bahan lain
          </li>
        ) : null}
      </ul>

      <button
        type="button"
        onClick={onOpen}
        className={cn(
          "mt-auto w-full rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors",
          recipe.matchPercent === 100
            ? "bg-emerald-700 text-white hover:bg-emerald-800"
            : "border border-slate-200 text-slate-700 hover:bg-slate-50",
        )}
      >
        Lihat Resep & Masak
      </button>
    </article>
  );
});
