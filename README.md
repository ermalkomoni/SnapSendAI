# SnapSend

A one-time secret sharing web app — similar in spirit to snappass, yopass, and onetimesecret — with a zero-knowledge trust model: **the server never has access to the plaintext secret.** All encryption and decryption happens client-side in the browser.

This is a portfolio project demonstrating a security-conscious design, a clean N-tier .NET backend, a modern Next.js frontend, Redis as a purpose-fit datastore, and Azure deployment.

## Status

🚧 Work in progress — built in small, sequential phases. See [`docs/plan/`](docs/plan) for the full plan and current phase.

## Trust model

1. Browser generates a random AES-256 key and IV.
2. Browser encrypts the secret locally using the Web Crypto API.
3. Browser sends only the ciphertext to the API — the key is never transmitted.
4. The API stores the ciphertext in Redis with a TTL matching the requested expiry.
5. The share link is `https://app/s/{id}#key={base64key}` — the `#key=` fragment never reaches any server.
6. The recipient's browser fetches the ciphertext, decrypts it locally, and displays it once.
7. The secret is destroyed atomically after the last permitted view, or when its TTL expires.

## Stack

- **Backend:** .NET 10 Web API, N-tier architecture (`Api` / `Services` / `Data` / `Domain`)
- **Storage:** Redis only — no relational database
- **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS
- **Encryption:** Web Crypto API (AES-256-GCM), entirely client-side
- **Hosting:** Frontend on Netlify, backend on Render (Docker)
- **Redis:** Upstash Redis (serverless, free tier)
- **CI/CD:** none needed — Render and Netlify both auto-deploy directly from GitHub on push to `main`

## Project structure

```
SnapSend/
├── src/
│   ├── SnapSend.Api/         Controllers, DI wiring, rate limiting, request validation
│   ├── SnapSend.Services/    Business logic (create / retrieve-and-burn / delete)
│   ├── SnapSend.Data/        IRedisSecretRepository + Redis implementation
│   └── SnapSend.Domain/      SecretEntry model, enums, DTOs
├── frontend/                 Next.js (App Router) frontend
├── docs/plan/                Phased build plan (living documentation)
└── SnapSend.sln
```

## Development

Requires the .NET 10 SDK and Docker.

**Run locally against the .NET host** (Redis via Docker, API via `dotnet run`):

```bash
docker compose up -d redis
dotnet build
dotnet run --project src/SnapSend.Api
```

**Run the full stack in containers** (frontend + API + Redis, one command):

```bash
docker compose up -d --build
```

This brings up all three services: Redis, the API at `http://localhost:8080` (Swagger at `/swagger` in Development), and the frontend at `http://localhost:3000`. The `api` service's Redis connection string, CORS origins, and rate-limit thresholds, as well as the frontend's API base URL, are all set via environment variables in `docker-compose.yml`.

**Frontend only, against the .NET host** (requires Node.js 20+):

```bash
cd frontend
cp .env.example .env.local   # adjust NEXT_PUBLIC_API_BASE_URL if needed
npm install
npm run dev
```

The app is then available at `http://localhost:3000`. `NEXT_PUBLIC_API_BASE_URL` in `.env.local` must point at wherever the backend is running (see `.env.example` for the two local options).

## Security notes

- **The encryption key is never sent to, or seen by, the server** — it only ever exists in the browser and in the URL fragment (`#key=...`), which browsers never transmit to any server.
- **Nothing sensitive is logged, by design, not by oversight.** The API never logs `ciphertext`, `iv`, or any part of an encryption key — not in application logs, not in default ASP.NET Core request logging, not in validation error messages. Validation failures report field *names* only (e.g. "ExpiryMinutes is invalid"), never field *values*. If you add logging/telemetry later, keep it that way.
- `POST /api/secrets` is rate-limited per client IP (fixed window, configurable via `RateLimiting` in `appsettings.json`) and has a request body size cap enforced at the Kestrel level (defense in depth on top of the per-field validation caps).
- CORS is deny-by-default and only allows explicitly configured origins (`Cors:AllowedOrigins` in `appsettings.json`) — no wildcard is ever used.

## Known limitations

- **Link-preview bots can still burn a secret.** The view screen never fetches/decrypts on page load — it requires an explicit "Click to reveal" — which stops accidental burns from simple reloads. It does *not* stop a messaging app's link-preview crawler from following the link and consuming the one-time view if that crawler executes JavaScript and clicks through, or otherwise triggers navigation-driven fetches. Fully defeating preview bots (e.g. requiring a POST-only reveal action, or a captcha) is intentionally out of scope for this portfolio project.

## Deployment

The live app runs entirely on free tiers — no paid resource exists anywhere:

- **Frontend:** [Netlify](https://netlify.com) free tier, auto-deploys from GitHub on push to `main`.
- **Backend:** [Render](https://render.com) free web service, built from the repo's Dockerfile via [`render.yaml`](render.yaml), auto-deploys from GitHub on push to `main`. Spins down after 15 minutes idle (~30-60s cold start on the next request) — a known free-tier trade-off, not a bug.
- **Redis:** [Upstash Redis](https://upstash.com) free tier — **10,000 commands/day**, permanently free (not a trial).

No CI pipeline is needed — Render and Netlify both watch the GitHub repo directly. Full
click-through setup steps live in [`docs/deployment.md`](docs/deployment.md).

## Documentation

The full phased build plan lives in [`docs/plan/`](docs/plan), starting with [`00-project-context.md`](docs/plan/00-project-context.md).
