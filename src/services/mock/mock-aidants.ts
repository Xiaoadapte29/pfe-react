// In-memory mock aidants backend used when VITE_USE_MOCK_API=true.
// Mirrors UML Aidant entity.

import type { Aidant, StatutValidation } from "@/types/models";

const KEY = "amanah_aidants";

const POOL = [
  "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=600&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=600&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=600&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=600&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1551601651-2a8555f1a136?w=600&q=80&auto=format&fit=crop",
];

function read(): Aidant[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as Aidant[];
  } catch {
    return [];
  }
}
function write(list: Aidant[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new CustomEvent("amanah:aidants"));
}

export interface AidantRegisterInput {
  id: string;
  name: string;
  city?: string;
  specialite?: string;
  experience?: number;
  phone?: string;
  zoneIntervention?: string;
  disponibilite?: boolean;
  description?: string;
  cinUrl?: string;
  diplomeUrl?: string;
  photoProfil?: string;
}

export const mockAidants = {
  async list(onlyValidated = true): Promise<Aidant[]> {
    let data = read();
    if (onlyValidated) {
      data = data.filter((a) => a.statutValidation === "VALIDE");
    }
    return data.sort(
      (a, b) => Number(b.createdAt ?? 0) - Number(a.createdAt ?? 0),
    );
  },
  async get(id: string): Promise<Aidant> {
    const a = read().find((x) => x.id === id);
    if (!a) throw { status: 404, message: "Aidant introuvable" };
    return a;
  },
  async register(input: AidantRegisterInput): Promise<Aidant> {
    const list = read();
    const existing = list.find((a) => a.id === input.id);
    if (existing) return existing;
    const specialite = input.specialite || "Quotidien";
    const city = input.city || input.zoneIntervention || "Casablanca";
    const a: Aidant = {
      id: input.id,
      name: input.name || "Nouvel aidant",
      role:
        specialite === "Médical" || specialite === "Personnes âgées"
          ? "Infirmier(e)"
          : specialite === "Hygiène"
            ? "Auxiliaire de vie"
            : "Aide-soignant(e)",
      city,
      rating: 0,
      reviews: 0,
      exp: input.experience ?? 1,
      specs: Array.from(new Set([specialite, "Quotidien"])),
      available: input.disponibilite ?? true,
      img:
  input.photoProfil && input.photoProfil.trim() !== ""
    ? input.photoProfil
    : POOL[Math.floor(Math.random() * POOL.length)],
      phone: input.phone,
      specialite,
      disponibilite: input.disponibilite ?? true,
      statutValidation: "EN_ATTENTE",
      noteMoyenne: 0,
      zoneIntervention: input.zoneIntervention || city,
      cinUrl: input.cinUrl,
      diplomeUrl: input.diplomeUrl,
      createdAt: Date.now(),
    };
    // Persist description via specs tail (UI shows it back via aidants.service.get)
    if (input.description) {
      // store in a custom field by extending — TS narrow via assertion
      (a as Aidant & { description?: string }).description = input.description;
    }
    write([a, ...list]);
    return a;
  },
  async update(id: string, patch: Partial<Aidant>): Promise<Aidant> {
  let updated: Aidant | undefined;

  const list = read().map((a) => {
    if (a.id !== id) return a;

    updated = {
      ...a,
      ...patch,
    };

    // Keep availability synced
    if (patch.disponibilite !== undefined) {
      updated.available = patch.disponibilite;
    }

    // IMPORTANT:
    // If profile photo changes, update img too
    if ((patch as any).photoProfil) {
      updated.img = (patch as any).photoProfil;
    }

    return updated;
  });

  write(list);

  if (!updated) {
    throw { status: 404, message: "Aidant introuvable" };
  }

  return updated;
},
  async validate(id: string): Promise<Aidant> {
    return mockAidants.update(id, { statutValidation: "VALIDE" });
  },
  async suspend(id: string): Promise<Aidant> {
    return mockAidants.update(id, { statutValidation: "REFUSE" });
  },
  /** Recompute noteMoyenne from rated bookings (called by bookings.rate). */
  recomputeNote(aidantName: string, ratings: number[]) {
    if (typeof window === "undefined") return;
    const list = read();
    const idx = list.findIndex((a) => a.name === aidantName);
    if (idx < 0) return;
    const avg = ratings.length
      ? Number((ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1))
      : 0;
    list[idx] = { ...list[idx], noteMoyenne: avg, rating: avg, reviews: ratings.length };
    write(list);
  },
};

export type { StatutValidation };
