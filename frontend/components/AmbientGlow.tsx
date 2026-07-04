export type GlowVariant = "violet" | "ember";

const GRADIENTS: Record<GlowVariant, string> = {
  violet:
    "radial-gradient(closest-side, rgba(139,92,246,0.20), rgba(34,211,238,0.10) 55%, transparent 100%)",
  ember:
    "radial-gradient(closest-side, rgba(249,115,22,0.20), rgba(239,68,68,0.10) 55%, transparent 100%)",
};

/**
 * Soft blurred ambient glow sitting behind hero content. Must be rendered
 * inside a `relative` (or otherwise positioned) ancestor, since it positions
 * itself absolutely within it.
 */
export function AmbientGlow({ variant = "violet" }: { variant?: GlowVariant }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-[-140px] -z-10 h-[560px] w-[900px] max-w-[95vw] -translate-x-1/2 blur-3xl transition-opacity duration-700"
      style={{ backgroundImage: GRADIENTS[variant] }}
    />
  );
}
