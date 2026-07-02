# Phase F1 — Frontend Scaffold

**Depends on:** `00-project-context.md`, all of `backend/` (B1–B6 must be complete and the API running)
**Goal:** Stand up the Next.js app with the project structure and confirm it can talk to the running backend. No real feature screens yet.

## Tasks

1. Create a new Next.js app (App Router, TypeScript, Tailwind CSS enabled).
2. Set up the base folder structure:
   - `app/` — routes (`/` create screen, `/s/[id]` view screen — stubbed for now)
   - `lib/` — API client, crypto helpers (crypto comes in F2)
   - `components/` — shared UI components
3. Add an `.env.local` with the backend API base URL, and read it via Next.js env config (not hardcoded).
4. Build a minimal typed API client in `lib/api.ts` wrapping the three backend endpoints (create/get/delete) — just the fetch wrappers and types, no UI wiring yet.
5. Confirm the frontend dev server can successfully call `GET /health` on the backend (temporary check, can be removed after — the point is confirming CORS and connectivity work end-to-end before building real screens).
6. Set up base Tailwind theme (colors, fonts) — doesn't need to be final, just not default-Tailwind-boilerplate looking.

## Out of scope for this phase
- No encryption logic yet (F2)
- No real create/view flows yet (F3, F4)

## Acceptance criteria
- `npm run dev` starts cleanly
- Frontend successfully reaches the backend's `/health` endpoint with no CORS errors
- Folder structure matches the plan above
