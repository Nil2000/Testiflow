import Link from "next/link";

/** Opens in a new tab so a half-filled form is not lost. */
export default function LegalConsent({ action }: { action: string }) {
  const linkClass = "underline underline-offset-4 hover:text-foreground";

  return (
    <p className="text-center text-sm text-muted-foreground">
      By {action}, you agree to our{" "}
      <Link href="/terms" target="_blank" className={linkClass}>
        Terms of Service
      </Link>{" "}
      and{" "}
      <Link href="/privacy" target="_blank" className={linkClass}>
        Privacy Policy
      </Link>
      .
    </p>
  );
}
