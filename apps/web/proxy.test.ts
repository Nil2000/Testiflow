import { NextRequest } from "next/server";
import { expect, test, vi } from "vitest";

// The real auth() adds the session to the request, then calls the handler.
vi.mock("./lib/auth", () => ({ auth: (handler: unknown) => handler }));

const { default: proxy } = await import("./proxy");

async function visit(path: string, signedIn: boolean) {
  const request = Object.assign(
    new NextRequest(new URL(path, "http://localhost:3000")),
    { auth: signedIn ? { user: { id: "user" } } : null },
  );
  const handler = proxy as unknown as (req: NextRequest) => Response;
  const response = handler(request);
  const location = response.headers.get("location");
  return {
    status: response.status,
    redirect: location && new URL(location).pathname,
  };
}

test("sends signed-out visitors to sign in on private pages", async () => {
  expect((await visit("/dashboard", false)).redirect).toBe("/auth/signin");
  expect((await visit("/space/abc", false)).redirect).toBe("/auth/signin");
});

test("returns 401 on private API routes without a session", async () => {
  expect((await visit("/api/spaces", false)).status).toBe(401);
  expect((await visit("/api/authors", false)).status).toBe(401);
});

test("lets signed-out visitors open public pages and API routes", async () => {
  for (const path of ["/acme", "/dashboard-tips", "/api/update_feedback"]) {
    expect(await visit(path, false)).toEqual({ status: 200, redirect: null });
  }
});

test("lets signed-in users into private pages and away from sign-in", async () => {
  expect((await visit("/dashboard", true)).status).toBe(200);
  expect((await visit("/auth/signin", true)).redirect).toBe("/dashboard");
});
