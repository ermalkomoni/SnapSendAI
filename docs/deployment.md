# Deployment (free tier: Render + Netlify + Upstash Redis)

No CLI installs, no service principals, no JSON secrets — everything is click-through in
each provider's dashboard, and both Render and Netlify auto-redeploy on push to `main`.

## 1. Upstash Redis — done ✅

You already have the `rediss://...` connection string. Keep it handy for step 3.

## 2. Push `render.yaml` to GitHub

This repo now has a [`render.yaml`](../render.yaml) at the root (a Render "Blueprint") that
describes the backend service: Docker runtime, free plan, health check at `/health`. Commit
and push it — Render reads it automatically when you connect the repo.

## 3. Create the backend on Render

1. Go to [dashboard.render.com](https://dashboard.render.com) → **New** → **Blueprint**.
2. Connect your GitHub account (if not already) and select the `SnapSendAI` repo.
3. Render detects `render.yaml` and shows the `snapsend-api` service — click **Apply**.
4. It will prompt for the two `sync: false` env vars (Render doesn't store these in the
   blueprint file since they're secrets):
   - `Redis__ConnectionString` → your Upstash `rediss://...` string
   - `Cors__AllowedOrigins__0` → leave blank for now, you'll set this after step 5 (Netlify
     gives you the frontend URL first)
5. Click **Create Web Service**. First build takes a few minutes (it's building the .NET
   Docker image). Once live, copy the service URL Render shows you, e.g.
   `https://snapsend-api.onrender.com`.

**Free tier note:** Render's free web services spin down after 15 minutes of no traffic and
take ~30-60 seconds to cold-start on the next request. Fine for a portfolio demo — worth
mentioning in the README so a visitor isn't confused by the first slow load.

## 4. Netlify — frontend

1. [app.netlify.com](https://app.netlify.com) → **Add new site** → **Import an existing
   project** → connect the repo, set the base directory to `frontend`.
2. Netlify's Next.js runtime auto-detects the App Router build — no custom build command
   needed.
3. Site settings → **Environment variables** → add:
   - `NEXT_PUBLIC_API_BASE_URL` = `https://snapsend-api.onrender.com` (the Render URL from
     step 3)
4. Deploy. Netlify gives you a URL like `https://snapsend.netlify.app` (or a random
   subdomain you can rename in site settings).

## 5. Close the CORS loop

Back in the Render dashboard → `snapsend-api` service → **Environment** → set
`Cors__AllowedOrigins__0` to your real Netlify URL from step 4 (e.g.
`https://snapsend.netlify.app`, no trailing slash). Save — Render redeploys automatically
with the new env var.

## 6. Smoke test

- Open the Netlify URL, create a secret, copy the share link, open it (in a private window
  to simulate the recipient), confirm it decrypts and then burns on second load.
- Hit the create endpoint more than the rate limit (10/min by default) and confirm you get
  a 429.
- Leave it idle 20 minutes, then load it again — confirm the cold start recovers cleanly
  (this is the Render free-tier trade-off, not a bug).

## Ongoing: auto-deploy

Both Render and Netlify watch your GitHub repo directly — any push to `main` that touches
backend (`src/`, `Dockerfile`) or frontend (`frontend/`) code redeploys that piece
automatically. No GitHub Actions needed.

## Free-tier limits, honestly

| Service | Free-tier limit |
|---|---|
| Upstash Redis | 10,000 commands/day |
| Render web service | Spins down after 15 min idle; ~30-60s cold start on next request; 750 free instance-hours/month |
| Netlify | 100GB bandwidth/month, standard free build minutes |

This is provisioned like a portfolio demo, not a production system — documented here
rather than left implicit.
