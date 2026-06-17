// Legacy facade — see src/lib/bookings.ts for rationale.
// Prefer `useAidants` hook + `aidantsService` for new code.

import { aidantsService } from "@/services/aidants.service";

import type { Aidant } from "@/types/models";

export type RegisteredAidant = Aidant;

const KEY = "amanah_aidants";
function readLocal(): Aidant[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as Aidant[];
  } catch {
    return [];
  }
}

export const aidantsStore = {
  list(): Aidant[] {
    return readLocal().sort(
      (a, b) => Number(b.createdAt ?? 0) - Number(a.createdAt ?? 0),
    );
  },
  add(input: { id: string; name: string; city?: string }): Aidant {
    void aidantsService.register(input);
    const list = readLocal();
    return list.find((a) => a.id === input.id) ?? (list[0] as Aidant);
  },
  subscribe: aidantsService.subscribe,
};
