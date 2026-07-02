# Phase F2 — Client-Side Crypto Module

**Depends on:** `00-project-context.md`, `07-scaffold.md`
**Goal:** Build and unit-test the encryption/decryption module in isolation, before wiring it into any real screen. This is the trust-critical part of the app — get it right and tested before building UI around it.

## Tasks

1. In `lib/crypto.ts`, implement using the browser's native Web Crypto API (`crypto.subtle`), no third-party crypto libraries:
   - `generateKey()` → returns a random AES-256-GCM key
   - `encrypt(plaintext, key)` → returns `{ ciphertext, iv }` (both base64-encoded for transport)
   - `decrypt(ciphertext, iv, key)` → returns plaintext
   - `exportKeyToBase64(key)` / `importKeyFromBase64(base64)` — for putting the key in/reading it from the URL fragment
2. Write unit tests: encrypt → decrypt round-trip returns the original plaintext; a wrong key fails decryption cleanly (doesn't throw an unhandled exception, returns a typed error/result).
3. Add a small helper for building/parsing the share link: `buildShareLink(id, keyBase64)` and `parseShareLink()` (extracts `id` from the path and `key` from `window.location.hash`).
4. Document in a code comment that the key must never be logged, sent in any request, or stored anywhere other than transiently in memory/the URL fragment.

## Out of scope for this phase
- No UI yet — this phase is the crypto module and its tests only
- No wiring into the create/view flows (F3, F4)

## Acceptance criteria
- Round-trip encrypt/decrypt tests pass
- Wrong-key decryption fails gracefully with a typed result, not a crash
- `buildShareLink`/`parseShareLink` correctly round-trip an id + key through a URL string
