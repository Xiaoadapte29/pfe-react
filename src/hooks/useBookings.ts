import { useEffect, useState, useCallback } from "react";
import { bookingsService } from "@/services/bookings.service";
import type { Booking, CreateBookingPayload } from "@/types/models";

export function useBookings() {
  const [data, setData] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setData(await bookingsService.list());
      setError(null);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    return bookingsService.subscribe(refresh);
  }, [refresh]);

  return {
    data,
    loading,
    error,
    refresh,
    create: async (p: CreateBookingPayload) => {
      const b = await bookingsService.create(p);
      await refresh();
      return b;
    },
    update: async (id: string, patch: Partial<Booking>, label?: string) => {
      const b = await bookingsService.update(id, patch, label);
      await refresh();
      return b;
    },
    remove: async (id: string) => {
      await bookingsService.remove(id);
      await refresh();
    },
  };
}
