/** Sign-in doubles as sign-up: the first Google sign-in creates the account. */
export const SIGN_IN_HREF = "/auth/signin";

export const SECTION_LINKS = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Features", href: "#features" },
  { label: "Wall of Love", href: "#wall-of-love" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
] as const;

export function startAction(loggedIn: boolean) {
  return loggedIn
    ? { href: "/dashboard", label: "Go to dashboard" }
    : { href: SIGN_IN_HREF, label: "Start collecting free" };
}
