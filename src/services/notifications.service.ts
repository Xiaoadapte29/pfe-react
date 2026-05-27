// Lightweight client-side notifications service.
// Mirrors a Spring Boot `/notifications` REST surface, but is fully mocked
// against localStorage so the UI can demonstrate the flow without a backend.

import type { RoleSlug } from "@/types/models";

export type NotificationType =
  | "AIDANT_VALIDE"
  | "AIDANT_REFUSE"
  | "DEMANDE_CREEE"
  | "DEMANDE_ACCEPTEE"
  | "DEMANDE_REFUSEE"
  | "INTERVENTION_TERMINEE"
  | "AVIS_RECU"
  | "SYSTEM";

export interface AppNotification {
  id: string;
  userId: string;
  audience?: RoleSlug; // optional broadcast filter
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: number;
  link?: string;
}

const KEY = "amanah_notifications";
const EVENT = "amanah:notifications";

function read(): AppNotification[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as AppNotification[];
  } catch {
    return [];
  }
}
function write(list: AppNotification[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new CustomEvent(EVENT));
}

export const notificationsService = {
  async list(userId: string): Promise<AppNotification[]> {
    return read()
      .filter((n) => n.userId === userId || n.userId === "*")
      .sort((a, b) => b.createdAt - a.createdAt);
  },
  async push(n: Omit<AppNotification, "id" | "createdAt" | "read">): Promise<AppNotification> {
    const created: AppNotification = {
      ...n,
      id: `N-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      createdAt: Date.now(),
      read: false,
    };
    write([created, ...read()]);
    return created;
  },
  async markRead(id: string): Promise<void> {
    write(read().map((n) => (n.id === id ? { ...n, read: true } : n)));
  },
  async markAllRead(userId: string): Promise<void> {
    write(read().map((n) => (n.userId === userId ? { ...n, read: true } : n)));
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
