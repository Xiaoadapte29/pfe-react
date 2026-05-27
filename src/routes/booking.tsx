import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { useAuth } from "@/lib/auth";
import { bookingsStore, type ProfileType } from "@/lib/bookings";
import { aidantsStore } from "@/lib/aidants";
import { toast } from "sonner";
import {
  ArrowUpRight,
  Stethoscope,
  Utensils,
  Bus,
  HandHeart,
  Bath,
  HeartPulse,
  Accessibility,
  PersonStanding,
  Shield,
  CalendarDays,
  Clock,
  MapPin,
  User,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

interface BookingSearch {
  aidant?: string;
  service?: string;
}

export const Route = createFileRoute("/booking")({
  component: BookingPage,
  validateSearch: (s: Record<string, unknown>): BookingSearch => ({
    aidant: typeof s.aidant === "string" ? s.aidant : undefined,
    service: typeof s.service === "string" ? s.service : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Réserver une intervention — AMANAH" },
      {
        name: "description",
        content:
          "Planifiez une intervention à domicile : choisissez le service, la date, l'aidant et l'adresse.",
      },
    ],
  }),
});

const SERVICES = [
  { id: "Assistance médicale", icon: Stethoscope, price: 120, desc: "Soins, traitements, suivi" },
  { id: "Aide quotidienne", icon: Utensils, price: 80, desc: "Repas, ménage, courses" },
  { id: "Mobilité & sortie", icon: Bus, price: 100, desc: "Transport, sorties" },
  { id: "Compagnie & soutien", icon: HandHeart, price: 70, desc: "Présence, conversation" },
  { id: "Hygiène & confort", icon: Bath, price: 110, desc: "Toilette, soins du corps" },
  { id: "Réadaptation légère", icon: HeartPulse, price: 130, desc: "Exercices doux, mobilité" },
];

const PROFILES: { id: ProfileType; label: string; icon: typeof Accessibility; desc: string }[] = [
  { id: "elderly", label: "Personne âgée", icon: PersonStanding, desc: "Soin & accompagnement senior" },
  { id: "handicap", label: "Situation de handicap", icon: Accessibility, desc: "Aide adaptée à l'autonomie" },
];

const STATIC_AIDANTS = [
  "Salma El Amrani",
  "Yassine Bennis",
  "Fatima Zahra",
  "Imane Chraibi",
  "Rachid Belkadi",
  "Nadia Kabbaj",
];

const CITIES = ["Casablanca", "Rabat", "Marrakech", "Fès", "Tanger", "Agadir", "Oujda", "Tétouan"];

function BookingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const search = useSearch({ from: "/booking" });

  const [step, setStep] = useState(1);
  const [profile, setProfile] = useState<ProfileType>("elderly");
  const [service, setService] = useState(search.service ?? SERVICES[0].id);
  const [date, setDate] = useState(new Date(Date.now() + 86400000).toISOString().slice(0, 10));
  const [time, setTime] = useState("10:00");
  const [duration, setDuration] = useState(2);
  const [beneficiaryName, setBeneficiaryName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Casablanca");
  const [notes, setNotes] = useState("");
  const [allAidants, setAllAidants] = useState<string[]>(STATIC_AIDANTS);
  const [aidant, setAidant] = useState(search.aidant ?? STATIC_AIDANTS[0]);
  const [confirmed, setConfirmed] = useState<string | null>(null);

  const selectedService = useMemo(
    () => SERVICES.find((s) => s.id === service) ?? SERVICES[0],
    [service]
  );
  const price = selectedService.price * duration;

  useEffect(() => {
    if (user?.name) setBeneficiaryName((n) => n || user.name);
  }, [user]);

  useEffect(() => {
    const sync = () => {
      const reg = aidantsStore.list().map((a) => a.name);
      const merged = Array.from(new Set([...(search.aidant ? [search.aidant] : []), ...reg, ...STATIC_AIDANTS]));
      setAllAidants(merged);
    };
    sync();
    return aidantsStore.subscribe(sync);
  }, [search.aidant]);

  useEffect(() => {
    // If user navigated from an aidant card, jump straight to details and notify.
    if (search.aidant) {
      setAidant(search.aidant);
      setStep((s) => (s < 3 ? 3 : s));
      toast.success(`Aidant sélectionné : ${search.aidant}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search.aidant]);

  const next = () => setStep((s) => Math.min(s + 1, 4));
  const prev = () => setStep((s) => Math.max(s - 1, 1));

  const submit = () => {
    if (!user) {
      toast.error("Veuillez vous connecter pour réserver");
      navigate({ to: "/login" });
      return;
    }
    if (!beneficiaryName.trim() || !address.trim()) {
      toast.error("Merci de remplir le bénéficiaire et l'adresse");
      setStep(3);
      return;
    }
    const created = bookingsStore.add({
      service,
      profile,
      beneficiaryName: beneficiaryName.trim(),
      date,
      time,
      duration,
      address: address.trim(),
      city,
      notes: notes.trim(),
      aidant,
      price,
      createdBy: user.email,
    });
    setConfirmed(created.id);
    toast.success(`Réservation ${created.id} créée !`);
  };

  if (confirmed) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <SiteHeader />
        <main className="mx-auto max-w-2xl px-6 py-32 text-center">
          <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-primary/15 text-primary">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <p className="font-script mt-6 text-3xl text-primary">Demande envoyée</p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl">Réservation confirmée !</h1>
          <p className="mt-4 text-muted-foreground">
            Référence <span className="text-primary font-semibold">{confirmed}</span>. L'aidant{" "}
            <span className="text-foreground font-semibold">{aidant}</span> recevra votre demande.
            Vous pourrez suivre l'intervention depuis votre tableau de bord.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => {
                if (!user) return navigate({ to: "/login" });
                const dest =
                  user.role === "aidant"
                    ? "/dashboard/aidant"
                    : user.role === "admin"
                      ? "/dashboard/admin"
                      : user.role === "beneficiaire"
                        ? "/dashboard/beneficiaire"
                        : "/dashboard/famille";
                navigate({ to: dest });
              }}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-4 text-sm font-semibold text-primary-foreground shadow-glow"
            >
              Voir mon tableau de bord <ArrowUpRight className="h-4 w-4" />
            </button>
            <Link
              to="/booking"
              onClick={() => {
                setConfirmed(null);
                setStep(1);
              }}
              className="inline-flex items-center gap-2 rounded-full border border-border px-7 py-4 text-sm font-semibold hover:border-primary hover:text-primary"
            >
              Nouvelle réservation
            </Link>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="pt-28 pb-20">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <div className="text-center">
            <p className="sparkle inline-flex text-xs font-semibold uppercase tracking-[0.3em] text-foreground/70">
              Réservation
            </p>
            <h1 className="mt-5 font-display text-4xl sm:text-5xl lg:text-6xl">
              Planifiez votre <span className="text-primary">intervention</span>.
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
              Quatre étapes simples pour confier votre proche à un aidant qualifié AMANAH.
            </p>
          </div>

          {/* Stepper */}
          <ol className="mx-auto mt-12 grid max-w-3xl grid-cols-4 gap-2">
            {["Profil", "Service", "Détails", "Confirmation"].map((label, i) => {
              const n = i + 1;
              const active = step >= n;
              return (
                <li key={label} className="flex flex-col items-center">
                  <span
                    className={`grid h-10 w-10 place-items-center rounded-full border text-sm font-semibold transition-all ${
                      active
                        ? "border-primary bg-primary text-primary-foreground shadow-glow"
                        : "border-border bg-surface text-muted-foreground"
                    }`}
                  >
                    {n}
                  </span>
                  <span
                    className={`mt-2 text-center text-[11px] uppercase tracking-widest sm:text-xs ${
                      active ? "text-foreground" : "text-muted-foreground"
                    }`}
                  >
                    {label}
                  </span>
                </li>
              );
            })}
          </ol>

          <div className="mt-12 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
            {/* Form steps */}
            <div className="rounded-3xl border border-border bg-surface p-6 sm:p-10">
              {step === 1 && (
                <div className="animate-fade-up">
                  <h2 className="font-display text-3xl">Pour qui réservez-vous ?</h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    AMANAH accompagne les personnes âgées, en situation de handicap et les femmes
                    vivant seules.
                  </p>
                  <div className="mt-8 grid gap-4 sm:grid-cols-3">
                    {PROFILES.map((p) => {
                      const Icon = p.icon;
                      const sel = profile === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setProfile(p.id)}
                          className={`group rounded-2xl border p-6 text-left transition-all ${
                            sel
                              ? "border-primary bg-primary/10 shadow-glow"
                              : "border-border bg-background hover:border-primary/40"
                          }`}
                        >
                          <span
                            className={`grid h-14 w-14 place-items-center rounded-2xl ${
                              sel
                                ? "bg-primary text-primary-foreground"
                                : "bg-primary/15 text-primary"
                            }`}
                          >
                            <Icon className="h-6 w-6" />
                          </span>
                          <p className="mt-5 font-display text-xl">{p.label}</p>
                          <p className="mt-1 text-xs text-muted-foreground">{p.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="animate-fade-up">
                  <h2 className="font-display text-3xl">Choisissez le service</h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Tarifs horaires indicatifs. Vous pouvez préciser plus loin.
                  </p>
                  <div className="mt-8 grid gap-3 sm:grid-cols-2">
                    {SERVICES.map((s) => {
                      const Icon = s.icon;
                      const sel = service === s.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setService(s.id)}
                          className={`flex items-center gap-4 rounded-2xl border p-5 text-left transition-all ${
                            sel
                              ? "border-primary bg-primary/10 shadow-glow"
                              : "border-border bg-background hover:border-primary/40"
                          }`}
                        >
                          <span
                            className={`grid h-12 w-12 place-items-center rounded-xl ${
                              sel
                                ? "bg-primary text-primary-foreground"
                                : "bg-primary/15 text-primary"
                            }`}
                          >
                            <Icon className="h-5 w-5" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold">{s.id}</p>
                            <p className="text-xs text-muted-foreground">{s.desc}</p>
                          </div>
                          <span className="text-sm font-semibold text-primary">
                            {s.price} DH/h
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="animate-fade-up">
                  <h2 className="font-display text-3xl">Détails de l'intervention</h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Indiquez la date, le lieu et choisissez votre aidant.
                  </p>
                  <div className="mt-8 grid gap-5 sm:grid-cols-2">
                    <FieldLabel icon={User} label="Nom du bénéficiaire">
                      <input
                        value={beneficiaryName}
                        onChange={(e) => setBeneficiaryName(e.target.value)}
                        placeholder="Hajja Aïcha..."
                        className="input-base"
                      />
                    </FieldLabel>
                    <FieldLabel icon={MapPin} label="Ville">
                      <select
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="input-base"
                      >
                        {CITIES.map((c) => (
                          <option key={c} value={c} className="bg-background">
                            {c}
                          </option>
                        ))}
                      </select>
                    </FieldLabel>
                    <FieldLabel icon={MapPin} label="Adresse" className="sm:col-span-2">
                      <input
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Rue, quartier..."
                        className="input-base"
                      />
                    </FieldLabel>
                    <FieldLabel icon={CalendarDays} label="Date">
                      <input
                        type="date"
                        value={date}
                        min={new Date().toISOString().slice(0, 10)}
                        onChange={(e) => setDate(e.target.value)}
                        className="input-base"
                      />
                    </FieldLabel>
                    <FieldLabel icon={Clock} label="Heure">
                      <input
                        type="time"
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                        className="input-base"
                      />
                    </FieldLabel>
                    <FieldLabel icon={Clock} label="Durée">
                      <select
                        value={duration}
                        onChange={(e) => setDuration(Number(e.target.value))}
                        className="input-base"
                      >
                        {[1, 2, 3, 4, 6, 8].map((h) => (
                          <option key={h} value={h} className="bg-background">
                            {h} heure{h > 1 ? "s" : ""}
                          </option>
                        ))}
                      </select>
                    </FieldLabel>
                    <FieldLabel icon={User} label="Aidant préféré">
                      <select
                        value={aidant}
                        onChange={(e) => setAidant(e.target.value)}
                        className="input-base"
                      >
                        {allAidants.map((a) => (
                          <option key={a} value={a} className="bg-background">
                            {a}
                          </option>
                        ))}
                      </select>
                    </FieldLabel>
                    <div className="sm:col-span-2">
                      <label className="mb-2 block text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                        Notes (optionnel)
                      </label>
                      <textarea
                        rows={4}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Précisions sur l'état de santé, accès, étage, code..."
                        className="input-base resize-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="animate-fade-up">
                  <h2 className="font-display text-3xl">Confirmez votre réservation</h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Vérifiez les informations avant d'envoyer la demande à l'aidant.
                  </p>
                  <dl className="mt-8 divide-y divide-border rounded-2xl border border-border bg-background">
                    {[
                      ["Profil", PROFILES.find((p) => p.id === profile)?.label ?? ""],
                      ["Service", service],
                      ["Bénéficiaire", beneficiaryName || "—"],
                      ["Date & heure", `${date} · ${time}`],
                      ["Durée", `${duration}h`],
                      ["Adresse", `${address || "—"}, ${city}`],
                      ["Aidant", aidant],
                      ["Total estimé", `${price} DH`],
                    ].map(([k, v]) => (
                      <div key={k} className="flex items-center justify-between gap-4 px-5 py-4">
                        <dt className="text-xs uppercase tracking-widest text-muted-foreground">
                          {k}
                        </dt>
                        <dd className="text-right text-sm font-semibold text-foreground">{v}</dd>
                      </div>
                    ))}
                  </dl>
                  {!user && (
                    <p className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200">
                      Connectez-vous d'abord pour suivre cette réservation depuis votre tableau de
                      bord.
                    </p>
                  )}
                </div>
              )}

              {/* Step controls */}
              <div className="mt-10 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={prev}
                  disabled={step === 1}
                  className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-40"
                >
                  <ArrowLeft className="h-4 w-4" /> Précédent
                </button>
                {step < 4 ? (
                  <button
                    type="button"
                    onClick={next}
                    className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-[1.03]"
                  >
                    Continuer <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={submit}
                    className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-[1.03]"
                  >
                    Confirmer la réservation <ArrowUpRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Summary */}
            <aside className="rounded-3xl border border-border bg-surface p-6 sm:p-8 lg:sticky lg:top-28 self-start">
              <p className="font-script text-2xl text-primary">Récapitulatif</p>
              <h3 className="mt-1 font-display text-2xl">Votre intervention</h3>
              <ul className="mt-6 space-y-4 text-sm">
                <SummaryRow label="Profil" value={PROFILES.find((p) => p.id === profile)?.label} />
                <SummaryRow label="Service" value={service} />
                <SummaryRow label="Quand" value={`${date} · ${time}`} />
                <SummaryRow label="Durée" value={`${duration}h`} />
                <SummaryRow label="Aidant" value={aidant} />
                <SummaryRow label="Ville" value={city} />
              </ul>
              <div className="mt-6 flex items-end justify-between border-t border-border pt-5">
                <span className="text-xs uppercase tracking-widest text-muted-foreground">
                  Total estimé
                </span>
                <span className="font-display text-3xl text-primary">{price} DH</span>
              </div>
              <p className="mt-4 text-[11px] text-muted-foreground">
                Tarif indicatif. Aucun débit immédiat. Vous validez après la prestation.
              </p>
            </aside>
          </div>
        </div>
      </main>
      <SiteFooter />

      <style>{`
        .input-base {
          width: 100%;
          border-radius: 0.75rem;
          border: 1px solid var(--color-border);
          background: var(--color-background);
          padding: 0.875rem 1rem 0.875rem 2.6rem;
          font-size: 0.875rem;
          color: var(--color-foreground);
          outline: none;
        }
        .input-base:focus { border-color: var(--color-primary); }
        textarea.input-base { padding-left: 1rem; }
        select.input-base { appearance: none; padding-left: 2.6rem; }
      `}</style>
    </div>
  );
}

function FieldLabel({
  icon: Icon,
  label,
  children,
  className = "",
}: {
  icon: typeof User;
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="mb-2 block text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        {label}
      </label>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-4 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        {children}
      </div>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value?: string }) {
  return (
    <li className="flex items-start justify-between gap-3">
      <span className="text-xs uppercase tracking-widest text-muted-foreground">{label}</span>
      <span className="text-right font-semibold text-foreground">{value || "—"}</span>
    </li>
  );
}
