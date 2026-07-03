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
  output: "standalone",
};

export default nextConfig;
