import { afterEach, expect, test, vi } from "vitest";
import { getTestDatabaseUrl } from "./database-url";

afterEach(() => vi.unstubAllEnvs());

test("uses TEST_DATABASE_URL", () => {
  vi.stubEnv("TEST_DATABASE_URL", "postgresql://u:p@localhost/testiflow_test");
  expect(getTestDatabaseUrl()).toBe(
    "postgresql://u:p@localhost/testiflow_test",
  );
});

test("accepts a URL with query parameters", () => {
  const url = "postgresql://u:p@localhost/testiflow-test?sslmode=require";
  vi.stubEnv("TEST_DATABASE_URL", url);
  expect(getTestDatabaseUrl()).toBe(url);
});

test("never falls back to DATABASE_URL", () => {
  vi.stubEnv("TEST_DATABASE_URL", "");
  vi.stubEnv("DATABASE_URL", "postgresql://u:p@localhost/testiflow_test");
  expect(getTestDatabaseUrl).toThrow("Set TEST_DATABASE_URL");
});

test("refuses any other database without printing its password", () => {
  vi.stubEnv(
    "TEST_DATABASE_URL",
    "postgresql://u:hunter2@localhost/testimonials",
  );
  expect(getTestDatabaseUrl).toThrow(/^(?!.*hunter2).*"testimonials"/);
});
