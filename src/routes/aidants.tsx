import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { CTASection } from "@/components/site/CTASection";
import { PageHero } from "@/components/site/PageHero";
import { Star, MapPin, ArrowUpRight, BadgeCheck, Search, SlidersHorizontal, MessageSquare, X } from "lucide-react";
import { useAidants } from "@/hooks/useAidants";
import { bookingsStore } from "@/lib/bookings";
import a1 from "@/assets/aidant-1.jpg";
import a2 from "@/assets/aidant-2.jpg";
import a3 from "@/assets/aidant-3.jpg";
import a4 from "@/assets/aidant-4.jpg";
import a5 from "@/assets/aidant-5.jpg";
import a6 from "@/assets/aidant-6.jpg";

export const Route = createFileRoute("/aidants")({
  component: AidantsPage,
  head: () => ({
    meta: [
      { title: "Nos aidants — AMANAH" },
      {
        name: "description",
        content:
          "Parcourez le réseau d'aidants AMANAH : profils vérifiés, notes, spécialités et villes au Maroc.",
      },
    ],
  }),
});

interface AidantCard {
  img: string;
  name: string;
  role: string;
  city: string;
  rating: number;
  reviews: number;
  exp: number;
  specs: string[];
  available: boolean;
}

const AIDANTS: AidantCard[] = [
  { img: a1, name: "Salma El Amrani", role: "Infirmière diplômée", city: "Casablanca", rating: 4.9, reviews: 142, exp: 8, specs: ["Médical", "Personnes âgées"], available: true },
  { img: a2, name: "Yassine Bennis", role: "Aide-soignant", city: "Rabat", rating: 4.8, reviews: 96, exp: 5, specs: ["Mobilité", "Quotidien"], available: true },
  { img: a3, name: "Fatima Zahra", role: "Auxiliaire de vie", city: "Marrakech", rating: 5.0, reviews: 211, exp: 12, specs: ["Quotidien", "Compagnie"], available: false },
  { img: a4, name: "Imane Chraibi", role: "Infirmière", city: "Casablanca", rating: 4.9, reviews: 78, exp: 4, specs: ["Médical", "Hygiène"], available: true },
  { img: a5, name: "Rachid Belkadi", role: "Infirmier en gériatrie", city: "Fès", rating: 4.7, reviews: 64, exp: 11, specs: ["Médical", "Personnes âgées"], available: true },
  { img: a6, name: "Nadia Kabbaj", role: "Aide-soignante", city: "Tanger", rating: 4.8, reviews: 53, exp: 6, specs: ["Quotidien", "Handicap"], available: false },
];

const CITIES = ["Toutes", "Casablanca", "Rabat", "Marrakech", "Fès", "Tanger"];
const SPECS = ["Tous", "Médical", "Quotidien", "Mobilité", "Compagnie", "Handicap", "Hygiène", "Personnes âgées"];

