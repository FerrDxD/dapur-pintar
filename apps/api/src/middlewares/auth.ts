import { createMiddleware } from "hono/factory";
import { HTTPException } from "hono/http-exception";
import { eq } from "drizzle-orm";
import { getAuth, type AuthSession } from "../lib/auth";
import { getDb } from "../db";
import { householdMembers } from "../db/schema";
import { getCachedHousehold, setCachedHousehold } from "../services/household-cache";

export type AuthVariables = {
  session: AuthSession | null;
  userId: string;
  householdId: string;
};

/** Resolves the Better-Auth session (if any) into the Hono context. */
export const sessionMiddleware = createMiddleware<{
  Variables: AuthVariables;
}>(async (c, next) => {
  const session = await getAuth().api.getSession({
    headers: c.req.raw.headers,
  });
  c.set("session", session);
  await next();
});

/** Rejects anonymous requests and injects `userId` + `householdId`. */
export const requireAuth = createMiddleware<{
  Variables: AuthVariables;
}>(async (c, next) => {
  const session = c.get("session");
  if (!session) {
    throw new HTTPException(401, { message: "Unauthorized" });
  }
  const userId = session.user.id;
  const cached = getCachedHousehold(userId);
  if (cached !== null) {
    c.set("userId", userId);
    c.set("householdId", cached);
    await next();
    return;
  }

  const [member] = await getDb()
    .select({ householdId: householdMembers.householdId })
    .from(householdMembers)
    .where(eq(householdMembers.userId, userId))
    .limit(1);
  if (!member) {
    throw new HTTPException(403, {
      message: "User belum tergabung dalam household",
    });
  }
  setCachedHousehold(userId, member.householdId);
  c.set("userId", userId);
  c.set("householdId", member.householdId);
  await next();
});
