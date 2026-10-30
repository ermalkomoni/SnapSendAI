"use client";

import { useState } from "react";
import { useHasMounted } from "@/lib/useHasMounted";
import { MoonIcon, SunIcon } from "@/components/icons";

export const THEME_STORAGE_KEY = "snapsend:theme";

/**
 * Toggles a `.dark` class on `<html>`, persisted to localStorage. A tiny
 * blocking inline script in the root layout applies the stored theme
 * (light unless the visitor picked dark) before first paint, so there's no flash of the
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
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-text-2 transition-colors hover:text-text focus:outline-none focus-visible:ring-2 focus-visible:ring-violet"
    >
      {!hasMounted ? null : isDark ? (
        <SunIcon className="h-[18px] w-[18px]" />
      ) : (
        <MoonIcon className="h-[18px] w-[18px]" />
      )}
    </button>
  );
}
