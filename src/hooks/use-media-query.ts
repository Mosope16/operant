import { useEffect, useState } from "react";

/**
 * SSR-safe media query hook.
 * Returns `null` on the server (and first render) to avoid hydration mismatches,
 * then resolves to the real value after mount.
 */
export function useMediaQuery(query: string): boolean | null {
  const [value, setValue] = useState<boolean | null>(null);

  useEffect(() => {
    function onChange(event: MediaQueryListEvent) {
      setValue(event.matches);
    }

    const result = matchMedia(query);
    result.addEventListener("change", onChange);
    setValue(result.matches);

    return () => result.removeEventListener("change", onChange);
  }, [query]);

  return value;
}
