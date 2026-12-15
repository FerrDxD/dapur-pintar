import { Hono } from "hono";
import { requireAuth, sessionMiddleware, type AuthVariables } from "../middlewares/auth";

export const authRoutes = new Hono<{ Variables: AuthVariables }>()
  .use("*", sessionMiddleware)
  .get("/me", requireAuth, (c) =>
    c.json({
      userId: c.get("userId"),
      householdId: c.get("householdId"),
      user: c.get("session")?.user ?? null,
    }),
  );
