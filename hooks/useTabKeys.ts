import { useCallback, type KeyboardEvent } from "react";

/**
 * Arrow/Home/End navigation for a WAI-ARIA tablist with automatic activation.
 * Tab buttons must have ids of the form `${idPrefix}${tabId}`.
 */
export function useTabKeys<T extends string>(ids: readonly T[], active: T, setActive: (id: T) => void, idPrefix: string) {
  return useCallback(
    (e: KeyboardEvent) => {
      const i = ids.indexOf(active);
      let next: number | null = null;
      if (e.key === "ArrowRight") next = (i + 1) % ids.length;
      else if (e.key === "ArrowLeft") next = (i - 1 + ids.length) % ids.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = ids.length - 1;
      if (next === null) return;
      e.preventDefault();
      setActive(ids[next]);
      document.getElementById(`${idPrefix}${ids[next]}`)?.focus();
    },
    [ids, active, setActive, idPrefix]
  );
}
