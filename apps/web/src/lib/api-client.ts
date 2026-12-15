import { hc } from "hono/client";
import type { AppType } from "@dapur-pintar/api";

/**
 * Type-safe Hono RPC client. In development Vite proxies `/api` to the API
 * server; in production set `VITE_API_URL` to the deployed API origin.
 */
export const api = hc<AppType>(import.meta.env.VITE_API_URL ?? "");
