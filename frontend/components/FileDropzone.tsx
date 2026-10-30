"use client";

import { useRef, useState } from "react";
import { MAX_FILE_BYTES, formatBytes } from "@/lib/fileEnvelope";
import { FileIcon, UploadIcon, XIcon } from "@/components/icons";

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
      <div className="flex items-center gap-3 rounded-btn border border-border-soft bg-inset px-3 py-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-violet/15 text-violet">
          <FileIcon className="h-4.5 w-4.5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-mono text-sm text-text">{file.name}</p>
          <p className="text-xs text-text-3">{formatBytes(file.size)}</p>
        </div>
        <button
          type="button"
          onClick={handleClear}
          disabled={disabled}
          aria-label="Remove file"
          className="rounded-[8px] p-1.5 text-text-2 transition-colors hover:bg-border-soft hover:text-text disabled:cursor-not-allowed disabled:opacity-50"
        >
          <XIcon className="h-4 w-4" />
        </button>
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
      className={`flex min-h-[148px] cursor-pointer flex-col items-center justify-center gap-2 rounded-btn border border-dashed px-4 py-6 text-center transition-colors ${
        isDragging
          ? "border-violet bg-violet/10"
          : "border-border bg-inset hover:border-violet/60"
      } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
    >
      <UploadIcon className="h-5 w-5 text-violet" />
      <span className="text-sm text-text">
        Drop a file here or <span className="text-violet underline">browse</span>
      </span>
      <span className="text-xs text-text-3">
        Any file type, up to {formatBytes(MAX_FILE_BYTES)}. Name and contents are encrypted.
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
