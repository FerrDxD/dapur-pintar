import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";

/**
 * Loads the monorepo-root env files regardless of the process cwd.
 * `.env.local` wins over `.env`; already-set OS env vars always win.
 */

function findMonorepoRoot(start: string): string | null {
  let dir = start;
  while (true) {
    if (
      existsSync(resolve(dir, "tsconfig.base.json")) &&
      existsSync(resolve(dir, "package.json"))
    ) {
      return dir;
    }
    const parent = dirname(dir);
    if (parent === dir) {
      return null;
    }
    dir = parent;
  }
}

const root = findMonorepoRoot(process.cwd());

if (root) {
  for (const file of [".env.local", ".env"]) {
    const path = resolve(root, file);
    if (existsSync(path)) {
      process.loadEnvFile(path);
    }
  }
}
