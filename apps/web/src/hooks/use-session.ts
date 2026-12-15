import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api-client";

export function useSession() {
  return useQuery({
    queryKey: ["session"],
    queryFn: async () => {
      const res = await api.api.me.$get();
      if (res.status === 401 || res.status === 403) {
        return null;
      }
      if (!res.ok) {
        throw new Error("Gagal memuat sesi");
      }
      return res.json();
    },
    staleTime: 5 * 60_000,
    retry: false,
  });
}

export type SessionData = NonNullable<ReturnType<typeof useSession>["data"]>;
