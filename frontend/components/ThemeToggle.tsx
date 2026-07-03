"use client";

import { useState } from "react";
import { useHasMounted } from "@/lib/useHasMounted";

export const THEME_STORAGE_KEY = "snapsend:theme";

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
      <circle cx="12" cy="12" r="4" />
      <path
        strokeLinecap="round"
        d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
      />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
      <path d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 1020.354 15.354z" />
    </svg>
  );
}

/**
 * Toggles a `.dark` class on `<html>`, persisted to localStorage. A tiny
 * blocking inline script in the root layout applies the stored (or
 * system-default) theme before first paint, so there's no flash of the
 * wrong theme on load — this component only needs to handle the click.
 */
export function ThemeToggle() {
  const hasMounted = useHasMounted();
  const [manualTheme, setManualTheme] = useState<"light" | "dark" | null>(null);

  const isDark =
    manualTheme != null
      ? manualTheme === "dark"
      : hasMounted && document.documentElement.classList.contains("dark");

  function toggle() {
    const next: "light" | "dark" = isDark ? "light" : "dark";
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Storage unavailable (private browsing, quota, etc.) — the toggle still
      // works for this page load, it just won't persist across visits.
    }
    setManualTheme(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={hasMounted ? (isDark ? "Switch to light mode" : "Switch to dark mode") : "Toggle theme"}
      title={hasMounted ? (isDark ? "Switch to light mode" : "Switch to dark mode") : undefined}
      className="fixed right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-foreground/70 shadow-sm transition-colors hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
    >
      {!hasMounted ? null : isDark ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}
