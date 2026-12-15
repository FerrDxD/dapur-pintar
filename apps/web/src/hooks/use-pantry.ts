import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import type { PantryItem, PantryItemInput } from "@dapur-pintar/shared";
import { api } from "../lib/api-client";
import { toast } from "../lib/toast";

export const PANTRY_KEY = ["pantry"] as const;

export function invalidatePantry(queryClient: QueryClient): Promise<void> {
  return queryClient.invalidateQueries({ queryKey: PANTRY_KEY });
}

export function usePantry() {
  return useQuery({
    queryKey: PANTRY_KEY,
    queryFn: async () => {
      const res = await api.api.pantry.$get();
      if (!res.ok) {
        throw new Error("Gagal memuat stok dapur");
      }
      return res.json();
    },
  });
}

export function useAdjustPantry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, delta }: { id: string; delta: number }) => {
      const res = await api.api.pantry[":id"].adjust.$patch({
        param: { id },
        json: { delta },
      });
      if (!res.ok) {
        throw new Error("Gagal memperbarui stok");
      }
      return res.json();
    },
    onMutate: async ({ id, delta }) => {
      await queryClient.cancelQueries({ queryKey: PANTRY_KEY });
      const previous = queryClient.getQueryData<PantryItem[]>(PANTRY_KEY);
      queryClient.setQueryData<PantryItem[]>(PANTRY_KEY, (items) =>
        items?.map((item) =>
          item.id === id
            ? {
                ...item,
                quantity: Math.max(
                  0,
                  Number((item.quantity + delta).toFixed(2)),
                ),
              }
            : item,
        ),
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(PANTRY_KEY, context.previous);
      }
      toast("Gagal memperbarui stok");
    },
    onSettled: () => invalidatePantry(queryClient),
  });
}

export function useCreatePantry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: PantryItemInput) => {
      const res = await api.api.pantry.$post({ json: input });
      if (!res.ok) {
        throw new Error("Gagal menambah bahan");
      }
      return res.json();
    },
    onSuccess: () => {
      toast("Bahan berhasil ditambahkan");
      void invalidatePantry(queryClient);
    },
  });
}

export function useUpdatePantry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      input,
    }: {
      id: string;
      input: Partial<PantryItemInput>;
    }) => {
      const res = await api.api.pantry[":id"].$patch({
        param: { id },
        json: input,
      });
      if (!res.ok) {
        throw new Error("Gagal menyimpan perubahan");
      }
      return res.json();
    },
    onSuccess: () => {
      toast("Perubahan tersimpan");
      void invalidatePantry(queryClient);
    },
  });
}

export function useDeletePantry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.api.pantry[":id"].$delete({ param: { id } });
      if (!res.ok) {
        throw new Error("Gagal menghapus bahan");
      }
      return res.json();
    },
    onSuccess: () => {
      void invalidatePantry(queryClient);
    },
  });
}
