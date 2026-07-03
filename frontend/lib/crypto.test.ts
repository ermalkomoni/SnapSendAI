import { describe, expect, it } from "vitest";
import {
  buildShareLink,
  decrypt,
  encrypt,
  exportKeyToBase64,
  generateKey,
  importKeyFromBase64,
  parseShareLink,
} from "./crypto";

describe("encrypt/decrypt round-trip", () => {
  it("decrypts back to the original plaintext with the correct key", async () => {
    const key = await generateKey();
    const plaintext = "the launch codes are 00000000";

    const { ciphertext, iv } = await encrypt(plaintext, key);
    const result = await decrypt(ciphertext, iv, key);

    expect(result).toEqual({ ok: true, plaintext });
  });

  it("produces a different iv/ciphertext on every call", async () => {
    const key = await generateKey();
    const first = await encrypt("same message", key);
    const second = await encrypt("same message", key);

    expect(first.iv).not.toEqual(second.iv);
    expect(first.ciphertext).not.toEqual(second.ciphertext);
  });

  it("round-trips unicode plaintext", async () => {
    const key = await generateKey();
    const plaintext = "🔒 sécret with ünïcödé — 秘密";

    const { ciphertext, iv } = await encrypt(plaintext, key);
    const result = await decrypt(ciphertext, iv, key);

    expect(result).toEqual({ ok: true, plaintext });
  });
});

describe("decrypt failure handling", () => {
  it("fails gracefully with a typed result when the key is wrong", async () => {
    const key = await generateKey();
    const wrongKey = await generateKey();

    const { ciphertext, iv } = await encrypt("top secret", key);
    const result = await decrypt(ciphertext, iv, wrongKey);

    expect(result).toEqual({ ok: false, error: "decryption-failed" });
  });

  it("fails gracefully with a typed result when the ciphertext is corrupted", async () => {
    const key = await generateKey();
    const { ciphertext, iv } = await encrypt("top secret", key);
    const corrupted = ciphertext.slice(0, -4) + "abcd";

    const result = await decrypt(corrupted, iv, key);

    expect(result.ok).toBe(false);
  });

  it("fails gracefully with a typed result on malformed base64 input", async () => {
    const key = await generateKey();

    const result = await decrypt("not-valid-base64!!", "also-not-valid!!", key);

    expect(result).toEqual({ ok: false, error: "decryption-failed" });
  });
});

describe("key export/import", () => {
  it("round-trips a key through base64url so it can decrypt what the original key encrypted", async () => {
    const key = await generateKey();
    const exported = await exportKeyToBase64(key);
    const imported = await importKeyFromBase64(exported);

    const { ciphertext, iv } = await encrypt("re-imported key check", key);
    const result = await decrypt(ciphertext, iv, imported);

    expect(result).toEqual({ ok: true, plaintext: "re-imported key check" });
  });

  it("produces a URL-safe string with no padding characters", async () => {
    const key = await generateKey();
    const exported = await exportKeyToBase64(key);

    expect(exported).not.toMatch(/[+/=]/);
  });
});

describe("share link build/parse round-trip", () => {
  it("extracts the same id and key that were used to build the link", () => {
    const id = "abc123XYZ";
    const keyBase64 = "s0meFakeUrlSafeKey_-value";

    const link = buildShareLink(id, keyBase64, "https://snapsend.example");
    const parsed = parseShareLink(link);

    expect(parsed).toEqual({ id, key: keyBase64 });
  });

  it("url-encodes ids with special characters when building, and decodes them back when parsing", () => {
    const id = "id with spaces";
    const keyBase64 = "key123";

    const link = buildShareLink(id, keyBase64, "https://snapsend.example");
    const parsed = parseShareLink(link);

    expect(parsed.id).toBe(id);
  });

  it("returns nulls for a url with no matching path or key", () => {
    const parsed = parseShareLink("https://snapsend.example/some/other/path");

    expect(parsed).toEqual({ id: null, key: null });
  });

  it("returns nulls for a completely invalid url", () => {
    const parsed = parseShareLink("not a url");

    expect(parsed).toEqual({ id: null, key: null });
  });
});
