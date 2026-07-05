/** Faint violet grid behind every route, masked so it fades out toward the edges/bottom. */
export function BackgroundGrid() {
  // `absolute` (anchored to <body>, which is `position: relative`) rather than `fixed` —
  // a fixed + mask-image element forces iOS Safari to recomposite this layer on every
  // scroll frame, which causes visible jank and stale/mismatched repaints of the content
  // scrolling above it. The effect only needs to cover the top of the page anyway.
  return <div aria-hidden="true" className="bg-grid pointer-events-none absolute inset-0 -z-20" />;
}
