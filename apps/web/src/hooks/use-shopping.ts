import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Paginated,
  ShoppingItem,
  ShoppingItemInput,
} from "@dapur-pintar/shared";
import { api } from "../lib/api-client";
import { toast } from "../lib/toast";

export const SHOPPING_KEY = ["shopping"] as const;
export const SHOPPING_LIST_KEY = [...SHOPPING_KEY, "list"] as const;

export function useShopping() {
  return useQuery({
    queryKey: SHOPPING_LIST_KEY,
    queryFn: async () => {
      const res = await api.api.shopping.$get({
        query: { limit: "100", offset: "0" },
      });
      if (!res.ok) {
        throw new Error("Gagal memuat daftar belanja");
      }
      const page: Paginated<ShoppingItem> = await res.json();
      return page.items;
    },
  });
}

export function useCreateShopping() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: ShoppingItemInput) => {
      const res = await api.api.shopping.$post({ json: input });
      if (!res.ok) {
        throw new Error("Gagal menambah item belanja");
      }
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: SHOPPING_KEY }),
  });
}

export function useToggleShopping() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      isChecked,
    }: {
      id: string;
      isChecked: boolean;
    }) => {
      const res = await api.api.shopping[":id"].$patch({
        param: { id },
        json: { isChecked },
      });
      if (!res.ok) {
        throw new Error("Gagal memperbarui item belanja");
      }
      return res.json();
    },
    onMutate: async ({ id, isChecked }) => {
      await queryClient.cancelQueries({ queryKey: SHOPPING_KEY });
      const previous = queryClient.getQueryData<ShoppingItem[]>(SHOPPING_LIST_KEY);
      queryClient.setQueryData<ShoppingItem[]>(SHOPPING_LIST_KEY, (items) =>
        items?.map((item) => (item.id === id ? { ...item, isChecked } : item)),
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(SHOPPING_LIST_KEY, context.previous);
      }
      toast("Gagal memperbarui item belanja");
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: SHOPPING_KEY }),
  });
}

export function useDeleteShopping() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.api.shopping[":id"].$delete({ param: { id } });
      if (!res.ok) {
        throw new Error("Gagal menghapus item belanja");
      }
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: SHOPPING_KEY }),
  });
}

export function useSyncLowStock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await api.api.shopping["sync-low-stock"].$post();
      if (!res.ok) {
        throw new Error("Gagal menarik stok menipis");
      }
      return res.json();
    },
    onSuccess: (body) => {
      toast(
        body.added > 0
          ? `${body.added} bahan menipis masuk ke daftar belanja`
          : "Tidak ada bahan menipis baru",
      );
      void queryClient.invalidateQueries({ queryKey: SHOPPING_KEY });
    },
    onError: () => toast("Gagal menarik stok menipis"),
  });
}

export function useClearCompleted() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await api.api.shopping.completed.$delete();
      if (!res.ok) {
        throw new Error("Gagal menghapus item selesai");
      }
      return res.json();
    },
    onSuccess: (body) => {
      toast(
        body.deleted > 0
          ? `${body.deleted} item selesai dibersihkan`
          : "Tidak ada item selesai",
      );
      void queryClient.invalidateQueries({ queryKey: SHOPPING_KEY });
    },
  });
}

