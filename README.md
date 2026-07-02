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
- **Hosting:** Azure Container Apps, Azure Cache for Redis
- **CI/CD:** GitHub Actions → Azure Container Registry → Azure Container Apps

## Project structure

```
SnapSend/
├── src/
│   ├── SnapSend.Api/         Controllers, DI wiring, rate limiting, request validation
│   ├── SnapSend.Services/    Business logic (create / retrieve-and-burn / delete)
│   ├── SnapSend.Data/        IRedisSecretRepository + Redis implementation
│   └── SnapSend.Domain/      SecretEntry model, enums, DTOs
├── docs/plan/                Phased build plan (living documentation)
└── SnapSend.sln
```

## Development

Requires the .NET 10 SDK and Docker (for local Redis).

```bash
dotnet build
dotnet run --project src/SnapSend.Api
```

More setup instructions (Docker Compose for Redis, frontend, etc.) will be added as the corresponding phases land.

## Documentation

The full phased build plan lives in [`docs/plan/`](docs/plan), starting with [`00-project-context.md`](docs/plan/00-project-context.md).
