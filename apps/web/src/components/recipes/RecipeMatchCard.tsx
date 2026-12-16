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

function stampClass(percent: number): string {
  if (percent === 100) {
    return "text-accent [--stamp-wash:var(--color-accent-soft)]";
  }
  if (percent >= 60) {
    return "text-stamp-low";
  }
  return "text-ink-2";
}

export const RecipeMatchCard = memo(function RecipeMatchCard({ recipe, onOpen }: RecipeMatchCardProps) {
  const missingIds = new Set(
    recipe.missingIngredients.map((ingredient) => ingredient.ingredientId),
  );
  const preview = recipe.ingredients.slice(0, 4);
  const ready = recipe.matchPercent === 100;

  return (
    <article className="tag lift flex flex-col gap-3 rounded-2xl p-4 pl-6">
      <header className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-base font-bold tracking-tight text-ink">{recipe.title}</h3>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-2">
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
            "figure shrink-0 rounded-md border border-rule bg-paper px-2 py-1 text-sm font-bold",
            stampClass(recipe.matchPercent),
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
                <XCircle className="size-4 shrink-0 text-stamp-exp" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="size-4 shrink-0 text-accent" aria-hidden="true" />
              )}
              <span
                className={cn(
                  "truncate",
                  missing ? "text-stamp-exp line-through" : "text-ink-2",
                )}
              >
                {ingredient.name}
              </span>
              <span className="figure ml-auto shrink-0 text-xs text-ink-3">
                {formatQuantity(ingredient.requiredQty)} {ingredient.unit}
              </span>
            </li>
          );
        })}
        {recipe.ingredients.length > preview.length ? (
          <li className="text-xs text-ink-3">
            +{recipe.ingredients.length - preview.length} bahan lain
          </li>
        ) : null}
      </ul>

      <button
        type="button"
        onClick={onOpen}
        className={cn(
          "lift press mt-auto w-full rounded-xl px-4 py-2.5 text-sm font-semibold",
          ready
            ? "border border-accent-hover bg-accent text-paper-raised"
            : "border border-rule-strong bg-card text-ink hover:border-ink-3",
        )}
      >
        {ready ? "Masak sekarang" : "Lihat resep"}
      </button>
    </article>
  );
});