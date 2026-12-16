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

/**
 * Resolves the Better-Auth session (if any) into the Hono context.
 *
 * Authoritative read: `session.cookieCache` would otherwise let a signed
 * cookie-cache payload satisfy `getSession` without consulting the sessions
 * table, so a session revoked by sign-out stays usable for its 300s cache
 * window. Forcing `disableCookieCache` makes revocation take effect on the
 * request path; `disableRefresh` stops a cached cookie from being re-signed.
 */
export const sessionMiddleware = createMiddleware<{
  Variables: AuthVariables;
}>(async (c, next) => {
  const session = await getAuth().api.getSession({
    headers: c.req.raw.headers,
    query: { disableCookieCache: true, disableRefresh: true },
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
