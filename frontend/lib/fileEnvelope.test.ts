import { describe, expect, it } from "vitest";
import { decryptBytes, encryptBytes, generateKey } from "./crypto";
import { MAX_FILE_CIPHERTEXT_LENGTH } from "./api";
import { MAX_FILE_BYTES, packFileBytes, sanitizeFileName, unpackFile } from "./fileEnvelope";

function randomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length);
  // getRandomValues is capped at 65,536 bytes per call.
  for (let i = 0; i < length; i += 65_536) {
    crypto.getRandomValues(bytes.subarray(i, Math.min(i + 65_536, length)));
  }
  return bytes;
}

describe("packFileBytes/unpackFile", () => {
  it("round-trips name, mime, size and bytes", () => {
    const data = randomBytes(1024);
    const envelope = packFileBytes({ name: "photo.png", mime: "image/png", size: 0 }, data);

    const unpacked = unpackFile(envelope);

    expect(unpacked).not.toBeNull();
    expect(unpacked!.name).toBe("photo.png");
    expect(unpacked!.mime).toBe("image/png");
    expect(unpacked!.size).toBe(1024);
    expect(unpacked!.data).toEqual(data);
  });

  it("round-trips unicode file names", () => {
    const envelope = packFileBytes(
      { name: "秘密 — résumé 🔒.pdf", mime: "application/pdf", size: 0 },
      new Uint8Array([1, 2, 3]),
    );

    expect(unpackFile(envelope)?.name).toBe("秘密 — résumé 🔒.pdf");
  });

  it("falls back to octet-stream when the browser reports no MIME type", () => {
    const envelope = packFileBytes({ name: "x", mime: "", size: 0 }, new Uint8Array([1]));

    expect(unpackFile(envelope)?.mime).toBe("application/octet-stream");
  });

  it("rejects truncated envelopes", () => {
    const envelope = packFileBytes({ name: "a.txt", mime: "text/plain", size: 0 }, randomBytes(64));

    expect(unpackFile(envelope.subarray(0, 3))).toBeNull();
    expect(unpackFile(envelope.subarray(0, 10))).toBeNull();
    expect(unpackFile(envelope.subarray(0, envelope.length - 1))).toBeNull();
  });

  it("rejects an oversized or garbage header", () => {
    const huge = new Uint8Array(8);
    new DataView(huge.buffer).setUint32(0, 1_000_000, false);
    expect(unpackFile(huge)).toBeNull();

    const garbage = new Uint8Array([0, 0, 0, 3, 0xff, 0xfe, 0xfd]);
    expect(unpackFile(garbage)).toBeNull();
  });
});

describe("sanitizeFileName", () => {
  it("strips path separators and control characters", () => {
    expect(sanitizeFileName("../../etc/passwd")).toBe(".._.._etc_passwd");
    expect(sanitizeFileName("a\u0000b\nc.txt")).toBe("abc.txt");
    expect(sanitizeFileName("   ")).toBe("file");
  });
});

describe("encrypted file envelope", () => {
  it("encrypts and decrypts a max-size file within the backend ciphertext cap", async () => {
    const key = await generateKey();
    const data = randomBytes(MAX_FILE_BYTES);
    const envelope = packFileBytes(
      { name: "a".repeat(255), mime: "application/octet-stream", size: 0 },
      data,
    );

    const { ciphertext, iv } = await encryptBytes(envelope, key);
    expect(ciphertext.length).toBeLessThanOrEqual(MAX_FILE_CIPHERTEXT_LENGTH);

    const result = await decryptBytes(ciphertext, iv, key);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const unpacked = unpackFile(result.bytes);
    expect(unpacked?.size).toBe(MAX_FILE_BYTES);
    // Buffer.compare instead of toEqual: deep-equality over 5M elements takes a minute.
    expect(Buffer.compare(unpacked!.data, data)).toBe(0);
  }, 15_000);

  it("fails cleanly with the wrong key", async () => {
    const envelope = packFileBytes({ name: "a", mime: "", size: 0 }, randomBytes(32));
    const { ciphertext, iv } = await encryptBytes(envelope, await generateKey());

    expect(await decryptBytes(ciphertext, iv, await generateKey())).toEqual({
      ok: false,
      error: "decryption-failed",
    });
  });
});
