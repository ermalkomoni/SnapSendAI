import { DevHealthCheck } from "@/components/DevHealthCheck";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-background px-6 py-16 text-foreground">
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-4xl font-semibold tracking-tight">SnapSend</h1>
        <p className="max-w-md text-foreground/70">
          Share a secret once. Encrypted in your browser, never readable by the server.
        </p>
      </div>

      <div className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-sm">
        <p className="text-center text-sm text-foreground/60">
          Create-secret form lands in Phase F3.
        </p>
      </div>

      <DevHealthCheck />
    </div>
  );
}
