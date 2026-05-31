import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  CalendarClock,
  Search,
  Star,
  Plus,
  HeartHandshake,
  Activity,
  Clock,
  CheckCircle2,
  MapPin,
  ArrowUpRight,
  Phone,
  Sparkles,
} from "lucide-react";
import { DashboardShell, StatCard, StatusPill } from "@/components/dashboard/DashboardShell";
import { InterventionTimeline } from "@/components/dashboard/InterventionTimeline";
import { VerificationBanner } from "@/components/dashboard/VerificationBanner";
import { ContactDialog, type ContactMode } from "@/components/site/ContactDialog";
import { useAuth } from "@/lib/auth";
import { bookingsStore, useBookingsSubscription, type Booking } from "@/lib/bookings";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard/beneficiaire")({
  component: BeneficiaireDashboard,
  head: () => ({ meta: [{ title: "Espace bénéficiaire — AMANAH" }] }),
});

function scrollTo(id: string) {
  if (typeof document === "undefined") return;
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  else window.scrollTo({ top: 0, behavior: "smooth" });
}

function BeneficiaireDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [contact, setContact] = useState<{ mode: ContactMode; name: string } | null>(null);

  const NAV = [
    { label: "Accueil", icon: LayoutDashboard, onClick: () => scrollTo("hero") },
    { label: "Mes interventions", icon: CalendarClock, onClick: () => scrollTo("interventions") },
    { label: "Trouver un aidant", to: "/aidants", icon: Search },
    { label: "Mes notes", icon: Star, onClick: () => scrollTo("ratings") },
  ];

  const refresh = () => {
    if (!user) return;
    setBookings(bookingsStore.forBeneficiary({ email: user.email, name: user.name }));
  };
  useEffect(() => {
    refresh();
    return useBookingsSubscription(refresh);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.email]);

  // Hydrate local rating state from persisted bookings.
  useEffect(() => {
    const next: Record<string, number> = {};
    for (const b of bookings) if (typeof b.rating === "number") next[b.id] = b.rating;
    setRatings(next);
  }, [bookings]);

  const upcoming = bookings.filter((b) => b.status !== "Terminée" && b.status !== "Refusée");
  const done = bookings.filter((b) => b.status === "Terminée");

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
      .then(() => toast.success(`Merci ! Vous avez noté ${aidant} ${n}/5`))
      .catch(() => {
        setRatings((r) => {
          const { [id]: _, ...rest } = r;
          return rest;
        });
        toast.error("Impossible d'enregistrer la note.");
      });
  };


  return (
    <DashboardShell nav={NAV} role="beneficiaire" title="Espace bénéficiaire">
      {user?.statutValidation && (
        <div className="mb-6">
          <VerificationBanner status={user.statutValidation} refusalReason={user.refusalReason} />
        </div>
      )}
      <section id="hero" className="relative overflow-hidden rounded-3xl border border-border bg-surface p-8 sm:p-10 scroll-mt-24">
        <div className="absolute -right-32 -top-32 h-80 w-80 rounded-full bg-primary/20 blur-3xl" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-script text-2xl text-primary">Salam, {user?.name?.split(" ")[0]}</p>
            <h1 className="mt-1 font-display text-4xl text-foreground sm:text-5xl">
              Vous n'êtes jamais seul·e.
            </h1>
            <p className="mt-3 max-w-xl text-sm text-muted-foreground">
              Demandez l'aide d'un aidant qualifié, suivez vos interventions et notez la qualité du
              service.
            </p>
          </div>
          <Link
            to="/booking"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-[1.04]"
          >
            <Plus className="h-4 w-4" /> Nouvelle demande
          </Link>
        </div>
      </section>

      <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Activity} label="Interventions actives" value={String(upcoming.length)} />
        <StatCard icon={CheckCircle2} label="Interventions terminées" value={String(done.length)} />
        <StatCard
          icon={Clock}
          label="Heures cumulées"
          value={`${done.reduce((a, b) => a + b.duration, 0)}h`}
        />
        <StatCard
          icon={HeartHandshake}
          label="Aidants connus"
          value={String(new Set(bookings.map((b) => b.aidant)).size)}
        />
      </section>

      <section id="interventions" className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr] scroll-mt-24">
        <div className="rounded-3xl border border-border bg-surface">
          <header className="flex items-center justify-between border-b border-border p-6">
            <div>
              <h2 className="font-display text-2xl">Mes prochaines interventions</h2>
              <p className="text-sm text-muted-foreground">
                Suivez en temps réel l'arrivée de votre aidant
              </p>
            </div>
            <Link
              to="/booking"
              className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
            >
              Réserver <ArrowUpRight className="h-4 w-4" />
            </Link>
          </header>
          {upcoming.length === 0 ? (
            <EmptyState />
          ) : (
            <ul className="divide-y divide-border">
              {upcoming.map((b) => (
                <li key={b.id} className="p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold">{b.aidant}</p>
                        <StatusPill status={b.status} />
                        <span className="text-xs text-muted-foreground">#{b.id}</span>
                      </div>
                      <p className="mt-1 text-sm text-primary">{b.service}</p>
                      <p className="mt-2 inline-flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {b.date} · {b.time} · {b.duration}h
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3" /> {b.city}
                        </span>
                      </p>
                    </div>
                    <button
                      onClick={() => setContact({ mode: "call", name: b.aidant })}
                      className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-xs font-semibold hover:border-primary hover:text-primary"
                    >
                      <Phone className="h-3.5 w-3.5" /> Appeler
                    </button>
                  </div>
                  <div className="mt-4">
                    <InterventionTimeline status={b.status} />
                  </div>
                  {/* Timeline events */}
                  <ol className="mt-5 space-y-2">
                    {b.timeline.slice(-4).map((t, i) => (
                      <li key={i} className="flex items-start gap-3 text-xs">
                        <span className="mt-1 h-2 w-2 rounded-full bg-primary" />
                        <span className="text-muted-foreground">
                          {new Date(t.at).toLocaleString("fr-FR", {
                            dateStyle: "short",
                            timeStyle: "short",
                          })}
                        </span>
                        <span className="text-foreground">{t.label}</span>
                      </li>
                    ))}
                  </ol>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-6">
          <div id="ratings" className="rounded-3xl border border-border bg-surface p-6 scroll-mt-24">
            <h3 className="font-display text-xl">Notez vos derniers aidants</h3>
            {done.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                Aucune intervention terminée pour le moment.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {done.slice(0, 3).map((b) => (
                  <li
                    key={b.id}
                    className="rounded-2xl border border-border bg-background p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold">{b.aidant}</p>
                        <p className="text-xs text-muted-foreground">{b.service}</p>
                      </div>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <button
                            key={s}
                            onClick={() => rate(b.id, s, b.aidant)}
                            aria-label={`Noter ${s}`}
                          >
                            <Star
                              className={`h-4 w-4 transition-colors ${
                                (ratings[b.id] ?? 0) >= s
                                  ? "fill-primary text-primary"
                                  : "text-muted-foreground hover:text-primary"
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-3xl border border-border bg-primary-gradient p-6 text-primary-foreground">
            <Sparkles className="h-7 w-7" />
            <h3 className="mt-3 font-display text-2xl">Besoin d'aide rapide ?</h3>
            <p className="mt-2 text-sm opacity-90">
              Réservez en moins d'une minute. Un aidant proche de chez vous répond sous 1 heure.
            </p>
            <Link
              to="/booking"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-background px-5 py-3 text-sm font-semibold text-foreground"
            >
              Réserver maintenant <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
      <ContactDialog
        open={!!contact}
        mode={contact?.mode ?? "call"}
        name={contact?.name ?? ""}
        onClose={() => setContact(null)}
      />
    </DashboardShell>
  );
}

function EmptyState() {
  return (
    <div className="p-10 text-center">
      <p className="font-display text-xl">Aucune intervention en cours</p>
      <p className="mt-2 text-sm text-muted-foreground">
        Réservez votre premier aidant pour commencer.
      </p>
      <Link
        to="/booking"
        className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-glow"
      >
        <Plus className="h-4 w-4" /> Réserver
      </Link>
    </div>
  );
}
