/**
 * Client-side encryption for the zero-knowledge trust model.
 * See docs/plan/00-project-context.md#core-trust-model.
 *
 * SECURITY INVARIANT: the AES key (as CryptoKey, raw bytes, or its base64url
 * form) must never be logged, never be sent in any network request or query
 * string, and must never be persisted (localStorage/sessionStorage/cookies).
 * It exists only transiently in memory and in the URL fragment
 * (`#key=...`), which browsers never transmit to a server.
 */

const AES_ALGORITHM = "AES-GCM";
const AES_KEY_LENGTH_BITS = 256;
const IV_LENGTH_BYTES = 12; // 96-bit IV, the recommended size for AES-GCM
const SHARE_ROUTE_PREFIX = "/s";

// String.fromCharCode.apply is capped by the engine's max argument count, so
// large buffers (file secrets, up to ~5 MB) are converted in slices.
const BASE64_CHUNK_BYTES = 0x8000;

export type DecryptResult =
  | { ok: true; plaintext: string }
  | { ok: false; error: "decryption-failed" };

export type DecryptBytesResult =
  | { ok: true; bytes: Uint8Array }
  | { ok: false; error: "decryption-failed" };

function bufferToBase64(buffer: ArrayBuffer | Uint8Array): string {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  const chunks: string[] = [];
  for (let i = 0; i < bytes.length; i += BASE64_CHUNK_BYTES) {
    chunks.push(
      String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + BASE64_CHUNK_BYTES))),
    );
  }
  return btoa(chunks.join(""));
}

function base64ToBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

function toBase64Url(base64: string): string {
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(base64url: string): string {
  const base64 = base64url.replace(/-/g, "+").replace(/_/g, "/");
  const paddingLength = (4 - (base64.length % 4)) % 4;
  return base64 + "=".repeat(paddingLength);
}

/** Generates a random, extractable AES-256-GCM key. */
export function generateKey(): Promise<CryptoKey> {
  return crypto.subtle.generateKey({ name: AES_ALGORITHM, length: AES_KEY_LENGTH_BITS }, true, [
    "encrypt",
    "decrypt",
  ]);
}

/** Encrypts raw `bytes` with a fresh random IV. Both outputs are base64 (transport encoding for the JSON API body, not the URL-safe encoding used for the key). */
export async function encryptBytes(
  bytes: Uint8Array,
  key: CryptoKey,
): Promise<{ ciphertext: string; iv: string }> {
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH_BYTES));
  const ciphertextBuffer = await crypto.subtle.encrypt(
    { name: AES_ALGORITHM, iv },
    key,
    bytes as Uint8Array<ArrayBuffer>,
  );

  return {
    ciphertext: bufferToBase64(ciphertextBuffer),
    iv: bufferToBase64(iv),
  };
}

/** Encrypts `plaintext` (UTF-8) with a fresh random IV. See {@link encryptBytes}. */
export function encrypt(
  plaintext: string,
  key: CryptoKey,
): Promise<{ ciphertext: string; iv: string }> {
  return encryptBytes(new TextEncoder().encode(plaintext), key);
}

/**
 * Decrypts `ciphertext`/`iv` with `key` into raw bytes. Never throws — a wrong
 * key, tampered ciphertext, or malformed input all resolve to a typed failure
 * result so callers can render a clean "couldn't decrypt" state.
 */
export async function decryptBytes(
  ciphertext: string,
  iv: string,
  key: CryptoKey,
): Promise<DecryptBytesResult> {
  try {
    const ciphertextBuffer = base64ToBuffer(ciphertext);
    const ivBuffer = base64ToBuffer(iv);
    const plaintextBuffer = await crypto.subtle.decrypt(
      { name: AES_ALGORITHM, iv: new Uint8Array(ivBuffer) },
      key,
      ciphertextBuffer,
    );

    return { ok: true, bytes: new Uint8Array(plaintextBuffer) };
  } catch {
    return { ok: false, error: "decryption-failed" };
  }
}

/** Decrypts a text secret produced by {@link encrypt}. Never throws. */
export async function decrypt(
  ciphertext: string,
  iv: string,
  key: CryptoKey,
): Promise<DecryptResult> {
  const result = await decryptBytes(ciphertext, iv, key);
  return result.ok
    ? { ok: true, plaintext: new TextDecoder().decode(result.bytes) }
    : result;
}

/** Exports `key` as a URL-safe (base64url, unpadded) string for the `#key=` fragment. */
export async function exportKeyToBase64(key: CryptoKey): Promise<string> {
  const raw = await crypto.subtle.exportKey("raw", key);
  return toBase64Url(bufferToBase64(raw));
}

/** Reconstructs a CryptoKey from the base64url string produced by {@link exportKeyToBase64}. */
export function importKeyFromBase64(base64url: string): Promise<CryptoKey> {
  const raw = base64ToBuffer(fromBase64Url(base64url));
  return crypto.subtle.importKey("raw", raw, { name: AES_ALGORITHM }, true, [
    "encrypt",
    "decrypt",
  ]);
}

/**
 * Builds a share link with the key in the URL fragment. `origin` defaults to
 * the current page's origin in the browser; pass it explicitly in non-browser
 * contexts (e.g. tests, or building the link outside a component).
 */
export function buildShareLink(
  id: string,
  keyBase64: string,
  origin: string = typeof window !== "undefined" ? window.location.origin : "",
): string {
  return `${origin}${SHARE_ROUTE_PREFIX}/${encodeURIComponent(id)}#key=${keyBase64}`;
}

/**
 * Extracts the secret id and key from a share link. `url` defaults to the
 * current page's URL in the browser; pass it explicitly in non-browser
 * contexts (e.g. tests). Returns nulls for parts that can't be found.
 */
export function parseShareLink(
  url: string = typeof window !== "undefined" ? window.location.href : "",
): { id: string | null; key: string | null } {
  try {
    const parsed = new URL(url);
    const match = parsed.pathname.match(
      new RegExp(`^${SHARE_ROUTE_PREFIX}/([^/]+)/?$`),
    );
    const id = match ? decodeURIComponent(match[1]) : null;
    const key = new URLSearchParams(parsed.hash.replace(/^#/, "")).get("key");

    return { id, key };
  } catch {
    return { id: null, key: null };
  }
}
