import { useCallback, useSyncExternalStore } from "react";

/**
 * SSR-safe media query hook powered by useSyncExternalStore.
 * Returns `null` on the server to prevent hydration mismatches.
 */
export function useMediaQuery(query: string): boolean | null {
  const subscribe = useCallback(
    (callback: () => void) => {
      const matchMedia = window.matchMedia(query);
      matchMedia.addEventListener("change", callback);
      return () => matchMedia.removeEventListener("change", callback);
    },
    [query]
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => null
  );
}
