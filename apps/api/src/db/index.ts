import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import "../env";
import * as schema from "./schema";

type Db = ReturnType<typeof drizzle<typeof schema>>;

let client: ReturnType<typeof postgres> | null = null;
let db: Db | null = null;

/**
 * Lazily creates the PostgreSQL connection so the API can boot (e.g. `/health`)
 * without a database configured.
 */
export function getDb(): Db {
  if (db) {
    return db;
  }
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
  }
  client = postgres(connectionString);
  db = drizzle(client, { schema });
  return db;
}

export async function closeDb(): Promise<void> {
  await client?.end();
  client = null;
  db = null;
}
