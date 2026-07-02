# Phase F5 — Polish & Responsiveness

**Depends on:** `00-project-context.md`, phases F1–F4 (full app functionally complete)
**Goal:** Take the functionally-complete app and make it feel like a finished product. This is the last frontend phase before Dockerizing and deploying.

## Tasks

1. Dark mode: theme toggle (or auto based on system preference), applied consistently across create and view screens.
2. Loading states: skeleton/spinner during API calls (create, fetch-and-decrypt) instead of blank screens.
3. Responsive layout: verify create and view screens work well on mobile widths (this matters — the QR code flow implies someone will often be opening the link on a phone).
4. Empty/edge states reviewed for tone and clarity: rate-limited, network error, invalid link, decryption failure.
5. Accessibility pass: form labels, focus states, sufficient color contrast in both themes.
6. Final visual pass on the burn animation and copy-to-clipboard feedback — these are the two "delight" moments in the app, worth the extra attention.
7. Dockerize the frontend (multi-stage `Dockerfile`, add to `docker-compose.yml` alongside the backend and Redis from B6) so the full stack runs with one command locally.

## Out of scope for this phase
- Any new features — this phase is refinement only
- Azure-specific deployment (next phase, in `deployment/`)

## Acceptance criteria
- Full app usable and visually coherent on both desktop and mobile widths
- Dark/light mode both look intentional, not default-Tailwind
- `docker-compose up` at the solution root brings up frontend + backend + Redis together, and the full create → share → view → burn flow works against the fully containerized stack

---

**Frontend track complete.** The full application is now functionally and visually done, and runs locally via Docker Compose. The remaining phase is deployment.
