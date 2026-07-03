"use client";

import Link from "next/link";
import { useState } from "react";
import { ApiError, getSecret } from "@/lib/api";
import { decrypt, importKeyFromBase64, parseShareLink } from "@/lib/crypto";
import { useHasMounted } from "@/lib/useHasMounted";
import { Spinner } from "@/components/Spinner";
import { CopyButton } from "@/components/CopyButton";

type ViewState =
  | { phase: "checking-link" }
  | { phase: "missing-key" }
  | { phase: "gate"; key: string }
  | { phase: "loading" }
  | { phase: "revealed"; plaintext: string; viewsRemaining: number }
  | { phase: "burning"; plaintext: string }
  | { phase: "burned" }
  | { phase: "not-available" }
  | { phase: "decrypt-failed" }
  | { phase: "error"; key: string };

const BURN_ANIMATION_MS = 700;

/** Phases that mean "this link will never work again" — worth remembering per id. */
type RememberedOutcome = "not-available" | "decrypt-failed" | "burned";

function outcomeStorageKey(id: string): string {
  return `snapsend:outcome:${id}`;
}

/**
 * Once we know for certain a link is dead (burned, expired/already-viewed, or
 * decryptable-never-will-be), remember it locally so reopening the same link
 * doesn't re-show the "click to reveal" gate only to immediately fail again.
 * This never touches the network and stores only the opaque id (already
 * public, since it's in the shared link) plus a status string — no plaintext,
 * ciphertext, or key ever goes near storage.
 */
function rememberOutcome(id: string, outcome: RememberedOutcome): void {
  try {
    window.localStorage.setItem(outcomeStorageKey(id), outcome);
  } catch {
    // Storage unavailable (private browsing, quota, etc.) — worst case the
    // gate reappears on a future visit, which is safe, just slightly redundant.
  }
}

function getRememberedOutcome(id: string): RememberedOutcome | null {
  try {
    const value = window.localStorage.getItem(outcomeStorageKey(id));
    return value === "not-available" || value === "decrypt-failed" || value === "burned"
      ? value
      : null;
  } catch {
    return null;
  }
}

