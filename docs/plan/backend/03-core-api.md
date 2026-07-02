# Phase B3 — Core Secret Endpoints

**Depends on:** `00-project-context.md`, `01-scaffold.md`, `02-redis-repository.md` (must be complete)
**Goal:** Implement the three API endpoints from the contract in the context doc, using the repository layer from B2. This phase makes the API functionally complete (though not yet race-safe or hardened — that's B4 and B5).

## Tasks

1. In `SnapSend.Services`, create `SecretService` with methods matching the API contract:
   - `CreateSecretAsync(ciphertext, iv, expiryMinutes, maxViews)` → returns `(id, deleteToken)`
   - `GetSecretAsync(id)` → returns ciphertext/iv/viewsRemaining, or null if not found
   - `DeleteSecretAsync(id, deleteToken)` → validates token, deletes if match
2. In `SnapSend.Api`, implement the three endpoints per the contract in `00-project-context.md`:
   - `POST /api/secrets`
   - `GET /api/secrets/{id}`
   - `DELETE /api/secrets/{id}?token={deleteToken}`
3. Add request validation:
   - `expiryMinutes` must be one of the allowed values (5, 60, 1440, 10080)
   - `maxViews` must be a positive integer within a sane cap (e.g. 1–10)
   - `ciphertext`/`iv` must be non-empty and within a reasonable max length (define a size cap, e.g. 100 KB, to prevent abuse — this app is text-secrets only in v1)
4. Return proper HTTP status codes: `201 Created` on create, `200 OK` on successful get, `404 Not Found` for missing/expired/burned secrets, `204 No Content` on delete, `400 Bad Request` for validation failures, `403 Forbidden` for a bad delete token.
5. Add basic request/response DTOs (don't leak the domain model directly through the API).
6. Add CORS configuration allowing the frontend's origin (configurable, not hardcoded).

## Out of scope for this phase
- The atomic race-safe burn logic (B4) — a straightforward get-then-decrement is fine for now, it'll be replaced
- Rate limiting (B5)
- File/attachment support (deferred permanently to a future version — do not scaffold it now)

## Acceptance criteria
- All three endpoints work end-to-end against local Redis (verified via curl/Postman/HTTP file)
- Validation rejects malformed requests with 400 and a clear error body
- A GET on a nonexistent/expired ID returns 404
- A DELETE with the wrong token returns 403 and does not delete the entry
