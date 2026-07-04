import Link from "next/link";
import type { ReactNode } from "react";
import { FlameIcon } from "@/components/icons";
import { buttonClasses } from "@/components/ui/Button";

interface GoneStateProps {
  code: string;
  heading?: string;
  description?: ReactNode;
}

/** Centered empty state for links that are expired, burned, or never existed. */
export function GoneState({
  code,
  heading = "This secret is gone.",
  description = (
    <>
      It may have expired, hit its view limit, or never existed.
      <br />
      There&apos;s no way to recover it — that&apos;s the point.
    </>
  ),
}: GoneStateProps) {
  return (
    <div className="flex flex-col items-center gap-6 px-6 py-20 text-center sm:py-28">
      <div className="flex h-28 w-28 items-center justify-center rounded-full border-2 border-dashed border-ember-2/40">
        <FlameIcon className="h-9 w-9 text-ember-2/50" />
      </div>
      <span className="rounded-full border border-ember-2/30 bg-ember-2/10 px-3 py-1 font-mono text-xs text-ember-2">
        {code}
      </span>
      <div>
        <h1 className="font-display text-2xl font-semibold text-text sm:text-3xl">{heading}</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm text-text-2">{description}</p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link href="/" className={buttonClasses("primary")}>
          Create your own secret
        </Link>
        <span className={buttonClasses("ghost")}>How SnapSend works</span>
      </div>
    </div>
  );
}
