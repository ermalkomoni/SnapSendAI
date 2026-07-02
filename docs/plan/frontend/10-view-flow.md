# Phase F4 — View-Secret & Burn Flow

**Depends on:** `00-project-context.md`, phases F1–F3
**Goal:** Build the recipient-facing journey: opening a link, decrypting locally, viewing the secret once, and seeing it "burn."

## Tasks

1. Build the view screen (`app/s/[id]/page.tsx`):
   - On load, parse the `id` from the path and the `key` from the URL fragment (via the F2 helper) — the fragment must be read client-side only (this route should not be statically/server-rendered in a way that requires the fragment server-side, since the server never sees it)
   - GET the ciphertext/iv from the backend using `id`
   - Decrypt locally using the fragment key
   - Display the plaintext with a clear one-time warning before reveal (e.g. a "Click to reveal — this can only be viewed once" gate, rather than auto-displaying on page load, so an accidental page reload/link preview bot doesn't burn it unintentionally)
2. Build the burn animation: after the secret is revealed and the view is consumed, show a visual "destroyed" transition (e.g. a shred/dissolve/fade effect) confirming the secret is gone.
3. Build the "not available" state for: expired, already viewed/burned, or invalid ID — a single unified message is fine (don't distinguish these cases to the viewer, to avoid leaking information about timing/state).
4. Handle the decryption-failure case (e.g. malformed or missing key in the fragment) with a clear, distinct error message from the "not available" case.

## Out of scope for this phase
- Visual polish/dark mode (F5)
- Any link-preview-bot mitigation beyond the reveal-gate above (note it as a known limitation in the README, not something to over-engineer here)

## Acceptance criteria
- Opening a valid link once successfully decrypts and displays the secret
- Opening the same link a second time (when max views = 1) shows the "not available" state, not the secret
- A link with a stripped/invalid fragment shows a decryption error, not a crash
- The burn animation plays after a successful final view
