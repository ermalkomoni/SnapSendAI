"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ApiError, getSecret } from "@/lib/api";
import { decrypt, decryptBytes, importKeyFromBase64, parseShareLink } from "@/lib/crypto";
import { PREVIEWABLE_IMAGE_MIMES, formatBytes, unpackFile } from "@/lib/fileEnvelope";
import { useHasMounted } from "@/lib/useHasMounted";
import { Spinner } from "@/components/Spinner";
import { CopyButton } from "@/components/CopyButton";
import { Card } from "@/components/ui/Card";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { AmbientGlow } from "@/components/AmbientGlow";
import { BurnNotice } from "@/components/BurnNotice";
import { GoneState } from "@/components/GoneState";
import { CheckIcon, DownloadIcon, FileIcon, LockIcon } from "@/components/icons";

type RevealedContent =
  | { kind: "text"; plaintext: string }
  | {
      kind: "file";
      name: string;
      size: number;
      /** blob: URL — typed as the image MIME when previewable, octet-stream otherwise. */
      url: string;
      previewable: boolean;
    };

type ViewState =
  | { phase: "checking-link" }
  | { phase: "missing-key" }
  | { phase: "gate"; key: string }
  | { phase: "loading" }
  | { phase: "revealed"; content: RevealedContent; viewsRemaining: number }
  | { phase: "burning"; content: RevealedContent }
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
  // The decrypted file's blob: URL, revoked on burn and on unmount so the
  // plaintext bytes don't outlive the page.
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => () => revokeObjectUrl(), []);

  function revokeObjectUrl() {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  }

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

      if (response.kind === "file") {
        const result = await decryptBytes(response.ciphertext, response.iv, cryptoKey);
        const file = result.ok ? unpackFile(result.bytes) : null;
        if (!file) {
          rememberOutcome(id, "decrypt-failed");
          setState({ phase: "decrypt-failed" });
          return;
        }

        // Only plain raster images keep their real type (so <img> can render them);
        // everything else, SVG and HTML included, is served as an opaque download.
        const previewable = PREVIEWABLE_IMAGE_MIMES.has(file.mime);
        revokeObjectUrl();
        const url = URL.createObjectURL(
          new Blob([file.data as Uint8Array<ArrayBuffer>], {
            type: previewable ? file.mime : "application/octet-stream",
          }),
        );
        objectUrlRef.current = url;

        setState({
          phase: "revealed",
          content: { kind: "file", name: file.name, size: file.size, url, previewable },
          viewsRemaining: response.viewsRemaining,
        });
        return;
      }

      const result = await decrypt(response.ciphertext, response.iv, cryptoKey);

      if (!result.ok) {
        rememberOutcome(id, "decrypt-failed");
        setState({ phase: "decrypt-failed" });
        return;
      }

      setState({
        phase: "revealed",
        content: { kind: "text", plaintext: result.plaintext },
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
    setState({ phase: "burning", content: state.content });
    setTimeout(() => {
      revokeObjectUrl();
      rememberOutcome(id, "burned");
      setState({ phase: "burned" });
    }, BURN_ANIMATION_MS);
  }

  const isGone = state.phase === "not-available" || state.phase === "decrypt-failed";
  const isBurned = state.phase === "burned";
  const showHero = !isGone && !isBurned;
  const glowVariant =
    state.phase === "revealed" ||
    state.phase === "burning" ||
    state.phase === "burned" ||
    state.phase === "not-available" ||
    state.phase === "decrypt-failed"
      ? "ember"
      : "violet";

  return (
    <div className="relative flex w-full flex-col items-center gap-8 px-6 pb-20 pt-6 sm:pt-10">
      <AmbientGlow variant={glowVariant} />

      {state.phase === "not-available" && <GoneState code="SECRET NOT FOUND" />}

      {state.phase === "decrypt-failed" && (
        <GoneState
          code="ERR · DECRYPT_FAILED"
          heading="This secret couldn't be decrypted."
          description={
            <>
              The link may be corrupted or incomplete.
              <br />
              There&apos;s no way to recover it without the exact original link.
            </>
          }
        />
      )}

      {isBurned && (
        <Card className="w-full max-w-md text-center">
          <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-ember-1/15 text-ember-1">
            <CheckIcon className="h-5 w-5" />
          </span>
          <h2 className="mt-3 font-display text-xl font-semibold text-text">Destroyed</h2>
          <p className="mt-2 text-sm text-text-2">
            This secret has been permanently deleted. It can&apos;t be viewed again.
          </p>
          <Link href="/" className={buttonClasses("primary", "mt-5 w-full")}>
            Create your own secret
          </Link>
        </Card>
      )}

      {showHero && (
        <>
          <div className="flex flex-col items-center gap-3 text-center">
            <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.15em] text-text-2">
              <span className="h-1.5 w-1.5 rounded-full bg-ember-1" />
              One-time secret
            </span>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-text sm:text-4xl">
              Someone sent you a secret.
            </h1>
            <p className="max-w-sm text-sm text-text-2">
              {state.phase === "revealed" || state.phase === "burning"
                ? "It was decrypted just now, on this device, with the key from your link."
                : "It stays encrypted until you choose to view it in this browser."}
            </p>
          </div>

          <Card
            aria-live="polite"
            aria-busy={state.phase === "checking-link" || state.phase === "loading"}
            className="w-full max-w-md"
          >
            <div key={state.phase} className="animate-fade-in">
              {state.phase === "checking-link" && (
                <p className="flex items-center justify-center gap-2 text-sm text-text-2">
                  <Spinner /> Loading…
                </p>
              )}

              {state.phase === "missing-key" && (
                <>
                  <h2 className="text-lg font-semibold text-text">Link is incomplete</h2>
                  <p className="mt-2 text-sm text-text-2">
                    This link is missing its decryption key. Make sure you copied the entire
                    link, including everything after the{" "}
                    <span className="font-mono text-text">#</span>.
                  </p>
                </>
              )}

              {state.phase === "gate" && (
                <>
                  <p className="text-sm text-text-2">
                    This can only be viewed once. Once revealed, it may be gone for good.
                  </p>
                  <Button
                    type="button"
                    onClick={() => handleReveal(state.key)}
                    className="mt-4 w-full"
                  >
                    Click to reveal
                  </Button>
                </>
              )}

              {state.phase === "loading" && (
                <p className="flex items-center justify-center gap-2 text-sm text-text-2">
                  <Spinner /> Decrypting…
                </p>
              )}

              {(state.phase === "revealed" || state.phase === "burning") && (
                <>
                  <div className="flex items-center justify-between">
                    <p className="font-mono text-xs uppercase tracking-[0.15em] text-text-2">
                      {state.content.kind === "file" ? "Decrypted file" : "Decrypted secret"}
                    </p>
                    {state.phase === "revealed" && (
                      <Chip tone={state.viewsRemaining === 0 ? "ember" : "cyan"}>
                        {state.viewsRemaining} view{state.viewsRemaining === 1 ? "" : "s"}{" "}
                        remaining
                      </Chip>
                    )}
                  </div>

                  {state.content.kind === "text" ? (
                    <div className="relative mt-3">
                      <pre
                        className={`max-h-80 overflow-auto whitespace-pre-wrap break-words rounded-btn border border-border-soft bg-inset p-4 pr-12 font-mono text-sm text-text ${
                          state.phase === "burning" ? "animate-dissolve" : ""
                        }`}
                      >
                        {state.content.plaintext}
                      </pre>
                      {state.phase === "revealed" && (
                        <CopyButton
                          value={state.content.plaintext}
                          label="Copy secret"
                          iconOnly
                          className="absolute right-2 top-2"
                        />
                      )}
                    </div>
                  ) : (
                    <div
                      className={`mt-3 space-y-3 ${state.phase === "burning" ? "animate-dissolve" : ""}`}
                    >
                      {state.content.previewable && (
                        // eslint-disable-next-line @next/next/no-img-element -- blob: URL, not optimizable
                        <img
                          src={state.content.url}
                          alt={state.content.name}
                          className="max-h-96 w-full rounded-btn border border-border-soft bg-inset object-contain"
                        />
                      )}
                      <div className="flex items-center gap-3 rounded-btn border border-border-soft bg-inset px-3 py-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-violet/15 text-violet">
                          <FileIcon className="h-4.5 w-4.5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-mono text-sm text-text">
                            {state.content.name}
                          </p>
                          <p className="text-xs text-text-3">{formatBytes(state.content.size)}</p>
                        </div>
                      </div>
                      {state.phase === "revealed" && (
                        <a
                          href={state.content.url}
                          download={state.content.name}
                          className={buttonClasses("primary", "w-full")}
                        >
                          <DownloadIcon className="h-4 w-4" />
                          Download file
                        </a>
                      )}
                    </div>
                  )}

                  {state.phase === "revealed" && state.viewsRemaining === 0 && (
                    <div className="mt-4 space-y-3">
                      <BurnNotice />
                      <button
                        type="button"
                        onClick={handleDestroy}
                        className="w-full rounded-btn border border-ember-2/40 bg-ember-2/10 px-4 py-2 text-sm font-medium text-ember-2 transition-colors hover:bg-ember-2/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-ember-2 focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                      >
                        Delete secret now
                      </button>
                    </div>
                  )}

                  <p className="mt-5 flex items-center gap-2 text-xs text-text-2">
                    <LockIcon className="h-3.5 w-3.5 text-text-3" />
                    The server never saw the plaintext, decryption happened entirely in your
                    browser.
                  </p>
                </>
              )}

              {state.phase === "error" && (
                <>
                  <h2 className="text-lg font-semibold text-text">Something went wrong</h2>
                  <p className="mt-2 text-sm text-text-2">
                    Couldn&apos;t reach the server. Check your connection and try again.
                  </p>
                  <Button
                    type="button"
                    onClick={() => handleReveal(state.key)}
                    className="mt-4 w-full"
                  >
                    Try again
                  </Button>
                </>
              )}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
