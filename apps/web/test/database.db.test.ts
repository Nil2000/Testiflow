import { expect, test } from "vitest";
import { db } from "@repo/db";

test("connects to the migrated test database", async () => {
  const [row] = await db.$queryRaw<{ name: string }[]>`
    SELECT current_database() AS name`;
  expect(row.name).toMatch(/^testiflow[-_]test$/);

  await expect(db.space.count()).resolves.toBeGreaterThanOrEqual(0);
});
