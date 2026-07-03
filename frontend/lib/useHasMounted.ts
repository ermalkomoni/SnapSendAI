import { useSyncExternalStore } from "react";

function noopSubscribe() {
  return () => {};
}

/**
 * True once hydrated on the client, false during SSR and the first client
 * render (which must match the server's output). This is the React-blessed
 * way to gate browser-only reads (URL fragment, `document`, `window`, etc.)
 * without a setState-in-effect that would trigger an avoidable extra render.
 */
export function useHasMounted(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}
