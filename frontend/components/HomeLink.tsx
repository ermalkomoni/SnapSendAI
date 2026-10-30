"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { MouseEvent, ReactNode } from "react";

/** Fired when the logo is clicked while already on "/", so the create form can reset itself. */
export const HOME_RESET_EVENT = "snapsend:home-reset";

/**
 * The header logo. Linking to the page you're already on is a no-op in the
 * App Router: client state (e.g. the "link created" screen) survives and the
 * scroll position stays put. So on "/" we handle the click ourselves: reset
 * the form, drop any #hash and scroll back to the top.
 */
export function HomeLink({ children, className }: { children: ReactNode; className?: string }) {
  const pathname = usePathname();

  function handleClick(e: MouseEvent<HTMLAnchorElement>) {
    // Let modified clicks (new tab/window) behave like a normal link.
    if (pathname !== "/" || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    window.dispatchEvent(new Event(HOME_RESET_EVENT));
    if (window.location.hash) {
      window.history.replaceState(window.history.state, "", "/");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <Link href="/" aria-label="SnapSend home" onClick={handleClick} className={className}>
      {children}
    </Link>
  );
}
