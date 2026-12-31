import Link from "next/link";
import AppLogo from "@/components/app-logo";
import ThemeToggle from "@/components/theme-toggle";
import { LEGAL_CONTACT_EMAIL, LEGAL_UPDATED } from "@/lib/legal";

export default function LegalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const linkClass = "underline underline-offset-4 hover:text-foreground";

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-1.5 text-xl font-bold">
            <AppLogo width={36} height={36} alt="" />
            TestiFlow
          </Link>
          <ThemeToggle />
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-12 leading-relaxed sm:px-6 [&_a]:underline [&_a]:underline-offset-4 [&_h1]:text-3xl [&_h1]:font-bold [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-semibold [&_li]:mt-1.5 [&_p]:mt-4 [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-5">
        {children}
        <p className="text-sm text-muted-foreground">
          Last updated {LEGAL_UPDATED}. Questions:{" "}
          <a href={`mailto:${LEGAL_CONTACT_EMAIL}`}>{LEGAL_CONTACT_EMAIL}</a>
        </p>
      </main>
      <footer className="mx-auto flex max-w-3xl gap-6 px-4 pb-10 text-sm text-muted-foreground sm:px-6">
        <Link href="/privacy" className={linkClass}>
          Privacy Policy
        </Link>
        <Link href="/terms" className={linkClass}>
          Terms of Service
        </Link>
      </footer>
    </div>
  );
}
