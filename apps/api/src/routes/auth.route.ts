import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { requireAuth, sessionMiddleware, type AuthVariables } from "../middlewares/auth";

export const authRoutes = new Hono<{ Variables: AuthVariables }>()
  .use("*", sessionMiddleware)
  .get("/me", requireAuth, (c) => {
    const session = c.get("session");
    if (!session) {
      throw new HTTPException(401, { message: "Unauthorized" });
    }
    return c.json({
      userId: c.get("userId"),
      householdId: c.get("householdId"),
      user: session.user,
    });
  });
