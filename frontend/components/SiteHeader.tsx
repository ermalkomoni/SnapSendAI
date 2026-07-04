import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BoltIcon } from "@/components/icons";

/**
 * Shared shell rendered once in the root layout so every route (create,
 * success, view/burn, gone) feels like one continuous product instead of
 * unrelated pages.
 */
export function SiteHeader() {
  return (
    <header className="relative z-10 flex items-center justify-between px-6 py-5 sm:px-10">
      <Link href="/" className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-icon bg-gradient-to-br from-violet to-cyan shadow-btn">
          <BoltIcon className="h-4 w-4 text-white" />
        </span>
        <span className="font-display text-lg font-semibold tracking-tight text-text">SnapSend</span>
      </Link>

      <nav className="flex items-center gap-5 sm:gap-6">
        {/* Placeholder nav — intentionally inert until a real destination (repo URL / docs) is decided. */}
        <span className="hidden select-none text-sm text-text-2 sm:inline">How it works</span>
        <span className="hidden select-none text-sm text-text-2 sm:inline">GitHub</span>
        <ThemeToggle />
      </nav>
    </header>
  );
}
