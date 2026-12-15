import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";
import { registerSW } from "virtual:pwa-register";
import { router } from "./router";
import { startRum } from "./lib/rum";
import "./styles.css";

registerSW({ immediate: true });
startRum();

const queryClient = new QueryClient({
  defaultOptions: {
    // Cache for 60s: switching tabs re-renders instantly from cache while a
    // background refetch keeps the data fresh.
    queries: { retry: 1, staleTime: 60_000, refetchOnWindowFocus: true },
  },
});

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element #root tidak ditemukan");
}

createRoot(rootElement).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
