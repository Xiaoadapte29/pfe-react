import { useEffect, useState, useCallback } from "react";
import { aidantsService } from "@/services/aidants.service";
import type { Aidant } from "@/types/models";

/**
 * Loads aidants and keeps them in sync with service notifications,
 * focus and visibility events.
 *
 * @param scope "public" (default — validated only), "pending" (admin),
 *              or "all" (admin overview)
 */
export function useAidants(scope: "public" | "pending" | "all" = "public") {
  const [data, setData] = useState<Aidant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      const list =
        scope === "pending"
          ? await aidantsService.listPending()
          : scope === "all"
            ? await aidantsService.list()
            : await aidantsService.listPublic();
      setData(list);
      setError(null);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, [scope]);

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
