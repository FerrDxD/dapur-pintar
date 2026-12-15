import { Hono } from "hono";
import { cors } from "hono/cors";
import { errorHandler } from "./middlewares/error";
import { getAuth } from "./lib/auth";
import { authRoutes } from "./routes/auth.route";

const app = new Hono();

app.use(
  "*",
  cors({
    origin: process.env.WEB_ORIGIN ?? "http://localhost:5173",
    credentials: true,
  }),
);

app.onError(errorHandler);

app.get("/health", (c) =>
  c.json({
    status: "ok",
    service: "dapur-pintar-api",
    timestamp: new Date().toISOString(),
  }),
);

app.on(["POST", "GET"], "/api/auth/*", (c) => getAuth().handler(c.req.raw));
app.route("/api", authRoutes);

export type AppType = typeof app;

export default {
  port: Number(process.env.PORT ?? 3000),
  fetch: app.fetch,
};
