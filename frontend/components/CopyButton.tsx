"use client";

import { useState } from "react";

interface CopyButtonProps {
  value: string;
  label?: string;
  className?: string;
  /** Renders a compact, icon-only button (e.g. to overlay a text block) instead of a labeled one. */
  iconOnly?: boolean;
}

type CopyState = "idle" | "copied" | "failed";

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="h-4 w-4">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}

function ClipboardIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
      <rect x="8" y="4" width="8" height="4" rx="1" />
      <path d="M8 6H6a1 1 0 00-1 1v12a1 1 0 001 1h12a1 1 0 001-1V7a1 1 0 00-1-1h-2" />
    </svg>
  );
}

export function CopyButton({ value, label = "Copy", className = "", iconOnly = false }: CopyButtonProps) {
  const [state, setState] = useState<CopyState>("idle");

  async function handleClick() {
    try {
      await navigator.clipboard.writeText(value);
      setState("copied");
    } catch {
      // Clipboard permission denied/unavailable, or the page lost focus — the user can
      // still select and copy the text manually, so just surface that clearly.
      setState("failed");
    } finally {
      setTimeout(() => setState("idle"), 2000);
    }
  }

  const labelByState: Record<CopyState, string> = {
    idle: label,
    copied: "Copied!",
    failed: "Couldn't copy",
  };

  const colorClassByState: Record<CopyState, string> = {
    idle: "border-border text-text-2 hover:bg-border-soft hover:text-text",
    copied: "border-green/40 text-green",
    failed: "border-ember-2/40 text-ember-2",
  };

  if (iconOnly) {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={labelByState[state]}
        title={labelByState[state]}
        className={`flex h-8 w-8 items-center justify-center rounded-btn border bg-surface transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${colorClassByState[state]} ${className}`}
      >
        {state === "copied" ? <CheckIcon /> : <ClipboardIcon />}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`flex items-center justify-center gap-1.5 rounded-btn border bg-inset px-3 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${colorClassByState[state]} ${className}`}
    >
      {state === "copied" && <CheckIcon />}
      {labelByState[state]}
    </button>
  );
}
