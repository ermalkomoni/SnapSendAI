"use client";

import { useEffect, useState } from "react";

type HealthState =
  | { status: "checking" }
  | { status: "ok"; body: unknown }
  | { status: "error"; message: string };

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";

// Phase F1 connectivity check — confirms the browser can reach the backend's
// /health endpoint with no CORS errors. Remove once F1 is accepted.
export function DevHealthCheck() {
  const [state, setState] = useState<HealthState>({ status: "checking" });

  useEffect(() => {
    let cancelled = false;

    fetch(`${API_BASE_URL}/health`)
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.json();
      })
      .then((body) => {
        if (!cancelled) setState({ status: "ok", body });
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setState({
            status: "error",
            message: err instanceof Error ? err.message : String(err),
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="w-full max-w-md rounded-lg border border-border bg-surface px-4 py-3 text-sm">
      <p className="font-medium text-foreground">
        Backend connectivity check — {API_BASE_URL || "(no API base URL set)"}
      </p>
      {state.status === "checking" && <p className="text-foreground/60">Checking…</p>}
      {state.status === "ok" && (
        <p className="text-emerald-500">✓ Reached /health — {JSON.stringify(state.body)}</p>
      )}
      {state.status === "error" && <p className="text-red-500">✗ Failed: {state.message}</p>}
    </div>
  );
}
