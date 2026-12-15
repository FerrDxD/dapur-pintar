import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { getDb } from "../db";
import * as schema from "../db/schema";
import { householdMembers, households } from "../db/schema";

function generateInviteCode(): string {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();
}

function createAuth() {
  return betterAuth({
    baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
    trustedOrigins: [process.env.WEB_ORIGIN ?? "http://localhost:5173"],
    database: drizzleAdapter(getDb(), {
      provider: "pg",
      schema,
      usePlural: true,
    }),
    emailAndPassword: {
      enabled: true,
    },
    // Signed cookie cache: every request would otherwise pay a session table
    // lookup. With this, getSession is validated from the cookie itself.
    session: {
      cookieCache: {
        enabled: true,
        maxAge: 5 * 60,
      },
    },
    advanced: {
      database: {
        generateId: (options) => {
          // Let PostgreSQL generate UUIDs for users; other tables take UUID strings.
          if (options.model === "user" || options.model === "users") {
            return false;
          }
          return crypto.randomUUID();
        },
      },
    },
    databaseHooks: {
      user: {
        create: {
          // Every user gets their own household on sign-up.
          after: async (user) => {
            const db = getDb();
            const [household] = await db
              .insert(households)
              .values({
                name: `Dapur ${user.name}`,
                inviteCode: generateInviteCode(),
              })
              .returning({ id: households.id });
            if (!household) {
              throw new Error("Gagal membuat household untuk user baru");
            }
            await db.insert(householdMembers).values({
              householdId: household.id,
              userId: user.id,
              role: "OWNER",
            });
          },
        },
      },
    },
  });
}

let auth: ReturnType<typeof createAuth> | null = null;

export function getAuth(): ReturnType<typeof createAuth> {
  auth ??= createAuth();
  return auth;
}

export type Auth = ReturnType<typeof getAuth>;
export type AuthSession = Auth["$Infer"]["Session"];