export function ViewSecret({ id }: { id: string }) {
  const hasMounted = useHasMounted();
  // Only set once the visitor interacts (reveal/destroy) — before that, the
  // phase is derived below straight from whether we've hydrated yet and
  // whether the fragment key is present, with no effect required.
  const [interactionState, setState] = useState<ViewState | null>(null);

  const state: ViewState =
    interactionState ??
    (!hasMounted
      ? { phase: "checking-link" }
      : (() => {
          const remembered = getRememberedOutcome(id);
          if (remembered) return { phase: remembered };

          const { key } = parseShareLink(window.location.href);
          return key ? { phase: "gate", key } : { phase: "missing-key" };
        })());

  async function handleReveal(key: string) {
    setState({ phase: "loading" });
    try {
      const response = await getSecret(id);
      const cryptoKey = await importKeyFromBase64(key);
      const result = await decrypt(response.ciphertext, response.iv, cryptoKey);

      if (!result.ok) {
        rememberOutcome(id, "decrypt-failed");
        setState({ phase: "decrypt-failed" });
        return;
      }

      setState({
        phase: "revealed",
        plaintext: result.plaintext,
        viewsRemaining: response.viewsRemaining,
      });

      // Best-effort convenience copy — the copy icon on the revealed secret
      // below covers the case where this silently fails (e.g. the browser
      // withholds clipboard access without a direct user gesture on some
      // platforms, or the tab isn't focused).
      try {
        await navigator.clipboard.writeText(result.plaintext);
      } catch {
        // Ignored — see comment above.
      }
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        rememberOutcome(id, "not-available");
        setState({ phase: "not-available" });
      } else {
        // A network failure here is ambiguous — the GET may or may not have reached the
        // server before it burned the view. Retrying is still safe: if it did burn,
        // retrying just surfaces "not available" instead of silently losing the secret.
        setState({ phase: "error", key });
      }
    }
  }

  function handleDestroy() {
    if (state.phase !== "revealed") return;
    setState({ phase: "burning", plaintext: state.plaintext });
    setTimeout(() => {
      rememberOutcome(id, "burned");
      setState({ phase: "burned" });
    }, BURN_ANIMATION_MS);
  }

  return (
    <div
      aria-live="polite"
      aria-busy={state.phase === "checking-link" || state.phase === "loading"}
      className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-sm"
    >
      <div key={state.phase} className="animate-fade-in">
        {state.phase === "checking-link" && (
          <p className="flex items-center justify-center gap-2 text-sm text-foreground/60">
            <Spinner /> Loading…
          </p>
        )}

        {state.phase === "missing-key" && (
          <>
            <h2 className="text-lg font-semibold text-foreground">Link is incomplete</h2>
            <p className="mt-2 text-sm text-foreground/60">
              This link is missing its decryption key. Make sure you copied the entire link,
              including everything after the <span className="font-mono">#</span>.
            </p>
          </>
        )}

        {state.phase === "gate" && (
          <>
            <h2 className="text-lg font-semibold text-foreground">You have a secret waiting</h2>
            <p className="mt-2 text-sm text-foreground/60">
              This can only be viewed once. Once revealed, it may be gone for good.
            </p>
            <button
              type="button"
              onClick={() => handleReveal(state.key)}
              className="mt-4 w-full rounded-md bg-brand px-4 py-2 text-sm font-medium text-brand-foreground transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              Click to reveal
            </button>
          </>
        )}

        {state.phase === "loading" && (
          <p className="flex items-center justify-center gap-2 text-sm text-foreground/60">
            <Spinner /> Decrypting…
          </p>
        )}

        {(state.phase === "revealed" || state.phase === "burning") && (
          <>
            <h2 className="text-lg font-semibold text-foreground">Secret revealed</h2>
            <div className="relative mt-3">
              <pre
                className={`max-h-80 overflow-auto whitespace-pre-wrap break-words rounded-md border border-border bg-background p-4 pr-12 font-sans text-sm text-foreground ${
                  state.phase === "burning" ? "animate-dissolve" : ""
                }`}
              >
                {state.plaintext}
              </pre>
              {state.phase === "revealed" && (
                <CopyButton value={state.plaintext} label="Copy secret" iconOnly className="absolute right-2 top-2" />
              )}
            </div>

            {state.phase === "revealed" && state.viewsRemaining === 0 && (
              <button
                type="button"
                onClick={handleDestroy}
                className="mt-4 w-full rounded-md border border-red-500/40 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-500 transition-colors hover:bg-red-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
              >
                Done reading? Destroy it!
              </button>
            )}

            {state.phase === "revealed" && state.viewsRemaining > 0 && (
              <p className="mt-3 text-sm text-foreground/60">
                {state.viewsRemaining} view{state.viewsRemaining === 1 ? "" : "s"} remaining for
                this link.
              </p>
            )}
          </>
        )}

        {state.phase === "burned" && (
          <>
            <h2 className="text-lg font-semibold text-foreground">✓ Destroyed</h2>
            <p className="mt-2 text-sm text-foreground/60">
              This secret has been permanently deleted. It can&apos;t be viewed again.
            </p>
            <Link
              href="/"
              className="mt-4 inline-block w-full rounded-md bg-brand px-4 py-2 text-center text-sm font-medium text-brand-foreground transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              Create your own secret
            </Link>
          </>
        )}

        {state.phase === "not-available" && (
          <>
            <h2 className="text-lg font-semibold text-foreground">Secret not available</h2>
            <p className="mt-2 text-sm text-foreground/60">
              This link is invalid, expired, or has already been viewed.
            </p>
          </>
        )}

        {state.phase === "decrypt-failed" && (
          <>
            <h2 className="text-lg font-semibold text-foreground">Couldn&apos;t decrypt</h2>
            <p className="mt-2 text-sm text-foreground/60">
              This secret couldn&apos;t be decrypted. The link may be corrupted or incomplete.
            </p>
          </>
        )}

        {state.phase === "error" && (
          <>
            <h2 className="text-lg font-semibold text-foreground">Something went wrong</h2>
            <p className="mt-2 text-sm text-foreground/60">
              Couldn&apos;t reach the server. Check your connection and try again.
            </p>
            <button
              type="button"
              onClick={() => handleReveal(state.key)}
              className="mt-4 w-full rounded-md bg-brand px-4 py-2 text-sm font-medium text-brand-foreground transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              Try again
            </button>
          </>
        )}
      </div>
    </div>
  );
}
