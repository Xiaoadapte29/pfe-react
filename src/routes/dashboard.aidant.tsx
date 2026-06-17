import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  CalendarClock,
  Inbox,
  Star,
  Wallet,
  CheckCircle2,
  XCircle,
  Clock,
  MapPin,
  ToggleRight,
  ToggleLeft,
  TrendingUp,
  Phone,
  Play,
} from "lucide-react";
import { DashboardShell, StatCard, StatusPill } from "@/components/dashboard/DashboardShell";
import { InterventionTimeline } from "@/components/dashboard/InterventionTimeline";
import { AvailabilityCalendar } from "@/components/dashboard/AvailabilityCalendar";
import { VerificationBanner } from "@/components/dashboard/VerificationBanner";
import { bookingsStore, useBookingsSubscription, type Booking } from "@/lib/bookings";
import { useAuth } from "@/lib/auth";
import { aidantsService } from "@/services/aidants.service";
import type { Aidant } from "@/types/models";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard/aidant")({
  component: AidantDashboard,
  head: () => ({ meta: [{ title: "Espace aidant — AMANAH" }] }),
});

function scrollTo(id: string) {
  if (typeof document === "undefined") return;
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  else window.scrollTo({ top: 0, behavior: "smooth" });
}

function AidantDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [available, setAvailable] = useState(true);
  const [aidantProfile, setAidantProfile] = useState<Aidant | null>(null);

  const NAV = [
    { label: "Vue d'ensemble", icon: LayoutDashboard, onClick: () => scrollTo("hero") },
    { label: "Demandes", icon: Inbox, onClick: () => scrollTo("requests") },
    { label: "Mon planning", icon: CalendarClock, onClick: () => scrollTo("planning") },
    { label: "Revenus", icon: Wallet, onClick: () => scrollTo("earnings") },
  ];

  useEffect(() => {
    if (!user) return;
    let alive = true;
    aidantsService
      .get(user.id)
      .then((a) => alive && setAidantProfile(a))
      .catch(() =>
alive &&
setAidantProfile({
id:user.id,
statutValidation:"EN_ATTENTE"
} as Aidant)
);
    const unsub = aidantsService.subscribe(() => {
      aidantsService
        .get(user.id)
        .then((a) => alive && setAidantProfile(a))
        .catch(() => {});
    });
    return () => {
      alive = false;
      unsub();
    };
  }, [user]);

  // Aidant only sees bookings assigned to them.
  const refresh = () => {
    if (!user) return;
    setBookings(bookingsStore.forAidant(user.name));
  };
  useEffect(() => {
    refresh();
    return useBookingsSubscription(refresh);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.name]);

  const update = (id: string, status: Booking["status"], label: string) => {
    bookingsStore.update(id, { status }, label);
    toast.success(label);
  };

  const pending = bookings.filter((b) => b.status === "En attente");
  const accepted = bookings.filter((b) => b.status === "Acceptée" || b.status === "En cours");
  const done = bookings.filter((b) => b.status === "Terminée");
  const earnings = done.reduce((a, b) => a + b.price, 0);

  const toggleAvailability = () => {
    setAvailable((v) => {
      toast(v ? "Vous êtes maintenant indisponible" : "Vous êtes de nouveau disponible !");
      return !v;
    });
  };

  return (
    <DashboardShell nav={NAV} role="aidant" title="Espace aidant">
      {aidantProfile && (
        <div className="mb-6">
          <VerificationBanner
            status={aidantProfile.statutValidation ?? "EN_ATTENTE"}
            refusalReason={aidantProfile.refusalReason}
          />
        </div>
      )}
      <section id="hero" className="relative overflow-hidden rounded-3xl border border-border bg-surface p-8 sm:p-10 scroll-mt-24">
        <div className="absolute -right-32 -top-32 h-80 w-80 rounded-full bg-primary/20 blur-3xl" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-script text-2xl text-primary">Salam aleykoum, {user?.name?.split(" ")[0]}</p>
            <h1 className="mt-1 font-display text-4xl text-foreground sm:text-5xl">
              Prêt à prendre soin aujourd'hui ?
            </h1>
            <p className="mt-3 max-w-xl text-sm text-muted-foreground">
              Acceptez ou refusez les demandes, gérez votre planning et faites grandir votre
              réputation auprès des familles.
            </p>
          </div>
          <button
            onClick={toggleAvailability}
            className={`inline-flex items-center gap-2 rounded-full border px-6 py-3.5 text-sm font-semibold transition-all ${
              available
                ? "border-primary bg-primary/15 text-primary"
                : "border-border bg-background text-foreground"
            }`}
          >
            {available ? <ToggleRight className="h-5 w-5" /> : <ToggleLeft className="h-5 w-5" />}
            {available ? "Disponible" : "Indisponible"}
          </button>
        </div>
      </section>

      <section id="earnings" className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 scroll-mt-24">
        <StatCard icon={Inbox} label="Demandes en attente" value={String(pending.length)} />
        <StatCard icon={CheckCircle2} label="Interventions ce mois" value={String(done.length + accepted.length)} />
        <StatCard icon={Star} label="Note moyenne" value="4.9" trend="98% satisfaction" />
        <StatCard icon={Wallet} label="Revenus du mois" value={`${earnings} DH`} trend="↑ vs mois dernier" />
      </section>

      <section id="requests" className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr] scroll-mt-24">
        <div className="rounded-3xl border border-border bg-surface">
          <header className="flex items-center justify-between border-b border-border p-6">
            <div>
              <h2 className="font-display text-2xl text-foreground">Mes demandes</h2>
              <p className="text-sm text-muted-foreground">
                {pending.length} en attente · {accepted.length} en cours
              </p>
            </div>
          </header>
          {bookings.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-display text-xl">Aucune demande pour le moment</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Restez disponible pour recevoir de nouvelles demandes.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {bookings.map((d) => (
                <li key={d.id} className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-foreground">{d.beneficiaryName}</p>
                        <span className="text-xs text-muted-foreground">#{d.id}</span>
                        <StatusPill status={d.status} />
                      </div>
                      <p className="mt-1 text-sm text-primary">{d.service}</p>
                      {d.notes && (
                        <p className="mt-2 text-sm text-muted-foreground">{d.notes}</p>
                      )}
                      <p className="mt-3 inline-flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {d.date} · {d.time} · {d.duration}h
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3" /> {d.city}
                        </span>
                        <span className="text-primary font-semibold">{d.price} DH</span>
                      </p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <InterventionTimeline status={d.status} compact />
                  </div>
                  <div className="mt-5 flex flex-wrap gap-3">
                    {d.status === "En attente" && (
                      <>
                        <button
                          onClick={() => update(d.id, "Acceptée", "Demande acceptée")}
                          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground shadow-glow hover:scale-[1.03] transition-transform"
                        >
                          <CheckCircle2 className="h-4 w-4" /> Accepter
                        </button>
                        <button
                          onClick={() => update(d.id, "Refusée", "Demande refusée")}
                          className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-xs font-semibold text-foreground hover:border-rose-400 hover:text-rose-300"
                        >
                          <XCircle className="h-4 w-4" /> Refuser
                        </button>
                      </>
                    )}
                    {d.status === "Acceptée" && (
                      <button
                        onClick={() => update(d.id, "En cours", "Intervention démarrée")}
                        className="inline-flex items-center gap-2 rounded-full bg-primary/15 px-5 py-2.5 text-xs font-semibold text-primary"
                      >
                        <Play className="h-4 w-4" /> Démarrer l'intervention
                      </button>
                    )}
                    {d.status === "En cours" && (
                      <button
                        onClick={() => update(d.id, "Terminée", "Intervention terminée")}
                        className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-5 py-2.5 text-xs font-semibold text-emerald-300"
                      >
                        <CheckCircle2 className="h-4 w-4" /> Marquer comme terminée
                      </button>
                    )}
                    <button
                      onClick={() => toast(`Appel de ${d.beneficiaryName}...`, { icon: "📞" })}
                      className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-xs font-semibold hover:border-primary hover:text-primary"
                    >
                      <Phone className="h-3.5 w-3.5" /> Contacter
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-6">
          <div id="planning" className="rounded-3xl border border-border bg-surface p-6 scroll-mt-24">
            <h3 className="font-display text-xl text-foreground">Planning à venir</h3>
            <ul className="mt-4 space-y-3">
              {accepted.length === 0 && (
                <li className="text-sm text-muted-foreground">Aucune intervention planifiée.</li>
              )}
              {accepted.slice(0, 4).map((p) => (
                <li
                  key={p.id}
                  className="flex items-center gap-4 rounded-2xl border border-border bg-background p-4"
                >
                  <div className="grid h-14 w-14 place-items-center rounded-xl bg-primary/15 text-primary">
                    <span className="font-display text-sm">
                      {new Date(p.date).toLocaleDateString("fr-FR", {
                        weekday: "short",
                      }).slice(0, 3)}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-foreground">{p.beneficiaryName}</p>
                    <p className="text-xs text-muted-foreground">{p.service}</p>
                    <p className="mt-1 text-xs text-primary">
                      {p.time} · {p.duration}h
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <Link
            to="/aidants"
            className="block rounded-3xl border border-border bg-primary-gradient p-6 text-primary-foreground hover:scale-[1.01] transition-transform"
          >
            <TrendingUp className="h-7 w-7" />
            <h3 className="mt-3 font-display text-2xl">Boostez votre profil</h3>
            <p className="mt-2 text-sm opacity-90">
              Vous êtes dans le top 10% des aidants. Continuez ainsi pour rester visible.
            </p>
          </Link>
        </div>
      </section>

      {user && (
        <section className="mt-6 scroll-mt-24">
          <AvailabilityCalendar userId={user.id} />
        </section>
      )}
    </DashboardShell>
  );
}
