# Phase D1 — Azure Deployment

**Depends on:** `00-project-context.md`, all of `backend/` and all of `frontend/` (fully complete and working locally via Docker Compose)
**Goal:** Get the app running on Azure and set up a CI/CD pipeline so future changes deploy automatically. This is the final phase.

## Tasks

1. Provision Azure resources:
   - Azure Container Registry (to store built images)
   - Azure Cache for Redis (Basic tier) — or, if optimizing for cost, run Redis as a container within the same Container Apps environment (document this tradeoff explicitly in the README: fine for a portfolio demo, not fine for production, since Azure Cache for Redis gives persistence/HA that a bare container doesn't)
   - Azure Container Apps environment, with two container apps: backend API and frontend
2. Configure environment variables/secrets in Container Apps (Redis connection string, allowed CORS origin, rate limit config) — use Container Apps secrets, not plaintext env vars, for the connection string.
3. Set up a GitHub Actions workflow:
   - On push to `main`: build both Docker images, push to Azure Container Registry, deploy the new revisions to Container Apps
   - Separate jobs/steps for backend and frontend so either can be deployed independently
4. Configure custom domain (subdomain off your portfolio domain, if desired) and HTTPS.
5. Do a full smoke test against the live deployed environment: create a secret, view it, confirm burn-on-read, confirm rate limiting kicks in, confirm CORS is locked to the real frontend origin.
6. Write the final README covering:
   - Architecture diagram (can be a simple text/mermaid diagram)
   - The zero-knowledge trust model, explained clearly
   - Why Redis was chosen over a relational DB
   - Why the encryption key lives in the URL fragment
   - The deliberate Redis-hosting tradeoff from step 1
   - The deferred file-attachment roadmap item
   - How to run the whole stack locally via Docker Compose

## Out of scope
- Any production-hardening beyond what's already built (multi-region, WAF, autoscaling tuning) — note these as "future work" in the README rather than building them

## Acceptance criteria
- The live app is reachable over HTTPS and the full create → share → view → burn flow works end-to-end in production
- A push to `main` triggers an automatic deploy with no manual steps
- The README is complete enough that someone unfamiliar with the project (e.g. an interviewer) could understand the architecture and trust model from it alone

---

**Project complete.**
