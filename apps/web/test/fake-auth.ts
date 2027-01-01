/**
 * Stands in for "@/lib/auth", so tests choose who is signed in:
 * vi.mock("@/lib/auth", () => import("@/test/fake-auth"));
 */
let currentUserId: string | null = null;

export function signInAs(userId: string | null) {
  currentUserId = userId;
}

export async function auth() {
  return currentUserId ? { user: { id: currentUserId } } : null;
}
