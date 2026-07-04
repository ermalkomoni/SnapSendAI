const KEY_MARKER = "#key=";

/**
 * Renders the share link with a distinct color per segment (base URL,
 * id, `#key=`, key value) so the fragment visually reads as "special" —
 * the part that carries the actual secret and never reaches the server.
 */
export function ShareLinkBox({ shareLink, id }: { shareLink: string; id: string }) {
  const markerIndex = shareLink.indexOf(KEY_MARKER);
  const urlPart = markerIndex >= 0 ? shareLink.slice(0, markerIndex) : shareLink;
  const keyValue = markerIndex >= 0 ? shareLink.slice(markerIndex + KEY_MARKER.length) : "";
  const idIndex = urlPart.lastIndexOf(`/${id}`);
  const baseUrl = idIndex >= 0 ? urlPart.slice(0, idIndex + 1) : urlPart;

  return (
    <div
      role="img"
      aria-label={shareLink}
      className="scrollbar-thin overflow-x-auto rounded-btn border border-violet/30 bg-inset px-4 py-3 shadow-[0_0_0_1px_rgba(139,92,246,0.08),0_0_18px_-6px_rgba(139,92,246,0.55)]"
    >
      <p aria-hidden="true" className="whitespace-nowrap font-mono text-sm">
        <span className="text-text-3">{baseUrl}</span>
        <span className="font-semibold text-text">{id}</span>
        <span className="font-bold text-cyan">{KEY_MARKER}</span>
        <span className="rounded-[4px] bg-violet/20 px-1 py-0.5 text-text">{keyValue}</span>
      </p>
    </div>
  );
}
