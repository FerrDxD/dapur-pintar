import { expect } from "bun:test";
import { inArray } from "drizzle-orm";
import { app } from "./index";
import { getDb } from "./db";
import { households, users } from "./db/schema";

export type TestUser = {
  userId: string;
  householdId: string;
  cookie: string;
  email: string;
};

/** Registers a real user (with auto household) through the auth API. */
export async function signUpTestUser(name: string): Promise<TestUser> {
  const email = `it-${crypto.randomUUID()}@example.com`;
  const res = await app.request("/api/auth/sign-up/email", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password: "secret12345", name }),
  });
  expect(res.status).toBe(200);

  const body = (await res.json()) as { user: { id: string } };
  const setCookie = res.headers.get("set-cookie");
  expect(setCookie).toBeTruthy();
  const cookie = setCookie?.split(";")[0] ?? "";

  const meRes = await app.request("/api/me", { headers: { cookie } });
  expect(meRes.status).toBe(200);
  const me = (await meRes.json()) as { householdId: string };

  return {
    userId: body.user.id,
    householdId: me.householdId,
    cookie,
    email,
  };
}

export function authenticated(testUser: TestUser): { headers: Record<string, string> } {
  return { headers: { cookie: testUser.cookie } };
}

/** Removes households (cascades domain data) and users (cascades sessions). */
export async function cleanupTestUsers(...testUsers: TestUser[]): Promise<void> {
  if (testUsers.length === 0) {
    return;
  }
  const db = getDb();
  await db
    .delete(households)
    .where(inArray(households.id, testUsers.map((user) => user.householdId)));
  await db
    .delete(users)
    .where(inArray(users.id, testUsers.map((user) => user.userId)));
}