function AidantsPage() {
  const [city, setCity] = useState("Toutes");
  const [spec, setSpec] = useState("Tous");
  const [q, setQ] = useState("");
  const [onlyAvail, setOnlyAvail] = useState(false);
  const { data: registered } = useAidants("public");
  const [reviewsFor, setReviewsFor] = useState<AidantCard | null>(null);


  const all = useMemo<AidantCard[]>(() => [...registered, ...AIDANTS], [registered]);

  const filtered = useMemo(
    () =>
      all.filter((a) => {
        if (city !== "Toutes" && a.city !== city) return false;
        if (spec !== "Tous" && !a.specs.includes(spec)) return false;
        if (onlyAvail && !a.available) return false;
        if (q && !`${a.name} ${a.role} ${a.city}`.toLowerCase().includes(q.toLowerCase())) return false;
        return true;
      }),
    [all, city, spec, q, onlyAvail]
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
        <PageHero
          eyebrow="Notre réseau"
          title={["Des aidants", "près de chez vous."]}
          sub="Tous nos aidants sont vérifiés par notre équipe, formés et notés par les bénéficiaires. Parcourez les profils, filtrez par ville et spécialité."
        />

        {/* Filter bar */}
        <section className="relative">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
            <div className="rounded-3xl border border-border bg-surface p-5 shadow-soft sm:p-6">
              <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr_1fr_auto] lg:items-end">
                <div>
                  <label className="mb-2 block text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                    Rechercher
                  </label>
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      placeholder="Nom, métier, ville..."
                      className="w-full rounded-full border border-border bg-background pl-11 pr-4 py-3 text-sm text-foreground outline-none focus:border-primary"
                    />
                  </div>
                </div>
                <Select label="Ville" value={city} onChange={setCity} options={CITIES} />
                <Select label="Spécialité" value={spec} onChange={setSpec} options={SPECS} />
                <button
                  onClick={() => setOnlyAvail((v) => !v)}
                  className={`inline-flex items-center justify-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold transition-all ${
                    onlyAvail
                      ? "border-primary bg-primary/15 text-primary"
                      : "border-border bg-background text-foreground hover:border-primary/40"
                  }`}
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  Disponibles
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Results */}
        <section className="relative py-12 lg:py-16">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
            <p className="text-sm text-muted-foreground">
              {filtered.length} aidant{filtered.length > 1 ? "s" : ""} trouvé
              {filtered.length > 1 ? "s" : ""}
            </p>
            <div className="mt-6 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((a) => (
                <article
                  key={a.name}
                  className="group relative overflow-hidden rounded-3xl border border-border bg-surface transition-all duration-500 hover:-translate-y-2 hover:border-primary/40 hover:shadow-glow"
                >
                  <div className="relative aspect-[4/5] overflow-hidden">
                    <img
                      src={a.img}
                      alt={a.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-[1.4s] group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent" />
                    <span className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-background/70 px-3 py-1.5 text-xs font-semibold text-foreground backdrop-blur">
                      <Star className="h-3.5 w-3.5 fill-primary text-primary" /> {a.rating}
                      <span className="text-muted-foreground">· {a.reviews}</span>
                    </span>
                    <span
                      className={`absolute right-5 top-5 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                        a.available
                          ? "bg-primary text-primary-foreground"
                          : "bg-background/70 text-muted-foreground backdrop-blur"
                      }`}
                    >
                      {a.available ? "Disponible" : "Occupé"}
                    </span>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-2xl text-foreground">{a.name}</h3>
                      <BadgeCheck className="h-5 w-5 text-primary" aria-label="Vérifié" />
                    </div>
                    <p className="mt-1 text-sm text-primary">{a.role}</p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {a.specs.map((sp) => (
                        <span
                          key={sp}
                          className="rounded-full bg-background px-3 py-1 text-[11px] text-muted-foreground"
                        >
                          {sp}
                        </span>
                      ))}
                    </div>
                    <div className="mt-5 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5" /> {a.city} · {a.exp} ans
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setReviewsFor(a)}
                          aria-label={`Voir les avis pour ${a.name}`}
                          className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground hover:border-primary hover:text-primary"
                        >
                          <MessageSquare className="h-3.5 w-3.5" /> Avis
                        </button>
                        <Link
                          to="/booking"
                          search={{ aidant: a.name }}
                          aria-label={`Réserver ${a.name}`}
                          className="grid h-10 w-10 place-items-center rounded-full border border-border text-foreground transition-all duration-300 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground group-hover:rotate-45"
                        >
                          <ArrowUpRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {filtered.length === 0 && (
              <div className="mt-10 rounded-3xl border border-dashed border-border bg-surface p-14 text-center">
                <p className="font-display text-2xl text-foreground">Aucun aidant trouvé</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Essayez d'élargir vos critères de recherche.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Become aidant */}
        <section className="relative py-20 lg:py-28">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
            <div className="relative overflow-hidden rounded-[2rem] border border-border bg-surface px-8 py-14 sm:px-14">
              <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
              <div className="relative grid items-center gap-10 lg:grid-cols-2">
                <div>
                  <p className="font-script text-3xl text-primary">Rejoignez-nous</p>
                  <h2 className="mt-3 font-display text-4xl text-balance sm:text-5xl">
                    Vous êtes aidant ? <span className="text-primary">AMANAH a besoin de vous.</span>
                  </h2>
                  <p className="mt-5 max-w-md leading-relaxed text-muted-foreground">
                    Construisez votre activité avec des familles qui vous font confiance. Profil
                    vérifié, planning libre, paiement garanti.
                  </p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    { v: "320+", l: "Aidants actifs" },
                    { v: "14", l: "Villes au Maroc" },
                    { v: "98%", l: "Satisfaction" },
                    { v: "6 480 DH", l: "Revenu moyen / mois" },
                  ].map((s) => (
                    <div key={s.l} className="rounded-2xl border border-border bg-background p-5">
                      <p className="font-display text-3xl text-primary">{s.v}</p>
                      <p className="mt-1 text-xs uppercase tracking-widest text-muted-foreground">
                        {s.l}
                      </p>
                    </div>
                  ))}
                  <Link
                    to="/signup"
                    className="sm:col-span-2 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-4 text-sm font-semibold text-primary-foreground shadow-glow hover:scale-[1.03] transition-transform"
                  >
                    Devenir aidant <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <CTASection />
      </main>
      <SiteFooter />

      {reviewsFor && (
        <ReviewsModal aidant={reviewsFor} onClose={() => setReviewsFor(null)} />
      )}
    </div>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <div>
      <label className="mb-2 block text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-full border border-border bg-background px-5 py-3 text-sm text-foreground outline-none focus:border-primary"
      >
        {options.map((o) => (
          <option key={o} value={o} className="bg-background text-foreground">
            {o}
          </option>
        ))}
      </select>
    </div>
  );
}

