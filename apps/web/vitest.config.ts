import { defineConfig } from "vitest/config";

const exclude = ["**/node_modules/**", "**/.next/**"];

// The root .env may hold real credentials. Tests must not reach a real queue.
const env = { REDIS_URL: "", REDIS_QUEUE: "" };

export default defineConfig({
  resolve: { alias: { "@": import.meta.dirname } },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          include: ["**/*.test.ts"],
          exclude: [...exclude, "**/*.db.test.ts"],
          // Unreachable on purpose: tests that query belong in *.db.test.ts.
          env: { ...env, DATABASE_URL: "postgresql://unit-tests.invalid/none" },
        },
      },
      {
        extends: true,
        test: {
          name: "db",
          include: ["**/*.db.test.ts"],
          exclude,
          globalSetup: "./test/database-setup.ts",
          // Files share one database, so they cannot run at the same time.
          fileParallelism: false,
          testTimeout: 20_000,
          hookTimeout: 20_000,
          // database-setup.ts has already refused anything but a test database.
          env: {
            ...env,
            DATABASE_URL: process.env.TEST_DATABASE_URL || "",
          },
        },
      },
    ],
  },
});
