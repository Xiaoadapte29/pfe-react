// In-memory mock bookings backend used when VITE_USE_MOCK_API=true.

import type { Booking, CreateBookingPayload } from "@/types/models";
import { mockAidants } from "./mock-aidants";

const KEY = "amanah_bookings";

const SEED: Booking[] = [
  {
    id: "B-2041",
    service: "Assistance médicale",
    profile: "elderly",
    beneficiaryName: "Hajja Aïcha",
    date: new Date().toISOString().slice(0, 10),
    time: "14:00",
    duration: 2,
    address: "Rue Ibn Sina, Maârif",
    city: "Casablanca",
    notes: "Suivi tension + pharmacie.",
    aidant: "Salma El Amrani",
    status: "En cours",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    createdBy: "famille@amanah.ma",
    price: 240,
    timeline: [
      { at: new Date(Date.now() - 86400000).toISOString(), label: "Demande créée" },
      { at: new Date(Date.now() - 80000000).toISOString(), label: "Aidant assigné" },
      { at: new Date(Date.now() - 3600000).toISOString(), label: "Aidant en route" },
      { at: new Date(Date.now() - 1800000).toISOString(), label: "Intervention démarrée" },
    ],
  },
  {
    id: "B-2042",
    service: "Mobilité & sortie",
    profile: "handicap",
    beneficiaryName: "Sidi Mohamed",
    date: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    time: "09:30",
    duration: 3,
    address: "Avenue Mohamed V, Agdal",
    city: "Rabat",
    notes: "Sortie au parc + accompagnement administratif.",
    aidant: "Yassine Bennis",
    status: "Acceptée",
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    createdBy: "famille@amanah.ma",
    price: 300,
    timeline: [
      { at: new Date(Date.now() - 172800000).toISOString(), label: "Demande créée" },
      { at: new Date(Date.now() - 150000000).toISOString(), label: "Aidant assigné" },
    ],
  },
];

function read(): Booking[] {
  if (typeof window === "undefined") return SEED;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      localStorage.setItem(KEY, JSON.stringify(SEED));
      return SEED;
    }
    return JSON.parse(raw) as Booking[];
  } catch {
    return SEED;
  }
}
function write(list: Booking[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new CustomEvent("amanah:bookings"));
}

export const mockBookings = {
  async list(): Promise<Booking[]> {
    return read();
  },
  async create(payload: CreateBookingPayload): Promise<Booking> {
    const list = read();
    const created: Booking = {
      ...payload,
      id: `B-${2050 + list.length}`,
      createdAt: new Date().toISOString(),
      status: "En attente",
      timeline: [{ at: new Date().toISOString(), label: "Demande créée" }],
    };
    write([created, ...list]);
    return created;
  },
  async update(
    id: string,
    patch: Partial<Booking>,
    eventLabel?: string,
  ): Promise<Booking> {
    let updated: Booking | undefined;
    const list = read().map((b) => {
      if (b.id !== id) return b;
      const next: Booking = { ...b, ...patch };
      if (eventLabel) {
        next.timeline = [
          ...b.timeline,
          { at: new Date().toISOString(), label: eventLabel },
        ];
      }
      updated = next;
      return next;
    });
    write(list);
    if (!updated) throw { status: 404, message: "Réservation introuvable" };
    return updated;
  },
  async remove(id: string): Promise<void> {
    write(read().filter((b) => b.id !== id));
  },
  /** Rate a completed booking + recompute aidant noteMoyenne. */
  async rate(id: string, rating: number, comment?: string): Promise<Booking> {
    const updated = await mockBookings.update(
      id,
      { rating, ratingComment: comment },
      `Note ${rating}/5 attribuée`,
    );
    // Recompute the aidant's average from all rated bookings.
    const all = read();
    const ratings = all
      .filter((b) => b.aidant === updated.aidant && typeof b.rating === "number")
      .map((b) => b.rating as number);
    mockAidants.recomputeNote(updated.aidant, ratings);
    return updated;
  },
  /** Dev helper: seed demo bookings owned by the current user. */
  ensureSeedForUser(user: { email: string; name: string; role: string }) {
    const list = read();
    const owns = (b: Booking) =>
      b.createdBy === user.email ||
      b.aidant === user.name ||
      b.beneficiaryName === user.name;
    if (list.some(owns)) return;
    const today = new Date();
    const iso = (d: Date) => d.toISOString().slice(0, 10);
    const plus = (n: number) => {
      const d = new Date(today);
      d.setDate(d.getDate() + n);
      return d;
    };
    const base = (over: Partial<Booking>): Booking => ({
      id: `B-${3000 + Math.floor(Math.random() * 9000)}`,
      service: "Aide quotidienne",
      profile: "elderly",
      beneficiaryName: user.name,
      date: iso(plus(1)),
      time: "10:00",
      duration: 2,
      address: "Rue Ibn Sina",
      city: "Casablanca",
      notes: "",
      aidant: "Salma El Amrani",
      status: "Acceptée",
      createdAt: new Date().toISOString(),
      createdBy: user.email,
      price: 160,
      timeline: [{ at: new Date().toISOString(), label: "Demande créée" }],
      ...over,
    });
    let extra: Booking[] = [];
    if (user.role === "famille") {
      extra = [
        base({ beneficiaryName: "Hajja Aïcha", service: "Assistance médicale", status: "En cours", price: 240, profile: "elderly", notes: "Suivi tension." }),
        base({ beneficiaryName: "Sidi Mohamed", service: "Mobilité & sortie", status: "Acceptée", aidant: "Yassine Bennis", date: iso(plus(2)), profile: "handicap", price: 300, city: "Rabat" }),
      ];
    } else if (user.role === "beneficiaire") {
      extra = [
        base({ service: "Hygiène & confort", status: "En cours", price: 220, notes: "Toilette du matin." }),
        base({ service: "Aide quotidienne", status: "Acceptée", aidant: "Imane Chraibi", date: iso(plus(3)), price: 160 }),
        base({ service: "Réadaptation légère", status: "Terminée", aidant: "Yassine Bennis", date: iso(plus(-2)), price: 260 }),
      ];
    } else if (user.role === "aidant") {
      extra = [
        base({ aidant: user.name, beneficiaryName: "Hajja Khadija", service: "Assistance médicale", status: "En attente", price: 240, profile: "elderly", createdBy: "famille1@amanah.ma" }),
        base({ aidant: user.name, beneficiaryName: "Sidi Brahim", service: "Mobilité & sortie", status: "Acceptée", date: iso(plus(1)), price: 300, profile: "handicap", createdBy: "famille2@amanah.ma" }),
        base({ aidant: user.name, beneficiaryName: "Mme Salma", service: "Aide quotidienne", status: "Terminée", date: iso(plus(-3)), price: 160, profile: "elderly", createdBy: "famille3@amanah.ma" }),
      ];
    }
    if (extra.length) write([...extra, ...list]);
  },
};
