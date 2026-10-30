"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MAX_FILE_BYTES, PREVIEWABLE_IMAGE_MIMES, formatBytes } from "@/lib/fileEnvelope";
import { FileCard } from "@/components/FileCard";
import { LockIcon, UploadIcon, XIcon } from "@/components/icons";

interface FileDropzoneProps {
  file: File | null;
  onChange: (file: File | null) => void;
  /** Reports a too-large file (or null once a valid one is picked) so the form can show it. */
  onError: (message: string | null) => void;
  disabled?: boolean;
}

export function FileDropzone({ file, onChange, onError, disabled }: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Local-only thumbnail of the sender's own image; never leaves this tab.
  const thumbnailUrl = useMemo(
    () => (file && PREVIEWABLE_IMAGE_MIMES.has(file.type) ? URL.createObjectURL(file) : undefined),
    [file],
  );
  useEffect(() => () => {
    if (thumbnailUrl) URL.revokeObjectURL(thumbnailUrl);
  }, [thumbnailUrl]);

  function accept(candidate: File | undefined) {
    if (!candidate) return;
    if (candidate.size > MAX_FILE_BYTES) {
      onError(`That file is too large. Files can be at most ${formatBytes(MAX_FILE_BYTES)}.`);
      return;
    }
    if (candidate.size === 0) {
      onError("That file is empty.");
      return;
    }
    onError(null);
    onChange(candidate);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    accept(e.dataTransfer.files[0]);
  }

  function handleClear() {
    onChange(null);
    onError(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  if (file) {
    return (
      <div className="animate-fade-in space-y-2">
        <FileCard
          name={file.name}
          size={file.size}
          mime={file.type}
          thumbnailUrl={thumbnailUrl}
          action={
            <button
              type="button"
              onClick={handleClear}
              disabled={disabled}
              aria-label="Remove file"
              title="Remove file"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-text-2 transition-colors hover:bg-ember-2/10 hover:text-ember-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet disabled:cursor-not-allowed disabled:opacity-50"
            >
              <XIcon />
            </button>
          }
        />
        <p className="flex items-center gap-1.5 text-xs text-text-3">
          <LockIcon className="h-3.5 w-3.5 text-green" />
          File name and contents will be encrypted together before upload.
        </p>
      </div>
    );
  }

  return (
    <label
      htmlFor="secret-file"
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`group relative flex h-[122px] cursor-pointer flex-col items-center justify-center gap-2.5 overflow-hidden rounded-btn border-2 border-dashed px-4 text-center transition-all duration-200 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-violet ${
        isDragging
          ? "scale-[1.01] border-violet bg-violet/10"
          : "border-border bg-inset hover:border-violet/50 hover:bg-violet/[0.04]"
      } ${disabled ? "pointer-events-none opacity-60" : ""}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 left-1/2 h-32 w-48 -translate-x-1/2 rounded-full bg-violet/20 opacity-0 blur-3xl transition-opacity duration-300 group-hover:opacity-100"
      />
      <span
        className={`relative flex h-10 w-10 items-center justify-center rounded-[12px] bg-gradient-to-br from-violet to-indigo-500 text-white shadow-[0_8px_24px_-8px_rgba(139,92,246,0.9)] transition-transform duration-300 ${
          isDragging ? "-translate-y-1 scale-110" : "group-hover:-translate-y-0.5"
        }`}
      >
        <UploadIcon className="h-5 w-5" />
      </span>
      <span className="relative">
        <span className="block text-sm font-semibold text-text">
          {isDragging ? "Drop to attach" : "Drop a file here, or click to browse"}
        </span>
        <span className="mt-1 block text-xs text-text-3">
          Images, PDFs, documents, archives
        </span>
      </span>
      <input
        ref={inputRef}
        id="secret-file"
        type="file"
        className="sr-only"
        disabled={disabled}
        onChange={(e) => accept(e.target.files?.[0])}
      />
    </label>
  );
}
