import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { app } from "../index";
import {
  authenticated,
  cleanupTestUsers,
  signUpTestUser,
  type TestUser,
} from "../test-utils";

let user: TestUser;

beforeAll(async () => {
  user = await signUpTestUser("Revokasi Uji");
});

afterAll(async () => {
  if (user) {
    await cleanupTestUsers(user);
  }
});

describe("session revocation (security regression)", () => {
  test("cookie yang tersalin ditolak setelah logout", async () => {
    // The session works before sign-out.
    const before = await app.request("/api/me", authenticated(user));
    expect(before.status).toBe(200);

    const signOut = await app.request("/api/auth/sign-out", {
      method: "POST",
      headers: {
        ...authenticated(user).headers,
        "content-type": "application/json",
      },
      body: "{}",
    });
    expect(signOut.status).toBe(200);

    // Replaying the exact same cookie header after sign-out must fail. The
    // signed cookie-cache payload may still be valid for 300s, but the
    // sessions row is gone and requireAuth now reads it authoritatively.
    const meAfter = await app.request("/api/me", authenticated(user));
    expect(meAfter.status).toBe(401);

    const pantryAfter = await app.request("/api/pantry", authenticated(user));
    expect(pantryAfter.status).toBe(401);
  });
});
