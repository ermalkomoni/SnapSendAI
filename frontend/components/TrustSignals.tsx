import type { ReactNode } from "react";
import { LockIcon, FlameIcon, ClockIcon } from "@/components/icons";
import type { ChipTone } from "@/components/ui/Chip";

interface TrustSignal {
  title: string;
  description: string;
  icon: ReactNode;
  tone: ChipTone;
}

const SIGNALS: TrustSignal[] = [
  {
    title: "Zero-knowledge server",
    description: "Decryption keys live in the URL fragment — they're never sent to any server.",
    icon: <LockIcon />,
    tone: "green",
  },
  {
    title: "Burns after reading",
    description: "Destroyed atomically after the last view — race-safe, no leftovers.",
    icon: <FlameIcon />,
    tone: "ember",
  },
  {
    title: "Expires automatically",
    description: "Native TTL removes it even if the link is never opened.",
    icon: <ClockIcon />,
    tone: "cyan",
  },
];

const ICON_BG: Record<ChipTone, string> = {
  violet: "bg-violet/15 text-violet",
  cyan: "bg-cyan/15 text-cyan",
  green: "bg-green/15 text-green",
  ember: "bg-ember-1/15 text-ember-1",
  red: "bg-ember-2/15 text-ember-2",
  neutral: "bg-border-soft text-text-2",
};

export function TrustSignals() {
  return (
    <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-3">
      {SIGNALS.map((signal) => (
        <div
          key={signal.title}
          className="rounded-card border border-border-soft bg-surface/60 p-4"
        >
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-icon ${ICON_BG[signal.tone]}`}
          >
            {signal.icon}
          </span>
          <p className="mt-3 text-sm font-semibold text-text">{signal.title}</p>
          <p className="mt-1 text-sm text-text-2">{signal.description}</p>
        </div>
      ))}
    </div>
  );
}
