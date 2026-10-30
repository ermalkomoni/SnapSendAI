/**
 * Binary envelope for file secrets. The file's name, MIME type and size are
 * packed together with its bytes and encrypted as one payload, so the server
 * never learns anything about the file beyond the (padded-by-GCM) ciphertext
 * length.
 *
 * Layout: [u32 big-endian header length][UTF-8 JSON header][raw file bytes]
 */

/** Mirrors the 5 MB file cap the backend sizes MaxFileCiphertextLength around. */
export const MAX_FILE_BYTES = 5 * 1024 * 1024;

const HEADER_LENGTH_BYTES = 4;
// The header only carries a name, a MIME type and a size — anything bigger is corrupt.
const MAX_HEADER_BYTES = 4096;
const MAX_NAME_LENGTH = 255;
const FALLBACK_MIME = "application/octet-stream";
const FALLBACK_NAME = "file";

/**
 * Raster formats safe to render inline from a blob: URL. SVG is deliberately
 * excluded (it can carry script), as is anything else that isn't a plain image.
 */
export const PREVIEWABLE_IMAGE_MIMES: ReadonlySet<string> = new Set([
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
  "image/avif",
]);

export interface FileHeader {
  name: string;
  mime: string;
  size: number;
}

export interface UnpackedFile extends FileHeader {
  data: Uint8Array;
}

/** Strips path separators and control characters, and caps the length. */
export function sanitizeFileName(name: string): string {
  const cleaned = name
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .replace(/[/\\]/g, "_")
    .trim()
    .slice(0, MAX_NAME_LENGTH);
  return cleaned.length > 0 ? cleaned : FALLBACK_NAME;
}

export function packFileBytes(header: FileHeader, data: Uint8Array): Uint8Array {
  const headerBytes = new TextEncoder().encode(
    JSON.stringify({
      name: sanitizeFileName(header.name),
      mime: header.mime || FALLBACK_MIME,
      size: data.length,
    }),
  );

  const envelope = new Uint8Array(HEADER_LENGTH_BYTES + headerBytes.length + data.length);
  new DataView(envelope.buffer).setUint32(0, headerBytes.length, false);
  envelope.set(headerBytes, HEADER_LENGTH_BYTES);
  envelope.set(data, HEADER_LENGTH_BYTES + headerBytes.length);
  return envelope;
}

export async function packFile(file: File): Promise<Uint8Array> {
  const data = new Uint8Array(await file.arrayBuffer());
  return packFileBytes({ name: file.name, mime: file.type, size: data.length }, data);
}

/** Parses an envelope produced by {@link packFile}. Returns null for anything malformed. */
export function unpackFile(envelope: Uint8Array): UnpackedFile | null {
  if (envelope.length < HEADER_LENGTH_BYTES) return null;

  const headerLength = new DataView(
    envelope.buffer,
    envelope.byteOffset,
    envelope.byteLength,
  ).getUint32(0, false);
  if (headerLength === 0 || headerLength > MAX_HEADER_BYTES) return null;

  const dataStart = HEADER_LENGTH_BYTES + headerLength;
  if (envelope.length < dataStart) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(
        envelope.subarray(HEADER_LENGTH_BYTES, dataStart),
      ),
    );
  } catch {
    return null;
  }

  if (typeof parsed !== "object" || parsed === null) return null;
  const { name, mime, size } = parsed as Record<string, unknown>;
  if (typeof name !== "string" || typeof mime !== "string" || typeof size !== "number") {
    return null;
  }

  const data = envelope.subarray(dataStart);
  if (data.length !== size) return null;

  return { name: sanitizeFileName(name), mime: mime || FALLBACK_MIME, size, data };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  // Number() drops a trailing ".0", so the limit reads "5 MB" rather than "5.0 MB".
  if (bytes < 1024 * 1024) return `${Number((bytes / 1024).toFixed(1))} KB`;
  return `${Number((bytes / (1024 * 1024)).toFixed(1))} MB`;
}
