# SnapSend — Claude Code Context

> Handoff doc for continuing work in Claude Code. Backend and frontend tracks are **complete**. Only deployment (Phase 12) remains.

Read first: `docs/plan/00-project-context.md` and `docs/plan/GUIDELINE.md`.

---

## What SnapSend is

Zero-knowledge one-time secret sharing. The server **never** sees plaintext — encryption/decryption is client-side (Web Crypto API, AES-256-GCM). Share link format: `/s/{id}#key={base64urlKey}` — the `#key=` fragment never hits the server.

---

## Current status

| Track | Phases | Status |
|-------|--------|--------|
| Backend (B1–B6) | `docs/plan/backend/01-scaffold.md` … `06-dockerize.md` | ✅ Done |
| Frontend (F1–F5) | `docs/plan/frontend/07-scaffold.md` … `11-polish.md` | ✅ Done |
| Deployment | `docs/plan/deployment/12-azure-deploy.md` | ⏳ Not started |

**Repo:** `C:\Users\Lenovo\source\repos\SnapSend`  
**Remote:** `https://github.com/ermalkomoni/SnapSendAI.git`

---

## Backend (built in prior session)

**Stack:** .NET 10 Web API, N-tier (`SnapSend.Api` → `Services` → `Data` → `Domain`), Redis only.

**Endpoints:**
- `POST /api/secrets` — create (ciphertext + iv + expiry + maxViews)
- `GET /api/secrets/{id}` — fetch + atomic burn-on-read (Lua script)
- `DELETE /api/secrets/{id}?token=` — early delete via delete token

**Also in place:** rate limiting on create, request size caps, security headers, deny-by-default CORS, validation via ProblemDetails.

**Key commits:**
```
5a08af7 Init SnapSend repo and backend scaffold (Phase B1)
82d02fa adding Redis functionality (B2)
68aafeb adding new endpoints (B3)
10aaf86 Add atomic Redis Lua script for burn-on-read (B4)
e3174e5 Add rate limiting, request size caps, and security headers (B5)
3b09ff6 Dockerize the backend (B6)
```

---

## Frontend (built in this session)

**Stack:** Next.js 16 (App Router), TypeScript, Tailwind CSS, Vitest.

**Structure:**
```
frontend/
├── app/              page.tsx (create), s/[id]/page.tsx (view)
├── components/       CreateSecretForm, ViewSecret, CopyButton, ThemeToggle, Spinner
├── lib/              api.ts, crypto.ts, crypto.test.ts, useHasMounted.ts
└── Dockerfile        multi-stage, standalone output
```

**Features:**
- Create secret → encrypt client-side → share link + QR + copy + delete-now
- View secret → click-to-reveal gate (GET only on click, not page load) → decrypt → burn animation
- Remembers dead links in `localStorage` (`snapsend:outcome:{id}`) so reopening skips the gate
- Auto-copy plaintext on reveal + icon-only copy button on revealed secret
- Light/dark theme toggle (persisted), spinners, responsive layout, a11y basics

**Key commits:**
```
4099067 Scaffold Next.js frontend (Phase F1)
383be11 Add client-side crypto module (Phase F2)
dd3769d Build create-secret flow end-to-end (Phase F3)
c5af3e0 Build view-secret and burn flow (Phase F4)
2b3b68f Polish frontend and dockerize full stack (Phase F5)
```

---

## Running locally

**Full stack (recommended):**
```bash
docker compose up -d --build
```
- Frontend: http://localhost:3000
- API: http://localhost:8080 (Swagger at `/swagger` in Development)
- Redis: localhost:6379

**Frontend dev only** (needs Node 20+):
```bash
cd frontend
cp .env.example .env.local   # default: http://localhost:5074 for dotnet run
npm install && npm run dev
```

**API dev only:**
```bash
docker compose up -d redis
dotnet run --project src/SnapSend.Api   # http://localhost:5074
```

> **Port conflict:** Docker frontend and `npm run dev` both bind host port 3000 — run one at a time.

---

## Important decisions (don't undo without asking)

1. **GET on reveal only** — prevents accidental burns from page reloads; link-preview bots are a known limitation (documented in README).
2. **Encryption key in URL fragment only** — never in API requests or logs.
3. **Expiry options:** 5 min / 1 hr / 1 day / 1 week (backend validates 5 min minimum).
4. **Vitest** for frontend crypto unit tests (`npm run test` in `frontend/`).
5. **CORS** allows `http://localhost:3000` only (configured in `docker-compose.yml` and `appsettings.json`).

---

## What's next

Phase 12 — Azure deployment (`docs/plan/deployment/12-azure-deploy.md`):
- GitHub Actions CI/CD
- Azure Container Registry + Container Apps
- Azure Cache for Redis (or sidecar)

---

## Rules for continuing

1. One phase at a time — read the phase file before implementing.
2. Verify acceptance criteria before marking done.
3. Respect "Out of scope" sections.
4. Only commit when explicitly asked.
5. Do not touch backend unless frontend genuinely needs it (flag first).
