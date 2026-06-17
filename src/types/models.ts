// Domain models — shared between frontend and Spring Boot backend.
// Field names match the JSON shape returned by the REST API.

export type Role = "BENEFICIAIRE" | "FAMILLE" | "AIDANT" | "ADMIN";

// UI-friendly lowercase alias used throughout legacy components.
export type RoleSlug = "beneficiaire" | "famille" | "aidant" | "admin";

export const roleToSlug = (r: Role): RoleSlug =>
  r.toLowerCase() as RoleSlug;
export const slugToRole = (s: RoleSlug): Role =>
  s.toUpperCase() as Role;

export interface User {
  id: string;
  name: string;
  email: string;  
  role: RoleSlug;
  city?: string;
  phone?: string;
  avatarUrl?: string;
  createdAt?: string;
  // Role-specific (kept on User for simplicity; mirrors UML inheritance).
  description?: string;       // Aidant: bio / expérience
  specialite?: string;        // Aidant
  zoneIntervention?: string;  // Aidant
  disponibilite?: boolean;    // Aidant
  notesMedicales?: string;    // Bénéficiaire
  relation?: string;          // Famille: lien avec le bénéficiaire
  suspended?: boolean;        // Admin moderation
  // Identity verification (famille / bénéficiaire). Aidants use the Aidant entity.
  documentUrl?: string;       // CIN / passeport scan (data URL or signed URL)
  statutValidation?: StatutValidation; // EN_ATTENTE / VALIDE / REFUSE
  refusalReason?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
  tokenType?: string; // "Bearer"
  expiresIn?: number; // seconds
}

export interface AuthSession {
  user: User;
  tokens: AuthTokens;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  name: string;
  email: string;
  password: string;
  role: RoleSlug;
  city?: string;
  phone?: string;
  // Optional role-specific fields (UML-aligned).
  specialite?: string;
  zoneIntervention?: string;
  disponibilite?: boolean;
  description?: string;
  notesMedicales?: string;
  relation?: string;
  documentUrl?: string;       // CIN/passeport for famille & bénéficiaire
  statutValidation?: "EN_ATTENTE" | "VALIDE" | "REFUSE";
}

// ----- Aidant (caregiver public profile) -----
// Mirrors the backend `Aidant` entity from the UML data model:
//   aidant_id, specialite, disponibilite, statut_validation,
//   note_moyenne, zone_intervention (+ inherited User fields).
export type StatutValidation = "EN_ATTENTE" | "VALIDE" | "REFUSE";

export interface Aidant {
  id: string;
  name: string;
  role: string; // job title, e.g. "Aide-soignant(e)"
  city: string;
  rating: number;
  reviews: number;
  exp: number; // years of experience
  specs: string[];
  available: boolean;
  img: string;
  photoProfil?: string;
  phone?: string;
  // --- UML-aligned fields ---
  specialite?: string;
  disponibilite?: boolean;
  statutValidation?: StatutValidation;
  cinUrl?: string;        // For admin verification
  diplomeUrl?: string;    // For admin verification
  refusalReason?: string; // If status is REFUSE
  noteMoyenne?: number;
  zoneIntervention?: string;
  createdAt?: number | string;
}


// ----- Bookings -----
export type BookingStatus =
  | "En attente"
  | "Acceptée"
  | "En cours"
  | "Terminée"
  | "Refusée"
  | "Annulée";

export type ProfileType = "elderly" | "handicap";

export interface BookingTimelineEvent {
  at: string; // ISO
  label: string;
}

export interface Booking {
  id: string;
  service: string;
  serviceIcon?: string;
  profile: ProfileType;
  beneficiaryName: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  duration: number; // hours
  address: string;
  city: string;
  notes: string;
  aidant: string;
  aidantId?: string;
  status: BookingStatus;
  createdAt: string;
  createdBy: string;
  price: number;
  timeline: BookingTimelineEvent[];
  rating?: number;       // 1..5 — set by bénéficiaire/famille
  ratingComment?: string;
}

export type CreateBookingPayload = Omit<
  Booking,
  "id" | "createdAt" | "status" | "timeline"
>;

// ----- Generic API errors -----
export interface ApiError {
  status: number;
  code?: string;
  message: string;
  details?: unknown;
}
