/** Database used by *.db.test.ts files. Those tests may delete rows. */
export function getTestDatabaseUrl(): string {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) {
    throw new Error("Set TEST_DATABASE_URL to run the database tests");
  }

  const name = new URL(url).pathname.slice(1);
  if (name !== "testiflow_test" && name !== "testiflow-test") {
    throw new Error(
      `Refusing to run database tests against "${name}". The database must be named testiflow_test or testiflow-test.`,
    );
  }

  return url;
}
