# Phase B4 — Atomic Burn-on-Read Logic

**Depends on:** `00-project-context.md`, phases B1–B3 (must be complete)
**Goal:** Replace the naive get-then-decrement logic from B3 with a genuinely atomic, race-safe operation. This is the most technically interesting part of the backend and worth getting right.

## The problem being solved

If two requests hit `GET /api/secrets/{id}` for a "burn after 1 view" secret at nearly the same time, a naive "read views remaining, then decrement, then delete if zero" sequence has a race window where both requests could see `viewsRemaining: 1` and both successfully return the plaintext-adjacent ciphertext before either deletes it. That defeats the entire point of "burn after reading."

## Tasks

1. Write a Redis Lua script (via `StackExchange.Redis`'s `ScriptEvaluateAsync` or equivalent) that, in a single atomic operation:
   - Checks if the key exists
   - If it doesn't exist, returns a "not found" signal
   - If it exists, decrements the views-remaining counter
   - If the counter reaches zero (or below), deletes the key as part of the same atomic call
   - Returns the secret's ciphertext/iv/remaining-views data to the caller in the same round trip
2. Replace `TryGetAndDecrementAsync` in `RedisSecretRepository` with this Lua-script-backed implementation.
3. Write a test that fires concurrent requests (e.g. `Task.WhenAll` with several parallel calls) against a "max views = 1" secret and asserts that exactly one of them receives the secret and the rest receive "not found."
4. Add a short code comment explaining why this needs to be atomic — useful both for future you and for an interviewer reading the code.

## Out of scope for this phase
- Rate limiting (B5)
- Any frontend work

## Acceptance criteria
- Concurrent-read test passes reliably (run it a few times, not just once, to rule out a lucky pass)
- The Lua script handles the "already burned" and "never existed" cases the same way (404-equivalent) so no information is leaked about which case it was
