"use client";

import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  ApiError,
  EXPIRY_OPTIONS,
  MAX_CIPHERTEXT_LENGTH,
  MAX_FILE_CIPHERTEXT_LENGTH,
  MAX_VIEWS_RANGE,
  type SecretKind,
  createSecret,
  deleteSecret,
} from "@/lib/api";
import {
  buildShareLink,
  encrypt,
  encryptBytes,
  exportKeyToBase64,
  generateKey,
} from "@/lib/crypto";
import { packFile } from "@/lib/fileEnvelope";
import { FileDropzone } from "@/components/FileDropzone";
import { CopyButton } from "@/components/CopyButton";
import { Spinner } from "@/components/Spinner";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Chip } from "@/components/ui/Chip";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Stepper } from "@/components/ui/Stepper";
import { TrustSignals } from "@/components/TrustSignals";
import { ShareLinkBox } from "@/components/ShareLinkBox";
import {
  CheckIcon,
  ClockIcon,
  EyeIcon,
  FileIcon,
  LockIcon,
  TrashIcon,
} from "@/components/icons";

type CreateResult = {
  kind: SecretKind;
  shareLink: string;
  id: string;
  deleteToken: string;
};

type DeleteState = "idle" | "deleting" | "deleted" | "error";

/** Cosmetic display cap on the textarea — the real limit enforced after encryption is MAX_CIPHERTEXT_LENGTH. */
const SECRET_CHAR_LIMIT = 10_000;

const KIND_SEGMENTS = [
  { label: "Text", value: "text" },
  { label: "File", value: "file" },
] as const satisfies readonly { label: string; value: SecretKind }[];

