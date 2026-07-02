# Phase F3 — Create-Secret Flow

**Depends on:** `00-project-context.md`, `07-scaffold.md`, `08-crypto.md`
**Goal:** Build the full "create a secret" user journey end-to-end against the real backend.

## Tasks

1. Build the create screen (`app/page.tsx`):
   - Textarea for the secret
   - Expiry selector (5 min / 1 hr / 1 day / 1 week)
   - Max views selector (default: burn after 1st view)
   - Submit button
2. Wire the submit flow: generate key → encrypt locally → POST ciphertext/iv/expiry/maxViews to the backend via the API client from F1 → receive `id` + `deleteToken`.
3. Build the "link generated" result screen/state:
   - Display the full share link (`/s/{id}#key=...`)
   - Copy-to-clipboard button with a visual confirmation (e.g. brief "Copied!" state)
   - QR code rendering of the share link (client-side library, e.g. `qrcode.react`)
   - Display the separate delete link/token with a clear explanation that this lets the sender revoke the secret early, and that it's different from the share link
4. Add basic client-side validation (non-empty secret, reasonable max length matching the backend's cap from B3) with inline error messaging.
5. Handle API failure states (network error, rate-limited 429, validation 400) with clear user-facing messages.

## Out of scope for this phase
- View/burn flow (F4)
- Dark mode / final visual polish (F5) — functional styling is fine, doesn't need to be pixel-perfect yet

## Acceptance criteria
- A secret created through the UI is verifiably encrypted client-side (confirm via browser devtools network tab that only ciphertext/iv are sent, never plaintext or the key)
- The generated link, when its fragment is stripped, cannot be used to derive the plaintext from the API response alone
- QR code renders and correctly encodes the full share link including the fragment
- Copy-to-clipboard works and gives visible feedback