function ReviewsModal({ aidant, onClose }: { aidant: AidantCard; onClose: () => void }) {
  const all = bookingsStore.list().filter(
    (b) => b.aidant === aidant.name && typeof b.rating === "number",
  );
  const avg = all.length
    ? Number((all.reduce((s, b) => s + (b.rating ?? 0), 0) / all.length).toFixed(1))
    : 0;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-background/80 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="relative w-full max-w-lg rounded-3xl border border-border bg-surface p-7" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} aria-label="Fermer" className="absolute right-5 top-5 grid h-9 w-9 place-items-center rounded-full border border-border hover:border-primary hover:text-primary">
          <X className="h-4 w-4" />
        </button>
        <h3 className="font-display text-2xl">Avis sur {aidant.name}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{aidant.role} · {aidant.city}</p>
        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-border bg-background p-4">
          <span className="font-display text-3xl text-primary">{avg || aidant.rating}</span>
          <div className="flex flex-col">
            <span className="inline-flex items-center gap-1 text-primary">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className={`h-3.5 w-3.5 ${i < Math.round(avg || aidant.rating) ? "fill-primary" : ""}`} />
              ))}
            </span>
            <span className="text-xs text-muted-foreground">{all.length || aidant.reviews} avis</span>
          </div>
        </div>
        <div className="mt-5 max-h-[50vh] space-y-3 overflow-y-auto">
          {all.length === 0 && (
            <p className="rounded-2xl border border-dashed border-border p-5 text-center text-sm text-muted-foreground">
              Aucun avis pour le moment. Soyez le premier à noter cet aidant après votre intervention.
            </p>
          )}
          {all.map((b) => (
            <div key={b.id} className="rounded-2xl border border-border bg-background p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-foreground">{b.beneficiaryName}</span>
                <span className="inline-flex items-center gap-1 text-xs text-primary">
                  <Star className="h-3 w-3 fill-primary" /> {b.rating}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {b.service} · {new Date(b.createdAt).toLocaleDateString("fr-FR")}
              </p>
              {b.ratingComment && (
                <p className="mt-2 text-sm text-foreground/90">"{b.ratingComment}"</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
