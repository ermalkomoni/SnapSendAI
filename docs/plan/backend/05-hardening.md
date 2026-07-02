# Phase B5 — Rate Limiting & Hardening

**Depends on:** `00-project-context.md`, phases B1–B4 (must be complete)
**Goal:** Add the baseline abuse-prevention and hardening measures. Keep this proportionate to a portfolio project — not enterprise-grade, but enough to show you thought about it.

## Tasks

1. Add ASP.NET Core's built-in rate limiting middleware (`Microsoft.AspNetCore.RateLimiting`) on `POST /api/secrets`, keyed by client IP. A fixed-window limiter (e.g. 10 creates per minute per IP) is sufficient — document the choice in a comment.
2. Confirm the request body size cap from B3 is actually enforced at the Kestrel/middleware level, not just in application validation.
3. Review and lock down CORS to only the known frontend origin(s), no wildcard.
4. Add basic security headers (e.g. `X-Content-Type-Options: nosniff`) via middleware.
5. Confirm no request or response anywhere logs the `ciphertext`, `iv`, or any part of the encryption key. Add a short note in the README about this being a deliberate logging policy, not an oversight.
6. Add a simple `appsettings`-driven toggle for allowed origins and rate limit thresholds so they're configurable per environment without a code change.

## Out of scope for this phase
- No authentication (out of scope for the whole project)
- No WAF/CDN-level protections — that's an infra concern for the deployment phase, not the app

## Acceptance criteria
- Exceeding the rate limit on `POST /api/secrets` returns `429 Too Many Requests`
- A request with an oversized body is rejected before it reaches application logic
- CORS rejects requests from an origin not in the allow-list
- A manual review confirms no sensitive fields appear in default request logging
