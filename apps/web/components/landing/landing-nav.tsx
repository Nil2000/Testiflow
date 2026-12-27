"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu } from "lucide-react";
import type { Session } from "next-auth";
import AppLogo from "@/components/app-logo";
import AvatarDropDownMenu from "@/components/avatar-dropdown-menu";
import ThemeToggle from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { landingFont } from "./font";
import { SECTION_LINKS, SIGN_IN_HREF, startAction } from "./links";

export function Wordmark() {
  return (
    <span className="flex items-center gap-1.5">
      <AppLogo width={36} height={36} alt="" className="-ml-1.5" />
      <span className="font-landing text-xl font-bold tracking-[-0.02em]">
        TestiFlow
      </span>
    </span>
  );
}

export default function LandingNav({ session }: { session: Session | null }) {
  const [open, setOpen] = useState(false);
  const user = session?.user;
  const start = startAction(!!user);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 max-w-[82rem] items-center justify-between gap-4 px-4 sm:px-6"
      >
        <Link
          href="/"
          aria-label="TestiFlow home"
          className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Wordmark />
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {SECTION_LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="rounded-md px-3 py-2 text-[15px] font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1 sm:gap-2">
          {/* The narrowest phones have no room here; the menu has it instead. */}
          <ThemeToggle className="hidden h-10 w-10 min-[380px]:inline-flex" />
          {user ? (
            <>
              <Button asChild className="hidden h-10 px-4 sm:inline-flex">
                <Link href={start.href}>{start.label}</Link>
              </Button>
              <AvatarDropDownMenu
                name={user.name || "User"}
                email={user.email || ""}
                imageUrl={user.image || ""}
              />
            </>
          ) : (
            <>
              <Button
                asChild
                variant="ghost"
                className="hidden h-10 px-4 text-[15px] sm:inline-flex"
              >
                <Link href={SIGN_IN_HREF}>Log in</Link>
              </Button>
              <Button asChild className="h-10 px-3.5 sm:px-4 sm:text-[15px]">
                <Link href={start.href}>
                  {/* The full label does not fit beside the logo on the narrowest phones. */}
                  <span className="min-[400px]:hidden">Start free</span>
                  <span className="hidden min-[400px]:inline">
                    {start.label}
                  </span>
                </Link>
              </Button>
            </>
          )}

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-11 w-11 lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="top"
              className={cn(
                landingFont.variable,
                "landing-theme ease-smooth data-[state=closed]:duration-200 data-[state=open]:duration-[400ms] motion-reduce:![--tw-enter-translate-y:0] motion-reduce:![--tw-exit-translate-y:0] rounded-b-2xl px-4 text-foreground pb-6 pt-4 font-geist sm:px-6 [&>button]:right-3 [&>button]:top-2.5 [&>button]:flex [&>button]:h-11 [&>button]:w-11 [&>button]:items-center [&>button]:justify-center data-[state=open]:[&>button]:bg-transparent",
              )}
              onCloseAutoFocus={(event) => {
                // Returning focus to the menu button would undo the jump to a section.
                if (window.location.hash) event.preventDefault();
              }}
            >
              <SheetTitle className="flex h-8 items-center">
                <Wordmark />
              </SheetTitle>
              <SheetDescription className="sr-only">
                Jump to a section or log in.
              </SheetDescription>
              <ul className="mt-5 divide-y divide-border">
                {SECTION_LINKS.map((link) => (
                  <li key={link.href}>
                    <SheetClose asChild>
                      <a
                        href={link.href}
                        className="flex min-h-14 items-center rounded-md font-landing text-xl font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {link.label}
                      </a>
                    </SheetClose>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex items-center justify-between min-[380px]:hidden">
                <span className="font-medium">Color theme</span>
                <ThemeToggle className="h-11 w-11" />
              </div>
              <div className="mt-6 grid gap-2.5">
                <Button asChild className="h-12 text-base">
                  <Link href={start.href}>{start.label}</Link>
                </Button>
                {!user && (
                  <Button asChild variant="outline" className="h-12 text-base">
                    <Link href={SIGN_IN_HREF}>Log in</Link>
                  </Button>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
