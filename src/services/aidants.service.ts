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
import { notificationsService } from "./notifications.service";


const EVENT = "amanah:aidants";

function notify() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(EVENT));
  }
}

export type { AidantRegisterInput };

export const aidantsService = {
  /** Full list — includes EN_ATTENTE / REFUSE. Admin-facing. */
  list(): Promise<Aidant[]> {
    return USE_MOCK_API
      ? mockAidants.list(false)
      : api.get<Aidant[]>("/aidants?all=true");
  },
  /** Public list — only validated aidants. Used by /aidants page. */
  async listPublic(): Promise<Aidant[]> {
    const all = await aidantsService.list();
    return all.filter((a) => (a.statutValidation ?? "EN_ATTENTE") === "VALIDE");
  },
  /** Admin list — only pending validation. */
  async listPending(): Promise<Aidant[]> {
    const all = await aidantsService.list();
    return all.filter((a) => (a.statutValidation ?? "EN_ATTENTE") === "EN_ATTENTE");
  },
  /** Admin action — reject application with optional reason. */
  async reject(id: string, reason?: string): Promise<Aidant> {
    const updated = USE_MOCK_API
      ? await mockAidants.update(id, { statutValidation: "REFUSE", refusalReason: reason })
      : await api.post<Aidant>(`/aidants/${id}/reject`, { reason });
    notify();
    return updated;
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
    // Notify admins that a new aidant needs validation.
    notificationsService.push({
      userId: "*",
      audience: "admin",
      type: "SYSTEM",
      title: "Nouvel aidant à valider",
      message: `${created.name} a soumis sa candidature.`,
      link: "/dashboard/admin",
    });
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
    notificationsService.push({
      userId: id,
      type: "AIDANT_VALIDE",
      title: "Profil validé 🎉",
      message: "Votre profil aidant est désormais visible publiquement.",
      link: "/dashboard/aidant",
    });
    return updated;
  },
  async suspend(id: string): Promise<Aidant> {
    const updated = USE_MOCK_API
      ? await mockAidants.suspend(id)
      : await api.post<Aidant>(`/aidants/${id}/suspend`);
    notify();
    notificationsService.push({
      userId: id,
      type: "AIDANT_REFUSE",
      title: "Profil suspendu",
      message: "Votre profil aidant a été suspendu par l'administration.",
    });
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
