"use client";

import { useState } from "react";

interface CopyButtonProps {
  value: string;
  label?: string;
  className?: string;
}

type CopyState = "idle" | "copied" | "failed";

export function CopyButton({ value, label = "Copy", className = "" }: CopyButtonProps) {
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

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`rounded-md border px-3 py-1.5 text-sm font-medium transition-colors ${
        state === "failed"
          ? "border-red-500/40 text-red-500"
          : "border-border text-foreground hover:bg-border/50"
      } bg-background ${className}`}
    >
      {labelByState[state]}
    </button>
  );
}
