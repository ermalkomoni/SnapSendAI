# Phase B6 — Dockerize the Backend

**Depends on:** `00-project-context.md`, phases B1–B5 (must be complete)
**Goal:** Package the backend for containerized local dev and cloud deployment. This closes out the backend track — frontend phases begin after this.

## Tasks

1. Write a multi-stage `Dockerfile` for `SecretVault.Api` (build stage with the .NET SDK, runtime stage with the smaller ASP.NET runtime image).
2. Extend the `docker-compose.yml` from B2 to include the API service alongside Redis, with environment variables wired for the Redis connection string, allowed CORS origins, and rate limit config.
3. Confirm `docker-compose up` brings up both Redis and the API, and the API can reach Redis using the Docker network (not `localhost`).
4. Add a `.dockerignore` to keep the build context clean.
5. Do a full smoke test: `docker-compose up`, then exercise all three endpoints via curl/Postman against the containerized API.

## Out of scope for this phase
- Azure-specific deployment config (that's the deployment phase, after frontend is done)
- Frontend containerization (comes in its own frontend phase)

## Acceptance criteria
- `docker-compose up` starts a working backend + Redis stack from a clean checkout with no manual steps beyond that command
- All three API endpoints work correctly against the containerized stack
- Image size is reasonable (multi-stage build confirmed — no SDK bloat in the final image)

---

**Backend track complete.** Do not start frontend phases until B1–B6 are all done and the acceptance criteria above are met.
