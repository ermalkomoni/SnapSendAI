"use client";

import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  ApiError,
  EXPIRY_OPTIONS,
  MAX_CIPHERTEXT_LENGTH,
  MAX_VIEWS_RANGE,
  createSecret,
  deleteSecret,
} from "@/lib/api";
import { buildShareLink, encrypt, exportKeyToBase64, generateKey } from "@/lib/crypto";
import { CopyButton } from "@/components/CopyButton";
import { Spinner } from "@/components/Spinner";

type CreateResult = {
  shareLink: string;
  id: string;
  deleteToken: string;
};

type DeleteState = "idle" | "deleting" | "deleted" | "error";

function describeError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 429) {
      return "You're creating secrets too quickly. Please wait a bit and try again.";
    }
    if (error.status === 400) {
      const messages = error.validationErrors
        ? Object.values(error.validationErrors).flat()
        : [];
      return messages.length > 0
        ? messages.join(" ")
        : "The server rejected the request. Please check your input and try again.";
    }
    return "Something went wrong talking to the server. Please try again.";
  }
  return "Couldn't reach the server. Check your connection and try again.";
}

export function CreateSecretForm() {
  const [secret, setSecret] = useState("");
  const [expiryMinutes, setExpiryMinutes] = useState<number>(EXPIRY_OPTIONS[1].minutes);
  const [maxViews, setMaxViews] = useState(1);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<CreateResult | null>(null);
  const [deleteState, setDeleteState] = useState<DeleteState>("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    setValidationError(null);

    if (secret.trim().length === 0) {
      setValidationError("Enter a secret to share.");
      return;
    }

    setIsSubmitting(true);
    try {
      // Key and plaintext never leave this function except as ciphertext —
      // the key is exported to base64 only to go into the URL fragment below.
      const key = await generateKey();
      const { ciphertext, iv } = await encrypt(secret, key);

      if (ciphertext.length > MAX_CIPHERTEXT_LENGTH) {
        setValidationError("That secret is too large. Please shorten it and try again.");
        setIsSubmitting(false);
        return;
      }

      const keyBase64 = await exportKeyToBase64(key);
      const created = await createSecret({ ciphertext, iv, expiryMinutes, maxViews });

      setResult({
        shareLink: buildShareLink(created.id, keyBase64),
        id: created.id,
        deleteToken: created.deleteToken,
      });
    } catch (error) {
      setSubmitError(describeError(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!result) return;

    const confirmed = window.confirm(
      "Delete this secret now? Anyone with the share link will no longer be able to view it.",
    );
    if (!confirmed) return;

    setDeleteState("deleting");
    try {
      await deleteSecret(result.id, result.deleteToken);
      setDeleteState("deleted");
    } catch {
      setDeleteState("error");
    }
  }

  function handleReset() {
    setSecret("");
    setExpiryMinutes(EXPIRY_OPTIONS[1].minutes);
    setMaxViews(1);
    setValidationError(null);
    setSubmitError(null);
    setResult(null);
    setDeleteState("idle");
  }

  if (result) {
    return (
      <div className="w-full max-w-md animate-fade-in rounded-xl border border-border bg-surface p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-foreground">Your secret link is ready</h2>
        <p className="mt-1 text-sm text-foreground/60">
          Share this link. It only works until it&apos;s viewed or it expires.
        </p>

        <div
          role="img"
          aria-label="QR code encoding the share link"
          className="mt-4 flex items-center justify-center rounded-lg border border-border bg-background p-4"
        >
          <QRCodeSVG value={result.shareLink} size={160} aria-hidden="true" />
        </div>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            readOnly
            aria-label="Share link"
            value={result.shareLink}
            className="w-full min-w-0 truncate rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-brand"
            onFocus={(e) => e.currentTarget.select()}
          />
          <CopyButton value={result.shareLink} className="shrink-0" />
        </div>

        <div className="mt-6 border-t border-border pt-4">
          <p className="text-sm font-medium text-foreground">Made a mistake?</p>
          <p className="mt-1 text-sm text-foreground/60">
            This delete token is different from the share link above, it lets{" "}
            <span className="font-medium">you</span> revoke the secret early, before anyone
            views it. Don&apos;t share it with the recipient.
          </p>

          {deleteState === "deleted" ? (
            <p className="mt-3 text-sm text-emerald-500">✓ Secret deleted</p>
          ) : (
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleteState === "deleting"}
                className="flex items-center gap-2 rounded-md border border-red-500/40 bg-red-500/10 px-3 py-1.5 text-sm font-medium text-red-500 transition-colors hover:bg-red-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deleteState === "deleting" && <Spinner />}
                {deleteState === "deleting" ? "Deleting…" : "Delete secret now"}
              </button>
              {deleteState === "error" && (
                <span role="alert" className="text-sm text-red-500">
                  Couldn&apos;t delete. Try again.
                </span>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="mt-6 w-full rounded-md bg-brand px-4 py-2 text-sm font-medium text-brand-foreground transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          Create another secret
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-sm"
    >
      <label htmlFor="secret" className="text-sm font-medium text-foreground">
        Secret
      </label>
      <textarea
        id="secret"
        value={secret}
        onChange={(e) => setSecret(e.target.value)}
        placeholder="Paste or type the secret to share…"
        rows={6}
        disabled={isSubmitting}
        className="mt-2 w-full resize-none rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-brand disabled:opacity-60"
      />
      <p aria-live="polite" className="mt-1 text-sm text-red-500 empty:hidden">
        {validationError}
      </p>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="expiry" className="text-sm font-medium text-foreground">
            Expires after
          </label>
          <select
            id="expiry"
            value={expiryMinutes}
            onChange={(e) => setExpiryMinutes(Number(e.target.value))}
            disabled={isSubmitting}
            className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-brand disabled:opacity-60"
          >
            {EXPIRY_OPTIONS.map((option) => (
              <option key={option.minutes} value={option.minutes}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="maxViews" className="text-sm font-medium text-foreground">
            Max views
          </label>
          <input
            id="maxViews"
            type="number"
            min={MAX_VIEWS_RANGE.min}
            max={MAX_VIEWS_RANGE.max}
            value={maxViews}
            disabled={isSubmitting}
            onChange={(e) =>
              setMaxViews(
                Math.min(
                  MAX_VIEWS_RANGE.max,
                  Math.max(MAX_VIEWS_RANGE.min, Number(e.target.value) || MAX_VIEWS_RANGE.min),
                ),
              )
            }
            className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-brand disabled:opacity-60"
          />
        </div>
      </div>

      <p aria-live="polite" className="mt-4 text-sm text-red-500 empty:hidden">
        {submitError}
      </p>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-md bg-brand px-4 py-2 text-sm font-medium text-brand-foreground transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting && <Spinner />}
        {isSubmitting ? "Encrypting…" : "Create secret link"}
      </button>
    </form>
  );
}
