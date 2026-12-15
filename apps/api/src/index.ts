import { Hono } from "hono";
import { cors } from "hono/cors";
import { errorHandler } from "./middlewares/error";
import { getAuth } from "./lib/auth";
import { authRoutes } from "./routes/auth.route";
import { pantryRoutes } from "./routes/pantry.route";
import { recipeRoutes } from "./routes/recipe.route";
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
  .route("/api/shopping", shoppingRoutes);

app.onError(errorHandler);

export type AppType = typeof app;

export default {
  port: Number(process.env.PORT ?? 3000),
  fetch: app.fetch,
};
