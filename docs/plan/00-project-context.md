# Project Context: One-Time Secret Sharing App

> This document is the single source of truth for the project's purpose, architecture, and constraints. Read this first, before starting any phase. Every phase file assumes this context is already known.

## What we're building

A one-time secret sharing web app, similar in spirit to snappass, yopass, and onetimesecret, but with a stronger security model: **the server never has access to the plaintext secret, ever.** All encryption/decryption happens in the user's browser. The server only stores and serves an opaque encrypted blob that it cannot read.

This is a **portfolio project**, not a production system. It should be clean, well-architected, and something we can talk through confidently in an interview, but it does not need production-grade concerns like multi-region failover, user accounts, or compliance tooling.

## Why this project (for context, not for the AI to act on — background only)

Demonstrates: security-conscious design, clean N-tier .NET backend, modern Next.js frontend, Redis as a purpose-fit datastore (not just "the DB we always use"), and Azure deployment experience.

## Core trust model

1. Browser generates a random AES-256 key and IV.
2. Browser encrypts the secret locally using the Web Crypto API.
3. Browser sends only the ciphertext to the API. The key is never transmitted.
4. The API stores the ciphertext in Redis with a TTL matching the requested expiry.
5. The share link is built as `https://app/s/{id}#key={base64key}`. The `#key=` fragment is never sent to any server by the browser — this is a hard guarantee of the URL spec, not an app-level choice.
6. The recipient's browser fetches the ciphertext by `{id}`, decrypts it locally using the fragment key, and displays it once.
7. The secret is destroyed atomically after the last permitted view, or when its TTL expires — whichever comes first.

## Stack

- **Backend:** .NET 10 Web API, N-Tier architecture (Api / Services / Data / Domain — no CQRS/MediatR, intentionally simple)
- **Storage:** Redis only. No relational database. Redis's native TTL and atomic operations (Lua scripts / transactions) are used to solve expiry and race-safe "burn on read" without any cron/background worker.
- **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS
- **Encryption:** Web Crypto API (`AES-256-GCM`), entirely client-side, no third-party crypto library
- **Hosting:** Azure Container Apps (both frontend and backend), Azure Cache for Redis (or a Redis sidecar container for cost savings in the demo environment)
- **CI/CD:** GitHub Actions → Azure Container Registry → Azure Container Apps

## Backend project structure

```
SnapSend.Api/            Controllers/Minimal API endpoints, rate limiting, request validation, DI wiring
SnapSend.Services/       SecretService: business logic for create / retrieve-and-burn / delete
SnapSend.Data/           IRedisSecretRepository + Redis implementation
SnapSend.Domain/         SecretEntry model, enums, DTOs
```

## API contract (final, do not deviate without updating this doc)

```
POST /api/secrets
  Body: { ciphertext: string, iv: string, expiryMinutes: number, maxViews: number }
  Response: { id: string, deleteToken: string }

GET /api/secrets/{id}
  Response: { ciphertext: string, iv: string, viewsRemaining: number }
  Side effect: atomically decrements views; deletes entry if this was the last view
  404 if not found / expired / already burned

DELETE /api/secrets/{id}?token={deleteToken}
  Response: 204 No Content
```

The encryption key is **never** part of any request body, query string, or server log. It exists only in the URL fragment on the client.

## Feature scope

### In scope for v1
- Client-side AES-256-GCM encryption/decryption
- Configurable expiry: 10 min / 1 hr / 1 day / 1 week
- Configurable max views (default: burn after 1st view), atomic race-safe burn
- Manual "delete now" via a separate delete token
- Shareable link with key in URL fragment
- QR code for the share link
- Burn animation on final view
- "Secret not found / already viewed / expired" state
- Per-IP rate limiting on the create endpoint
- Dark mode, copy-to-clipboard, responsive layout

### Explicitly deferred (design for it, don't build it)
- File/attachment support, the Redis schema and API contract should allow adding a `type: "file"` variant later without a breaking change, but no upload/download logic ships in v1.

### Explicitly out of scope, permanently
- User accounts / authentication
- Secret history, analytics, or audit logs (this would undermine the entire zero-knowledge premise)
- Multi-tenancy

## Development approach

The project is built in small, sequential phases, not all at once. **Backend is fully built first; frontend starts only after the backend phases are complete.** Each phase has its own file with a scoped task list and acceptance criteria. See `GUIDELINE.md` for how to use these phase files with Claude Code.
