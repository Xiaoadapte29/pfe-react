import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard,
  Users,
  CalendarClock,
  Star,
  Plus,
  ArrowUpRight,
  HeartHandshake,
  Activity,
  Clock,
  CheckCircle2,
  MapPin,
  Phone,
  MessageSquare,
  X,
  Accessibility,
  PersonStanding,
  
} from "lucide-react";
import { DashboardShell, StatCard, StatusPill } from "@/components/dashboard/DashboardShell";
import { InterventionTimeline } from "@/components/dashboard/InterventionTimeline";
import { VerificationBanner } from "@/components/dashboard/VerificationBanner";
import { ContactDialog, type ContactMode } from "@/components/site/ContactDialog";
import { useAuth } from "@/lib/auth";
import {
  bookingsStore,
  useBookingsSubscription,
  type Booking,
  type ProfileType,
} from "@/lib/bookings";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard/famille")({
  component: FamilleDashboard,
  head: () => ({ meta: [{ title: "Espace famille — AMANAH" }] }),
});

function scrollTo(id: string) {
  if (typeof document === "undefined") return;
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  else window.scrollTo({ top: 0, behavior: "smooth" });
}

const PROFILE_META: Record<string, { icon: typeof PersonStanding; label: string }> = {
  elderly: { icon: PersonStanding, label: "Personne âgée" },
  handicap: { icon: Accessibility, label: "Handicap" },
};
const DEFAULT_PROFILE_META = { icon: PersonStanding, label: "Bénéficiaire" };
const profileMeta = (p: ProfileType | string | undefined) =>
  (p && PROFILE_META[p as string]) || DEFAULT_PROFILE_META;

function FamilleDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [active, setActive] = useState<Booking | null>(null);
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [contact, setContact] = useState<{ mode: ContactMode; name: string } | null>(null);

  const refresh = () => {
    if (!user) return;
    setBookings(bookingsStore.forUser(user.email));
  };
  useEffect(() => {
    refresh();
    return useBookingsSubscription(refresh);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.email]);

  useEffect(() => {
    const next: Record<string, number> = {};
    for (const b of bookings) if (typeof b.rating === "number") next[b.id] = b.rating;
    setRatings(next);
  }, [bookings]);

  const stats = useMemo(() => {
    const active = bookings.filter((b) => b.status === "En cours" || b.status === "Acceptée");
    const done = bookings.filter((b) => b.status === "Terminée");
    const hours = done.reduce((a, b) => a + b.duration, 0);
    return {
      active: active.length,
      done: done.length,
      hours,
      benefs: new Set(bookings.map((b) => b.beneficiaryName)).size,
    };
  }, [bookings]);

  const benefs = useMemo(() => {
    const map = new Map<string, { name: string; profile: ProfileType; city: string }>();
    bookings.forEach((b) => {
      if (!map.has(b.beneficiaryName))
        map.set(b.beneficiaryName, {
          name: b.beneficiaryName,
          profile: b.profile,
          city: b.city,
        });
    });
    return Array.from(map.values());
  }, [bookings]);

  const cancel = (id: string) => {
    bookingsStore.update(id, { status: "Refusée" }, "Annulé par la famille");
    toast.success("Réservation annulée");
    setActive(null);
  };

  const rate = (id: string, n: number, aidant: string) => {
    const b = bookings.find((x) => x.id === id);
    if (!b || b.status !== "Terminée") {
      toast.error("Seules les interventions terminées peuvent être notées.");
      return;
    }
    if (typeof b.rating === "number") {
      toast.info("Vous avez déjà noté cette intervention.");
      return;
    }
    setRatings((r) => ({ ...r, [id]: n }));
    void bookingsStore
      .rate(id, n)
      .then(() => toast.success(`Merci d'avoir noté ${aidant} ${n}/5`))
      .catch(() => {
        setRatings((r) => {
          const { [id]: _, ...rest } = r;
          return rest;
        });
        toast.error("Impossible d'enregistrer la note.");
      });
  };

  const NAV = [
    { label: "Vue d'ensemble", icon: LayoutDashboard, onClick: () => scrollTo("hero") },
    { label: "Bénéficiaires", icon: Users, onClick: () => scrollTo("benefs") },
    { label: "Interventions", icon: CalendarClock, onClick: () => scrollTo("interventions") },
    { label: "Évaluations", icon: Star, onClick: () => scrollTo("ratings") },
  ];

  return (
    <DashboardShell nav={NAV} role="famille" title="Espace famille">
      {user?.statutValidation && (
        <div className="mb-6">
          <VerificationBanner status={user.statutValidation} refusalReason={user.refusalReason} />
        </div>
      )}
      {/* Hero */}
      <section id="hero" className="relative overflow-hidden rounded-3xl border border-border bg-primary-gradient p-8 sm:p-10 scroll-mt-24">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/15 blur-3xl" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-primary-foreground">
            <p className="font-script text-2xl">Bienvenue,</p>
            <h1 className="mt-1 font-display text-4xl sm:text-5xl">Restez proche des vôtres.</h1>
            <p className="mt-3 max-w-xl text-sm opacity-90">
              Suivez en temps réel les interventions auprès de vos parents, validez les demandes
              et notez vos aidants en toute simplicité.
            </p>
          </div>
          <Link
            to="/booking"
            className="inline-flex items-center gap-2 rounded-full bg-background px-6 py-3.5 text-sm font-semibold text-foreground shadow-soft transition-transform hover:scale-[1.04]"
          >
            <Plus className="h-4 w-4" /> Nouvelle demande
          </Link>
        </div>
      </section>

      {/* Stats */}
      <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Activity} label="Interventions actives" value={String(stats.active)} />
        <StatCard icon={CheckCircle2} label="Terminées" value={String(stats.done)} />
        <StatCard icon={Clock} label="Heures cumulées" value={`${stats.hours}h`} />
        <StatCard icon={HeartHandshake} label="Bénéficiaires suivis" value={String(stats.benefs)} />
      </section>

      {/* Interventions table + sidebar */}
      <section id="interventions" className="mt-6 grid gap-6 lg:grid-cols-[1.7fr_1fr] scroll-mt-24">
        <div className="rounded-3xl border border-border bg-surface">
          <header className="flex items-center justify-between border-b border-border p-6">
            <div>
              <h2 className="font-display text-2xl text-foreground">Suivi des interventions</h2>
              <p className="text-sm text-muted-foreground">Cliquez pour voir le détail en direct</p>
            </div>
            <Link
              to="/booking"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
            >
              Réserver <ArrowUpRight className="h-4 w-4" />
            </Link>
          </header>
          {bookings.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-display text-xl">Aucune intervention pour le moment</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Réservez votre premier aidant pour vos proches.
              </p>
              <Link
                to="/booking"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-glow"
              >
                <Plus className="h-4 w-4" /> Réserver
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {bookings.map((b) => {
                const Icon = profileMeta(b.profile).icon;
                return (
                  <li key={b.id}>
                    <button
                      onClick={() => setActive(b)}
                      className="flex w-full flex-col gap-3 p-5 text-left hover:bg-background/50 sm:flex-row sm:items-center sm:gap-5"
                    >
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-primary-gradient text-sm font-bold text-primary-foreground">
                        {b.aidant
                          .split(" ")
                          .map((p) => p[0])
                          .join("")
                          .slice(0, 2)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-foreground">{b.aidant}</p>
                        <p className="text-xs text-muted-foreground">
                          <Icon className="inline h-3 w-3" /> {b.service} · pour{" "}
                          <span className="text-foreground">{b.beneficiaryName}</span>
                        </p>
                        <p className="mt-1 inline-flex items-center gap-3 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" /> {b.date} · {b.time}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3" /> {b.city}
                          </span>
                        </p>
                      </div>
                      <StatusPill status={b.status} />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="space-y-6">
          <div id="benefs" className="rounded-3xl border border-border bg-surface p-6 scroll-mt-24">
            <h3 className="font-display text-xl text-foreground">Vos proches</h3>
            <ul className="mt-4 space-y-3">
              {benefs.length === 0 && (
                <li className="text-sm text-muted-foreground">
                  Ajoutez votre premier proche en créant une réservation.
                </li>
              )}
              {benefs.map((b) => {
                const Icon = profileMeta(b.profile).icon;
                return (
                  <li
                    key={b.name}
                    className="flex items-center gap-4 rounded-2xl border border-border bg-background p-4"
                  >
                    <span className="grid h-12 w-12 place-items-center rounded-full bg-primary/15 text-primary">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-foreground">{b.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {profileMeta(b.profile).label}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground">{b.city}</span>
                  </li>
                );
              })}
            </ul>
            <Link
              to="/booking"
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border border-dashed border-border px-4 py-3 text-sm font-semibold text-foreground hover:border-primary hover:text-primary"
            >
              <Plus className="h-4 w-4" /> Réserver pour un proche
            </Link>
          </div>

          <div id="ratings" className="rounded-3xl border border-border bg-surface p-6 scroll-mt-24">
            <h3 className="font-display text-xl text-foreground">Notez vos aidants</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Aidez la communauté en partageant votre expérience.
            </p>
            <div className="mt-4 space-y-3">
              {bookings
                .filter((b) => b.status === "Terminée")
                .slice(0, 3)
                .map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center justify-between rounded-xl bg-background p-3"
                  >
                    <span className="text-sm text-foreground">{b.aidant}</span>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          key={s}
                          onClick={() => rate(b.id, s, b.aidant)}
                          aria-label={`${s} étoile${s > 1 ? "s" : ""}`}
                        >
                          <Star
                            className={`h-4 w-4 ${
                              (ratings[b.id] ?? 0) >= s
                                ? "fill-primary text-primary"
                                : "text-muted-foreground hover:text-primary"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              {bookings.filter((b) => b.status === "Terminée").length === 0 && (
                <p className="text-xs text-muted-foreground">
                  Pas encore d'intervention à noter.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Detail modal */}
      {active && (
        <BookingDetailModal
          booking={active}
          onClose={() => setActive(null)}
          onCancel={cancel}
          onContact={(mode) => setContact({ mode, name: active.aidant })}
        />
      )}
      <ContactDialog
        open={!!contact}
        mode={contact?.mode ?? "call"}
        name={contact?.name ?? ""}
        onClose={() => setContact(null)}
      />
    </DashboardShell>
  );
}

function BookingDetailModal({
  booking,
  onClose,
  onCancel,
  onContact,
}: {
  booking: Booking;
  onClose: () => void;
  onCancel: (id: string) => void;
  onContact: (mode: ContactMode) => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-background/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl rounded-3xl border border-border bg-surface p-8 shadow-glow"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Fermer"
          className="absolute right-5 top-5 grid h-9 w-9 place-items-center rounded-full border border-border hover:border-primary hover:text-primary"
        >
          <X className="h-4 w-4" />
        </button>
        <p className="font-script text-2xl text-primary">Intervention {booking.id}</p>
        <h3 className="mt-1 font-display text-3xl">{booking.service}</h3>
        <div className="mt-2 flex items-center gap-2">
          <StatusPill status={booking.status} />
          <span className="text-xs text-muted-foreground">
            Pour {booking.beneficiaryName} · {profileMeta(booking.profile).label}
          </span>
        </div>

        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          <Row label="Aidant" value={booking.aidant} />
          <Row label="Date & heure" value={`${booking.date} · ${booking.time}`} />
          <Row label="Durée" value={`${booking.duration}h`} />
          <Row label="Adresse" value={`${booking.address}, ${booking.city}`} />
          <Row label="Total estimé" value={`${booking.price} DH`} />
          <Row label="Notes" value={booking.notes || "—"} />
        </dl>

        <div className="mt-7">
          <InterventionTimeline status={booking.status} />
        </div>

        <div className="mt-7">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Suivi en direct
          </p>
          <ol className="mt-4 space-y-3 border-l-2 border-border pl-5">
            {booking.timeline.map((t, i) => (
              <li key={i} className="relative">
                <span className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full bg-primary shadow-glow" />
                <p className="text-sm font-semibold text-foreground">{t.label}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(t.at).toLocaleString("fr-FR", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            onClick={() => onContact("call")}
            className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-3 text-sm font-semibold hover:border-primary hover:text-primary"
          >
            <Phone className="h-4 w-4" /> Appeler l'aidant
          </button>
          <button
            onClick={() => onContact("message")}
            className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-3 text-sm font-semibold hover:border-primary hover:text-primary"
          >
            <MessageSquare className="h-4 w-4" /> Message
          </button>
          {booking.status !== "Terminée" && booking.status !== "Refusée" && (
            <button
              onClick={() => onCancel(booking.id)}
              className="ml-auto inline-flex items-center gap-2 rounded-full bg-rose-500/15 px-5 py-3 text-sm font-semibold text-rose-300 hover:bg-rose-500 hover:text-white"
            >
              <X className="h-4 w-4" /> Annuler
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-background p-4">
      <p className="text-[11px] uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-semibold text-foreground">{value}</p>
    </div>
  );
}
