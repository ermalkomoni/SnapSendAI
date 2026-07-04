import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  // Pin the workspace root explicitly: a stray lockfile in a parent directory
  // otherwise makes Turbopack guess the wrong root.
  turbopack: {
    root: path.resolve(__dirname),
  },
  // Produces a minimal `.next/standalone` server (only the files actually
  // needed at runtime) so the Docker runtime image doesn't need node_modules.
  // Only enabled for the Docker build (via BUILD_STANDALONE) — Netlify's
  // Next.js Runtime plugin doesn't support standalone output, it needs the
  // default build output to wrap as Netlify Functions.
  output: process.env.BUILD_STANDALONE === "true" ? "standalone" : undefined,
};

export default nextConfig;
