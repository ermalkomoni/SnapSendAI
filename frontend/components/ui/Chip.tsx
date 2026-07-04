import type { ReactNode } from "react";

export type ChipTone = "violet" | "cyan" | "green" | "ember" | "red" | "neutral";

const TONES: Record<ChipTone, string> = {
  violet: "border-violet/30 bg-violet/10 text-violet",
  cyan: "border-cyan/30 bg-cyan/10 text-cyan",
  green: "border-green/30 bg-green/10 text-green",
  ember: "border-ember-1/30 bg-ember-1/10 text-ember-1",
  red: "border-ember-2/30 bg-ember-2/10 text-ember-2",
  neutral: "border-border text-text-2",
};

interface ChipProps {
  tone?: ChipTone;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Chip({ tone = "neutral", icon, children, className = "" }: ChipProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs ${TONES[tone]} ${className}`}
    >
      {icon}
      {children}
    </span>
  );
}
