import { Hono } from "hono";
import { cors } from "hono/cors";
import { compress } from "hono/compress";
import { errorHandler } from "./middlewares/error";
import { timingMiddleware } from "./middlewares/timing";
import { getAuth } from "./lib/auth";
import { authRoutes } from "./routes/auth.route";
import { pantryRoutes } from "./routes/pantry.route";
import { recipeRoutes } from "./routes/recipe.route";
import { metricsRoutes } from "./routes/metrics.route";
import { shoppingRoutes } from "./routes/shopping.route";

// Chained so `typeof app` carries every route into AppType (Hono RPC).
export const app = new Hono()
  .use(
    "*",
    cors({
      origin: process.env.WEB_ORIGIN ?? "http://localhost:5173",
      credentials: true,
    }),
  )
  // Gzip/Brotli for JSON payloads (Neon lists carry decimal-heavy rows).
  .use("*", compress())
  .use("*", timingMiddleware)
  .get("/health", (c) =>
    c.json({
      status: "ok",
      service: "dapur-pintar-api",
      timestamp: new Date().toISOString(),
    }),
  )
  .on(["POST", "GET"], "/api/auth/*", (c) => getAuth().handler(c.req.raw))
  .route("/api", authRoutes)
  .route("/api/pantry", pantryRoutes)
  .route("/api/recipes", recipeRoutes)
  .route("/api", metricsRoutes)
  .route("/api/shopping", shoppingRoutes);

app.onError(errorHandler);

export type AppType = typeof app;

export default {
  port: Number(process.env.PORT ?? 3000),
  // Default is 10s, which a cold Neon compute can exceed; 30s keeps the
  // first request alive instead of returning 502 through the Vite proxy.
  idleTimeout: 30,
  fetch: app.fetch,
};
