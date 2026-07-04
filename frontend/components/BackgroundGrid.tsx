/** Faint violet grid fixed behind every route, masked so it fades out toward the edges/bottom. */
export function BackgroundGrid() {
  return <div aria-hidden="true" className="bg-grid pointer-events-none fixed inset-0 -z-20" />;
}
