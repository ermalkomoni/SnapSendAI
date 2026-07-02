# How to Use This Plan with Claude Code

## Folder structure

```
snapsend-plan/
├── 00-project-context.md      ← read/paste this first, always
├── GUIDELINE.md                ← this file
├── backend/
│   ├── 01-scaffold.md
│   ├── 02-redis-repository.md
│   ├── 03-core-api.md
│   ├── 04-atomic-burn.md
│   ├── 05-hardening.md
│   └── 06-dockerize.md
├── frontend/
│   ├── 07-scaffold.md
│   ├── 08-crypto.md
│   ├── 09-create-flow.md
│   ├── 10-view-flow.md
│   └── 11-polish.md
└── deployment/
    └── 12-azure-deploy.md
```

The numbers reflect the strict build order. Do not skip ahead — each file states what it depends on, and the frontend track deliberately does not start until the entire backend track is done and working.

## Step-by-step usage

1. **Set up your repo.** Copy this whole `snapsend-plan/` folder into your project repo, e.g. at `docs/plan/`. Keep it there for the life of the project — it's useful as living documentation, not just a one-time prompt source.

2. **Start every new Claude Code session for this project by having it read `00-project-context.md` first.** This is the shared context every phase assumes. A simple way: `claude` then ask it to read that file before doing anything else, or reference it directly in your first prompt of the session.

3. **Work through phases one at a time, one phase per Claude Code session (or at least one phase per clear task boundary).** For each phase:
   - Point Claude Code at the specific phase file, e.g. "Read `docs/plan/backend/03-core-api.md` and implement it."
   - Let it finish and verify the **Acceptance criteria** section at the bottom of that phase file yourself before moving on — actually run the checks, don't just take the summary at face value.
   - Only move to the next numbered file once the current one's acceptance criteria are genuinely met.

4. **Don't feed Claude Code multiple phase files at once.** Each phase is deliberately scoped small so Claude Code stays focused and the diffs stay reviewable. If you paste the whole plan at once, you'll likely get a bigger, harder-to-review dump of code and some of the "out of scope for this phase" boundaries will get blurred.

5. **If a phase's implementation reveals a plan wasn't quite right,** update the relevant `.md` file (or `00-project-context.md` if it's a contract-level change, like the API shape) before continuing, rather than letting the plan and the code drift apart. Keeping these in sync is what makes this useful as documentation later, not just as a prompt.

6. **Backend before frontend, no exceptions.** The plan is ordered this way on purpose — a working, tested API is much easier for Claude Code to build a frontend against than the two being developed in parallel with guesswork on both sides.

7. **After phase 12 (deployment) is done,** the plan is finished. At that point `docs/plan/` becomes a nice artifact in itself — it's a clean record of how the project was scoped and sequenced, worth linking to or mentioning in an interview.

## Suggested Claude Code prompt pattern per phase

```
Read docs/plan/00-project-context.md for overall context, then read
docs/plan/backend/03-core-api.md. Implement exactly what's described
in that phase file — check its "Out of scope for this phase" section
and don't build ahead of it. When done, walk through the acceptance
criteria at the bottom and confirm each one.
```

This keeps every session scoped, reviewable, and easy to pick back up if you take a break between phases — which, given this is a portfolio project worked on alongside a job search, you probably will.
