import Link from "next/link";
import { HomeLink } from "@/components/HomeLink";
import { ThemeToggle } from "@/components/ThemeToggle";
import Image from "next/image";

/**
 * Shared shell rendered once in the root layout so every route (create,
 * success, view/burn, gone) feels like one continuous product instead of
 * unrelated pages.
 */
export function SiteHeader() {
  return (
    <header className="relative z-10 flex items-center justify-between px-6 py-4 sm:px-10">
      <HomeLink className="flex items-center">
        <Image src="/logo-lockup-light.png" alt="SnapSend" width="580" height="150" className="h-9 w-auto dark:hidden" />
        <Image src="/logo-lockup-dark.png" alt="SnapSend" width="580" height="150" className="hidden h-9 w-auto dark:block" />
      </HomeLink>

      <nav className="flex items-center gap-5 sm:gap-6">
        <Link
          href="/how-it-works"
          className="hidden text-sm text-text-2 transition-colors hover:text-text sm:inline"
        >
          How it works
        </Link>
        <ThemeToggle />
      </nav>
    </header>
  );
}
