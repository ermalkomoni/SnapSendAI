# Phase B2 — Redis Integration & Repository Layer

**Depends on:** `00-project-context.md`, `01-scaffold.md` (must be complete)
**Goal:** Get Redis wired into the app and build the repository layer that later phases will use. No API endpoints exposing this yet — this phase is purely the data layer.

## Tasks

1. Add a Redis client package to `SnapSend.Data` (e.g. `StackExchange.Redis`).
2. Add a local Redis instance for development via `docker-compose.yml` at the solution root (Redis only, no other services yet).
3. In `SnapSend.Domain`, define:
   - `SecretEntry` model: `Id`, `Ciphertext`, `Iv`, `MaxViews`, `ViewsRemaining`, `DeleteToken`, `CreatedAt`
   - Keep it a plain model — no EF Core, no ORM. This is a Redis-backed value object.
4. In `SnapSend.Data`, define:
   - `IRedisSecretRepository` interface with methods: `CreateAsync`, `TryGetAndDecrementAsync` (atomic burn), `DeleteAsync`
   - Concrete `RedisSecretRepository` implementation using `StackExchange.Redis`
   - Store the `SecretEntry` as a Redis hash or JSON string under a key like `secret:{id}`, and set the Redis key TTL to match the requested expiry at creation time
5. Register the Redis connection and repository in DI (`Api/Program.cs`), reading the connection string from configuration.
6. Write a minimal integration test (or a temporary throwaway console check) confirming: write a `SecretEntry` to Redis, read it back, confirm TTL is set.

## Important note for this phase
Do **not** implement the atomic burn-on-read Lua script logic yet — that's Phase B4. For this phase, `TryGetAndDecrementAsync` can exist as an interface method stub or a naive (non-atomic) implementation; it will be replaced in B4.

## Out of scope for this phase
- No API controllers/endpoints yet
- No rate limiting
- No atomic Lua script yet (comes in B4)

## Acceptance criteria
- `docker-compose up` brings up a local Redis the app can connect to
- App starts successfully and connects to Redis on boot (fail fast if it can't connect)
- A `SecretEntry` written via the repository is retrievable and has the correct Redis TTL set
