import type { ReactNode } from "react";
import { buttonClasses } from "@/components/ui/Button";
import {
  ArrowRightIcon,
  ClockIcon,
  DevicesIcon,
  EyeOffIcon,
  FileTypeIcon,
  FlameIcon,
  KeyIcon,
  LockIcon,
  NoAccountIcon,
  PaperclipIcon,
  ShieldIcon,
} from "@/components/icons";

type Tone = "violet" | "cyan" | "green" | "ember";

const TONE_CLASSES: Record<Tone, { icon: string; glow: string }> = {
  violet: { icon: "bg-violet/15 text-violet ring-violet/25", glow: "bg-violet/25" },
  cyan: { icon: "bg-cyan/15 text-cyan ring-cyan/25", glow: "bg-cyan/20" },
  green: { icon: "bg-green/15 text-green ring-green/25", glow: "bg-green/20" },
  ember: { icon: "bg-ember-1/15 text-ember-1 ring-ember-1/25", glow: "bg-ember-1/20" },
};

interface BentoCardProps {
  tone: Tone;
  icon: ReactNode;
  title: string;
  description: string;
  visual: ReactNode;
  className?: string;
}

/** One tile of the bento grid: copy on top, a small illustrative visual underneath. */
function BentoCard({ tone, icon, title, description, visual, className = "" }: BentoCardProps) {
  return (
    <article
      className={`reveal group relative flex flex-col overflow-hidden rounded-[20px] border border-border bg-card/80 p-6 shadow-card backdrop-blur-sm transition-colors duration-300 hover:border-violet/30 sm:p-7 ${className}`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full opacity-40 blur-3xl transition-opacity duration-500 group-hover:opacity-80 ${TONE_CLASSES[tone].glow}`}
      />
      <span
        className={`relative flex h-10 w-10 items-center justify-center rounded-[12px] ring-1 ring-inset ${TONE_CLASSES[tone].icon}`}
      >
        {icon}
      </span>
      <h3 className="relative mt-5 font-display text-lg font-semibold text-text">{title}</h3>
      <p className="relative mt-1.5 max-w-md text-sm leading-relaxed text-text-2">{description}</p>
      <div className="relative mt-6 flex flex-1 items-end">{visual}</div>
    </article>
  );
}

/** The share link split into what the server sees and what never leaves the browser. */
function LinkAnatomyVisual() {
  return (
    <div className="w-full space-y-3">
      <div className="flex items-center gap-2 overflow-hidden rounded-[12px] border border-border-soft bg-inset px-3 py-2.5 font-mono text-xs sm:text-sm">
        <LockIcon className="h-3.5 w-3.5 shrink-0 text-green" />
        <span className="truncate">
          <span className="text-text-3">snapsend.app/s/</span>
          <span className="text-text">8fJq2xVb</span>
          <span className="font-bold text-cyan">#key=</span>
          <span className="rounded-[4px] bg-violet/20 px-1 text-text">X9dK7mQ2…vR4c</span>
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="flex items-center gap-2 rounded-[10px] border border-border-soft bg-inset/60 px-3 py-2 text-text-2">
          <span className="h-2 w-2 shrink-0 rounded-full bg-text-3" />
          Server sees the id
        </div>
        <div className="flex items-center gap-2 rounded-[10px] border border-violet/25 bg-violet/10 px-3 py-2 text-text">
          <KeyIcon className="h-3.5 w-3.5 shrink-0 text-violet" />
          Key stays in your browser
        </div>
      </div>
    </div>
  );
}

function BurnVisual() {
  return (
    <div className="flex w-full items-center gap-3 rounded-[12px] border border-border-soft bg-inset px-3 py-3">
      <div className="flex-1 space-y-1.5">
        <div className="flex justify-between font-mono text-[11px] text-text-3">
          <span>views left</span>
          <span className="text-ember-1">0 / 1</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-border-soft">
          <div className="h-full w-full origin-left rounded-full bg-gradient-to-r from-ember-1 to-ember-2 transition-transform duration-700 group-hover:scale-x-0" />
        </div>
      </div>
      <FlameIcon className="h-5 w-5 text-ember-1 transition-transform duration-500 group-hover:scale-125" />
    </div>
  );
}

function ExpiryVisual() {
  return (
    <div className="grid w-full grid-cols-4 gap-1.5 rounded-[12px] border border-border-soft bg-inset p-1.5">
      {["5m", "1h", "1d", "1w"].map((label) => (
        <span
          key={label}
          className={`rounded-[8px] py-1.5 text-center font-mono text-xs ${
            label === "1h" ? "bg-cyan/15 text-cyan ring-1 ring-inset ring-cyan/30" : "text-text-3"
          }`}
        >
          {label}
        </span>
      ))}
    </div>
  );
}

function FilesVisual() {
  const files = [
    { name: "launch-mockup.png", mime: "image/png", size: "1.2 MB" },
    { name: "contract-final.pdf", mime: "application/pdf", size: "840 KB" },
    { name: "prod-keys.zip", mime: "application/zip", size: "36 KB" },
  ];
  return (
    <div className="w-full space-y-2">
      {files.map((file, index) => (
        <div
          key={file.name}
          className="flex items-center gap-3 rounded-[12px] border border-border-soft bg-inset px-3 py-2 transition-transform duration-300 group-hover:translate-x-1"
          style={{ transitionDelay: `${index * 60}ms` }}
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-gradient-to-br from-violet/25 to-cyan/15 text-violet">
            <FileTypeIcon mime={file.mime} className="h-4 w-4" />
          </span>
          <span className="min-w-0 flex-1 truncate text-sm text-text">{file.name}</span>
          <span className="font-mono text-xs text-text-3">{file.size}</span>
          <LockIcon className="h-3.5 w-3.5 text-green" />
        </div>
      ))}
    </div>
  );
}

const STATS: { icon: ReactNode; value: string; label: string }[] = [
  { icon: <ShieldIcon className="h-4 w-4" />, value: "AES-256-GCM", label: "Browser-native Web Crypto" },
  { icon: <EyeOffIcon className="h-4 w-4" />, value: "0 bytes", label: "of plaintext ever stored" },
  { icon: <NoAccountIcon className="h-4 w-4" />, value: "No account", label: "No sign-up, no tracking" },
  { icon: <DevicesIcon className="h-4 w-4" />, value: "Any device", label: "Works in every modern browser" },
];

/**
 * The "second screen" of the landing page: what makes SnapSend trustworthy,
 * as a bento grid, a stat strip and a closing call to action.
 */
export function FeatureShowcase() {
  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="relative w-full scroll-mt-10 px-6 pb-24 pt-8 sm:pt-16"
    >
      <div className="mx-auto flex max-w-[1080px] flex-col items-center">
        <div className="reveal flex max-w-xl flex-col items-center gap-4 text-center">
          <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.15em] text-text-2">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan" />
            Why SnapSend
          </span>
          <h2
            id="features-heading"
            className="font-display text-3xl font-semibold leading-tight tracking-tight text-text sm:text-5xl"
          >
            Private by design.
            <br />
            <span className="bg-gradient-to-r from-violet to-cyan bg-clip-text text-transparent">
              Gone by default.
            </span>
          </h2>
          <p className="text-sm text-text-2 sm:text-base">
            Every guarantee is enforced by cryptography and the database itself, not by a promise
            in a privacy policy.
          </p>
        </div>

        <div className="mt-12 grid w-full grid-cols-1 gap-4 md:grid-cols-6">
          <BentoCard
            className="md:col-span-4"
            tone="green"
            icon={<LockIcon className="h-5 w-5" />}
            title="Zero-knowledge server"
            description="Your secret is encrypted before it leaves this tab. The key rides in the link's #fragment, which browsers never send to any server."
            visual={<LinkAnatomyVisual />}
          />
          <BentoCard
            className="md:col-span-2"
            tone="ember"
            icon={<FlameIcon className="h-5 w-5" />}
            title="Burns after reading"
            description="Destroyed atomically on the last view. Race-safe, no leftovers."
            visual={<BurnVisual />}
          />
          <BentoCard
            className="md:col-span-2"
            tone="cyan"
            icon={<ClockIcon className="h-5 w-5" />}
            title="Expires automatically"
            description="A native TTL removes it even if the link is never opened."
            visual={<ExpiryVisual />}
          />
          <BentoCard
            className="md:col-span-4"
            tone="violet"
            icon={<PaperclipIcon className="h-5 w-5" />}
            title="Files and images, too"
            description="Send a screenshot, PDF or archive up to 5 MB. The file name, type and contents are encrypted together, so the server can't even tell what you sent."
            visual={<FilesVisual />}
          />
        </div>

        <dl className="reveal mt-4 grid w-full grid-cols-2 overflow-hidden rounded-[20px] border border-border bg-card/80 md:grid-cols-4">
          {STATS.map((stat, index) => (
            <div
              key={stat.value}
              className={`flex flex-col gap-1 p-5 sm:p-6 ${index % 2 === 1 ? "border-l border-border-soft" : ""} ${
                index >= 2 ? "border-t border-border-soft md:border-t-0" : ""
              } ${index === 2 ? "md:border-l" : ""}`}
            >
              <dt className="order-2 text-xs text-text-3">{stat.label}</dt>
              <dd className="order-1 flex items-center gap-2 font-display text-base font-semibold text-text sm:text-lg">
                <span className="text-violet">{stat.icon}</span>
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="reveal relative mt-16 w-full overflow-hidden rounded-[24px] border border-violet/25 bg-gradient-to-br from-violet/15 via-card to-cyan/10 px-6 py-12 text-center sm:px-12">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-0 h-40 w-[60%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet/30 blur-3xl"
          />
          <h2 className="relative font-display text-2xl font-semibold tracking-tight text-text sm:text-4xl">
            Send something that disappears.
          </h2>
          <p className="relative mx-auto mt-3 max-w-md text-sm text-text-2 sm:text-base">
            No account. No install. Nothing left behind.
          </p>
          <a href="#create" className={buttonClasses("primary", "relative mt-7 px-6")}>
            Create a secret
            <ArrowRightIcon />
          </a>
        </div>
      </div>
    </section>
  );
}
