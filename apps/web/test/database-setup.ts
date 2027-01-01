import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { getTestDatabaseUrl } from "./database-url";

/** Applies pending migrations to the test database before the database tests. */
export default function setup() {
  execFileSync("pnpm", ["exec", "prisma", "migrate", "deploy"], {
    cwd: resolve(import.meta.dirname, "../../../packages/db"),
    env: { ...process.env, DATABASE_URL: getTestDatabaseUrl() },
    stdio: "inherit",
  });
}
