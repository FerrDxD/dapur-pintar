import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CookShortageSchema } from "@dapur-pintar/shared";
import { api } from "../lib/api-client";
import { toast } from "../lib/toast";
import { invalidatePantry } from "./use-pantry";

export const RECIPES_KEY = ["recipes"] as const;

export function useRecipes() {
  return useQuery({
    queryKey: RECIPES_KEY,
    queryFn: async () => {
      const res = await api.api.recipes.recommendations.$get();
      if (!res.ok) {
        throw new Error("Gagal memuat ide masakan");
      }
      return res.json();
    },
  });
}

export type CookOutcome =
  | { kind: "cooked"; recipeTitle: string }
  | { kind: "shortage"; missing: string[] };

export function useCookRecipe() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      allowPartial,
    }: {
      id: string;
      allowPartial: boolean;
    }): Promise<CookOutcome> => {
      const res = await api.api.recipes[":id"].cook.$post({
        param: { id },
        json: { allowPartial },
      });
      if (res.status === 409) {
        const body = CookShortageSchema.parse(await res.json());
        return { kind: "shortage", missing: body.missing.map((item) => item.name) };
      }
      if (!res.ok) {
        throw new Error("Gagal memasak");
      }
      const body = await res.json();
      return { kind: "cooked", recipeTitle: body.recipeTitle };
    },
    onSuccess: (outcome) => {
      if (outcome.kind === "cooked") {
        toast(`Selamat memasak ${outcome.recipeTitle}! Stok bahan telah diperbarui.`);
        void queryClient.invalidateQueries({ queryKey: RECIPES_KEY });
        void invalidatePantry(queryClient);
        void queryClient.invalidateQueries({ queryKey: ["shopping"] });
      } else {
        toast(`Bahan masih kurang: ${outcome.missing.join(", ")}`);
      }
    },
    onError: () => toast("Gagal memasak"),
  });
}

export function useAddMissingToShopping() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (recipeId: string) => {
      const res = await api.api.shopping["from-recipe"][":recipeId"].$post({
        param: { recipeId },
      });
      if (!res.ok) {
        throw new Error("Gagal menambah ke daftar belanja");
      }
      return res.json();
    },
    onSuccess: (body) => {
      toast(
        body.added > 0
          ? `${body.added} bahan kurang masuk ke daftar belanja`
          : "Semua bahan kurang sudah ada di daftar belanja",
      );
      void queryClient.invalidateQueries({ queryKey: ["shopping"] });
    },
    onError: () => toast("Gagal menambah ke daftar belanja"),
  });
}
