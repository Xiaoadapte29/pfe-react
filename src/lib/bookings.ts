// Legacy facade — kept so existing routes continue to work.
// New code should use `useBookings` hook + `bookingsService` directly.
//
// In MOCK mode (VITE_USE_MOCK_API=true) this is a thin sync wrapper around
// localStorage that mirrors the mock backend. In PROD mode (real Spring Boot
// API), consumers must migrate to the async hook because synchronous reads
// across the network are not possible.

import { mockBookings } from "@/services/mock/mock-bookings";
import { bookingsService } from "@/services/bookings.service";
import { USE_MOCK_API } from "@/services/api/client";
import type {
  Booking,
  BookingStatus,
  CreateBookingPayload,
  ProfileType,
} from "@/types/models";

export type { Booking, BookingStatus, ProfileType, CreateBookingPayload };

const KEY = "amanah_bookings";
function readLocal(): Booking[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as Booking[];
  } catch {
    return [];
  }
}

export const bookingsStore = {
  list(): Booking[] {
    return readLocal();
  },
  forUser(email: string): Booking[] {
    return readLocal().filter((b) => b.createdBy === email);
  },
  forBeneficiary(user: { email: string; name: string }): Booking[] {
    const n = user.name.toLowerCase();
    return readLocal().filter(
      (b) => b.createdBy === user.email || b.beneficiaryName.toLowerCase() === n,
    );
  },
  forAidant(name: string): Booking[] {
    return readLocal().filter((b) => b.aidant === name);
  },
  ensureSeedForUser(user: { email: string; name: string; role: string }) {
    if (USE_MOCK_API) mockBookings.ensureSeedForUser(user);
  },
  add(payload: CreateBookingPayload): Booking {
    // Fire-and-forget; mock writes synchronously to localStorage.
    let created!: Booking;
    void bookingsService.create(payload).then((b) => (created = b));
    // For the mock path the call resolves synchronously, so re-read the cache.
    const list = readLocal();
    return list[0] ?? created;
  },
  update(id: string, patch: Partial<Booking>, eventLabel?: string) {
    void bookingsService.update(id, patch, eventLabel);
  },
  remove(id: string) {
    void bookingsService.remove(id);
  },
  rate(id: string, rating: number, comment?: string) {
    return bookingsService.rate(id, rating, comment);
  },
};

export const useBookingsSubscription = (cb: () => void) =>
  bookingsService.subscribe(cb);
