import { useEffect, useState, useCallback } from "react";
import { aidantsService } from "@/services/aidants.service";
import type { Aidant } from "@/types/models";

/**
 * Loads the aidants list from the API and keeps it in sync with:
 *  - explicit refresh() calls,
 *  - service-level notifications (e.g. after register),
 *  - tab visibility / window focus (so a user coming back to /aidants
 *    immediately sees the latest server state, including a freshly
 *    signed-up aidant).
 */
export function useAidants() {
  const [data, setData] = useState<Aidant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      const list = await aidantsService.list();
      setData(list);
      setError(null);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const unsub = aidantsService.subscribe(refresh);
    const onFocus = () => refresh();
    const onVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      unsub();
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh]);

  return { data, loading, error, refresh };
}
