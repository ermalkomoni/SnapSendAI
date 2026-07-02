# Phase B1 — Backend Scaffold

**Depends on:** `00-project-context.md`
**Goal:** Stand up the .NET 10 solution with the N-tier project structure and get a health-check endpoint running. No business logic yet.

## Tasks

1. Create a new .NET 10 solution `SnapSend.sln`.
2. Create four projects matching the structure in the context doc:
   - `SnapSend.Api` (ASP.NET Core Web API)
   - `SnapSend.Services` (class library)
   - `SnapSend.Data` (class library)
   - `SnapSend.Domain` (class library)
3. Wire up project references: `Api` → `Services` → `Data` → `Domain` (each layer only references the one below it).
4. Add a `GET /health` endpoint in `Api` that returns `200 OK` with a simple JSON payload.
5. Set up basic DI container wiring in `Program.cs` (empty for now, just the skeleton — service registration happens in later phases).
6. Configure `appsettings.json` / `appsettings.Development.json` with a placeholder Redis connection string section.
7. Add `.gitignore` appropriate for .NET.
8. Add user secrets

## Out of scope for this phase
- No Redis connection yet
- No secret endpoints yet
- No Docker yet

## Acceptance criteria
- `dotnet build` succeeds with no warnings
- `dotnet run --project SnapSend.Api` starts and `GET /health` returns 200
- Project reference graph matches the layering rule above (verify no layer references upward)
