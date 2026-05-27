// Bookings service — REST endpoints (Spring Boot):
//   GET    /bookings                -> Booking[]   (filtered by current user role)
//   POST   /bookings                -> Booking
//   PATCH  /bookings/{id}           -> Booking
//   DELETE /bookings/{id}           -> 204

import { api, USE_MOCK_API } from "./api/client";
import type { Booking, CreateBookingPayload } from "@/types/models";
import { mockBookings } from "./mock/mock-bookings";

export const bookingsService = {
  list(): Promise<Booking[]> {
    return USE_MOCK_API ? mockBookings.list() : api.get<Booking[]>("/bookings");
  },
  create(payload: CreateBookingPayload): Promise<Booking> {
    return USE_MOCK_API
      ? mockBookings.create(payload)
      : api.post<Booking>("/bookings", payload);
  },
  update(
    id: string,
    patch: Partial<Booking>,
    eventLabel?: string,
  ): Promise<Booking> {
    return USE_MOCK_API
      ? mockBookings.update(id, patch, eventLabel)
      : api.patch<Booking>(`/bookings/${id}`, { ...patch, eventLabel });
  },
  remove(id: string): Promise<void> {
    return USE_MOCK_API
      ? mockBookings.remove(id)
      : api.delete<void>(`/bookings/${id}`);
  },
  rate(id: string, rating: number, comment?: string): Promise<Booking> {
    return USE_MOCK_API
      ? mockBookings.rate(id, rating, comment)
      : api.post<Booking>(`/bookings/${id}/rating`, { rating, comment });
  },
  subscribe(cb: () => void): () => void {
    // For real backend, swap with WebSocket / SSE. Mock uses a window event.
    if (typeof window === "undefined") return () => {};
    const handler = () => cb();
    window.addEventListener("amanah:bookings", handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener("amanah:bookings", handler);
      window.removeEventListener("storage", handler);
    };
  },
};
