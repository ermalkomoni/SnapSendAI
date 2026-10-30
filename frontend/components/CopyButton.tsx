"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon } from "@/components/icons";

interface CopyButtonProps {
  value: string;
  label?: string;
  className?: string;
  /** Renders a compact, icon-only button (e.g. to overlay a text block) instead of a labeled one. */
  iconOnly?: boolean;
}

type CopyState = "idle" | "copied" | "failed";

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
        {state === "copied" ? <CheckIcon /> : <CopyIcon />}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`flex items-center justify-center gap-1.5 rounded-btn border bg-inset px-3 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${colorClassByState[state]} ${className}`}
    >
      {state === "copied" ? <CheckIcon /> : <CopyIcon />}
      {labelByState[state]}
    </button>
  );
}
