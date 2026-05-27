// Aidants service — REST endpoints (Spring Boot):
//   GET    /aidants                  -> Aidant[]
//   GET    /aidants/{id}             -> Aidant
//   POST   /aidants                  -> Aidant   (signup-as-aidant)
//   PATCH  /aidants/{id}             -> Aidant   (update profile / availability)
//   POST   /aidants/{id}/validate    -> Aidant   (admin)
//   POST   /aidants/{id}/suspend     -> Aidant   (admin)

import { api, USE_MOCK_API } from "./api/client";
import type { Aidant } from "@/types/models";
import { mockAidants, type AidantRegisterInput } from "./mock/mock-aidants";

const EVENT = "amanah:aidants";

function notify() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(EVENT));
  }
}

export type { AidantRegisterInput };

export const aidantsService = {
  list(): Promise<Aidant[]> {
    return USE_MOCK_API ? mockAidants.list() : api.get<Aidant[]>("/aidants");
  },
  /** Public list — only validated aidants. */
  async listPublic(): Promise<Aidant[]> {
    const all = await aidantsService.list();
    return all.filter((a) => (a.statutValidation ?? "EN_ATTENTE") === "VALIDE");
  },
  /** Admin list — only pending validation. */
  async listPending(): Promise<Aidant[]> {
    const all = await aidantsService.list();
    return all.filter((a) => (a.statutValidation ?? "EN_ATTENTE") === "EN_ATTENTE");
  },
  get(id: string): Promise<Aidant> {
    return USE_MOCK_API
      ? mockAidants.get(id)
      : api.get<Aidant>(`/aidants/${id}`);
  },
  async register(input: AidantRegisterInput): Promise<Aidant> {
    const created = USE_MOCK_API
      ? await mockAidants.register(input)
      : await api.post<Aidant>("/aidants", input);
    notify();
    return created;
  },
  async update(id: string, patch: Partial<Aidant>): Promise<Aidant> {
    const updated = USE_MOCK_API
      ? await mockAidants.update(id, patch)
      : await api.patch<Aidant>(`/aidants/${id}`, patch);
    notify();
    return updated;
  },
  async validate(id: string): Promise<Aidant> {
    const updated = USE_MOCK_API
      ? await mockAidants.validate(id)
      : await api.post<Aidant>(`/aidants/${id}/validate`);
    notify();
    return updated;
  },
  async suspend(id: string): Promise<Aidant> {
    const updated = USE_MOCK_API
      ? await mockAidants.suspend(id)
      : await api.post<Aidant>(`/aidants/${id}/suspend`);
    notify();
    return updated;
  },

  subscribe(cb: () => void): () => void {
    if (typeof window === "undefined") return () => {};
    const handler = () => cb();
    window.addEventListener(EVENT, handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener(EVENT, handler);
      window.removeEventListener("storage", handler);
    };
  },
};