const EXPIRY_SEGMENTS = EXPIRY_OPTIONS.map((option) => ({
  label: option.label.replace("minutes", "min"),
  value: option.minutes,
}));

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
  const [kind, setKind] = useState<SecretKind>("text");
  const [secret, setSecret] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [expiryMinutes, setExpiryMinutes] = useState<number>(EXPIRY_OPTIONS[1].minutes);
  const [maxViews, setMaxViews] = useState(1);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<CreateResult | null>(null);
  const [deleteState, setDeleteState] = useState<DeleteState>("idle");
  const [isSecretFocused, setIsSecretFocused] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    setValidationError(null);

    if (kind === "text" && secret.trim().length === 0) {
      setValidationError("Enter a secret to share.");
      return;
    }
    if (kind === "file" && !file) {
      setValidationError("Choose a file to share.");
      return;
    }

    setIsSubmitting(true);
    try {
      // Key and plaintext never leave this function except as ciphertext —
      // the key is exported to base64 only to go into the URL fragment below.
      // For files, the name and MIME type are packed inside the encrypted envelope.
      const key = await generateKey();
      const { ciphertext, iv } =
        kind === "file" && file
          ? await encryptBytes(await packFile(file), key)
          : await encrypt(secret, key);

      const maxLength = kind === "file" ? MAX_FILE_CIPHERTEXT_LENGTH : MAX_CIPHERTEXT_LENGTH;
      if (ciphertext.length > maxLength) {
        setValidationError(
          kind === "file"
            ? "That file is too large. Please choose a smaller one."
            : "That secret is too large. Please shorten it and try again.",
        );
        setIsSubmitting(false);
        return;
      }

      const keyBase64 = await exportKeyToBase64(key);
      const created = await createSecret({ kind, ciphertext, iv, expiryMinutes, maxViews });

      setResult({
        kind,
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

    setIsDeleteConfirmOpen(false);
    setDeleteState("deleting");
    try {
      await deleteSecret(result.id, result.deleteToken);
      setDeleteState("deleted");
    } catch {
      setDeleteState("error");
    }
  }

  function handleKindChange(next: SecretKind) {
    setKind(next);
    setValidationError(null);
  }

  function handleReset() {
    setKind("text");
    setSecret("");
    setFile(null);
    setExpiryMinutes(EXPIRY_OPTIONS[1].minutes);
    setMaxViews(1);
    setValidationError(null);
    setSubmitError(null);
    setResult(null);
    setDeleteState("idle");
  }

  if (result) {
    const expiryLabel =
      EXPIRY_OPTIONS.find((option) => option.minutes === expiryMinutes)?.label ?? "";

    return (
      <div className="flex w-full max-w-[900px] animate-fade-in flex-col items-center gap-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-green/15 text-green">
            <CheckIcon className="h-5 w-5" />
          </span>
          <h2 className="font-display text-2xl font-semibold text-text sm:text-3xl">
            Secret encrypted &amp; stored
          </h2>
          <p className="max-w-sm text-sm text-text-2">
            Anyone with this link can view it once. It won&apos;t be shown again, so copy it
            before you leave.
          </p>
        </div>

        <Card className="w-full">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_1px_220px]">
            <div className="min-w-0">
              <p className="font-mono text-xs uppercase tracking-[0.15em] text-text-2">
                One-time link
              </p>
              <div className="mt-2">
                <ShareLinkBox shareLink={result.shareLink} id={result.id} />
              </div>

              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <CopyButton
                  value={result.shareLink}
                  label="Copy link"
                  className="justify-center sm:flex-none"
                />
                <Button type="button" variant="outline" onClick={handleReset}>
                  Create another
                </Button>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {result.kind === "file" && (
                  <Chip tone="cyan" icon={<FileIcon className="h-3.5 w-3.5" />}>
                    File
                  </Chip>
                )}
                <Chip tone="cyan" icon={<ClockIcon className="h-3.5 w-3.5" />}>
                  Expires in {expiryLabel}
                </Chip>
                <Chip tone="violet" icon={<EyeIcon className="h-3.5 w-3.5" />}>
                  Burns after {maxViews} view{maxViews === 1 ? "" : "s"}
                </Chip>
              </div>

              <div className="mt-5 border-t border-border-soft pt-4">
                {deleteState === "deleted" ? (
                  <p className="text-sm text-green">✓ Secret deleted</p>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-text-2">
                      Changed your mind? You can revoke it before it&apos;s opened.
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsDeleteConfirmOpen(true)}
                      disabled={deleteState === "deleting"}
                      className="flex items-center gap-1.5 text-xs font-medium text-ember-2 transition-colors hover:text-ember-2/80 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {deleteState === "deleting" ? (
                        <Spinner />
                      ) : (
                        <TrashIcon className="h-3.5 w-3.5" />
                      )}
                      {deleteState === "deleting" ? "Deleting…" : "Delete now"}
                    </button>
                  </div>
                )}
                {deleteState === "error" && (
                  <p role="alert" className="mt-2 text-xs text-ember-2">
                    Couldn&apos;t delete. Try again.
                  </p>
                )}
              </div>
            </div>

            <div aria-hidden="true" className="hidden bg-border-soft lg:block" />

            <div className="flex flex-col items-center gap-2 text-center">
              <p className="font-mono text-xs uppercase tracking-[0.15em] text-text-2">
                Scan on mobile
              </p>
              <div
                role="img"
                aria-label="QR code encoding the share link"
                className="flex items-center justify-center rounded-card border border-border-soft bg-inset p-4"
              >
                <QRCodeSVG value={result.shareLink} size={160} aria-hidden="true" />
              </div>
              <p className="max-w-[200px] text-center text-xs text-text-3">
                Carries the full link, treat it like the secret itself!
              </p>
            </div>
          </div>
        </Card>

        <ConfirmDialog
          open={isDeleteConfirmOpen}
          title="Delete this secret now?"
          description="Anyone with the share link will no longer be able to view it."
          confirmLabel="Delete now"
          onConfirm={handleDelete}
          onCancel={() => setIsDeleteConfirmOpen(false)}
        />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-10">
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.15em] text-text-2">
          <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-green" />
          Zero-knowledge secret sharing
        </span>
        <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight text-text sm:text-5xl">
          Share a secret that
          <br />
          <span className="bg-gradient-to-r from-violet to-cyan bg-clip-text text-transparent">
            destroys itself
          </span>
        </h1>
        <p className="max-w-md text-sm text-text-2 sm:text-base">
          Encrypted in your browser with{" "}
          <span className="font-mono text-text">AES-256-GCM </span> before anything is sent. The
          server only ever stores ciphertext it can&apos;t read
        </p>
      </div>

      <form onSubmit={handleSubmit} className="w-full max-w-[660px]">
        <Card>
          <div className="mb-4 sm:max-w-[220px]">
            <SegmentedControl
              label="Secret type"
              options={KIND_SEGMENTS}
              value={kind}
              onChange={handleKindChange}
              disabled={isSubmitting}
            />
          </div>
          <div className="flex items-center justify-between">
            <label
              htmlFor={kind === "file" ? "secret-file" : "secret"}
              className="font-mono text-xs uppercase tracking-[0.15em] text-text-2"
            >
              {kind === "file" ? "File" : "Secret"}
            </label>
            {kind === "text" && (
              <span className="font-mono text-xs text-text-3">
                {secret.length.toLocaleString()} / {SECRET_CHAR_LIMIT.toLocaleString()}
              </span>
            )}
          </div>
          {kind === "file" ? (
            <div className="mt-2">
              <FileDropzone
                file={file}
                onChange={setFile}
                onError={setValidationError}
                disabled={isSubmitting}
              />
            </div>
          ) : (
            <div className="relative mt-2">
              {secret.length === 0 && !isSecretFocused && (
                <span
                  aria-hidden="true"
                  className="animate-blink-caret pointer-events-none absolute left-3 top-3 h-4 w-[3px] bg-violet"
                />
              )}
              <textarea
                id="secret"
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                onFocus={() => setIsSecretFocused(true)}
                onBlur={() => setIsSecretFocused(false)}
                placeholder="Paste an API key, password, or message…"
                rows={6}
                maxLength={SECRET_CHAR_LIMIT}
                disabled={isSubmitting}
                className="w-full resize-none rounded-btn border border-border-soft bg-inset px-3 py-2.5 font-mono text-sm text-text placeholder:text-text-3 focus:outline-none focus:ring-2 focus:ring-violet disabled:opacity-60"
              />
            </div>
          )}
          <p aria-live="polite" className="mt-1 text-sm text-ember-2 empty:hidden">
            {validationError}
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-[7fr_3fr]">
            <div>
              <label className="font-mono text-xs uppercase tracking-[0.15em] text-text-2">
                Expires after
              </label>
              <div className="mt-2">
                <SegmentedControl
                  label="Expires after"
                  options={EXPIRY_SEGMENTS}
                  value={expiryMinutes}
                  onChange={setExpiryMinutes}
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div>
              <label className="font-mono text-xs uppercase tracking-[0.15em] text-text-2">
                Max views
              </label>
              <div className="mt-2">
                <Stepper
                  label="max views"
                  value={maxViews}
                  min={MAX_VIEWS_RANGE.min}
                  max={MAX_VIEWS_RANGE.max}
                  disabled={isSubmitting}
                  onChange={setMaxViews}
                />
              </div>
            </div>
          </div>

          <p aria-live="polite" className="mt-4 text-sm text-ember-2 empty:hidden">
            {submitError}
          </p>

          <div className="mt-6 flex flex-col gap-4 border-t border-border-soft pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-2 text-xs text-text-2">
              <LockIcon className="h-3.5 w-3.5 text-green" />
              Encrypted locally - {" "}
              <span className="font-medium text-text">the key never leaves this tab</span>
            </p>
            <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
              {isSubmitting && <Spinner />}
              {isSubmitting ? "Encrypting…" : "Encrypt & create link"}
              {!isSubmitting && <span aria-hidden="true">→</span>}
            </Button>
          </div>
        </Card>
      </form>

      <TrustSignals />
    </div>
  );
}
