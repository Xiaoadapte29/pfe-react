import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { CTASection } from "@/components/site/CTASection";
import { PageHero } from "@/components/site/PageHero";
import {
  Stethoscope,
  Utensils,
  Bus,
  Smartphone,
  HandHeart,
  Pill,
  Bath,
  HeartPulse,
  Check,
  ArrowUpRight,
} from "lucide-react";
import med from "@/assets/service-medical.jpg";
import daily from "@/assets/service-daily.jpg";
import mob from "@/assets/service-mobility.jpg";
import fam from "@/assets/service-family.jpg";

export const Route = createFileRoute("/services")({
  component: ServicesPage,
  head: () => ({
    meta: [
      { title: "Services — AMANAH" },
      {
        name: "description",
        content:
          "Découvrez les services AMANAH : assistance médicale, aide quotidienne, mobilité, suivi famille, soins d'hygiène et compagnie.",
      },
    ],
  }),
});

const SERVICES = [
  {
    n: "01",
    icon: Stethoscope,
    title: "Assistance médicale",
    img: med,
    price: "À partir de 120 DH/h",
    desc: "Suivi des traitements, prise des constantes, accompagnement aux rendez-vous médicaux par des aidants qualifiés.",
    features: ["Prise de tension & glycémie", "Préparation pilulier", "Liaison avec le médecin"],
  },
  {
    n: "02",
    icon: Utensils,
    title: "Aide au quotidien",
    img: daily,
    price: "À partir de 80 DH/h",
    desc: "Repas, ménage léger, courses et aide aux tâches du quotidien pour préserver l'autonomie à domicile.",
    features: ["Préparation des repas", "Courses & pharmacie", "Ménage léger"],
  },
  {
    n: "03",
    icon: Bus,
    title: "Mobilité & sorties",
    img: mob,
    price: "À partir de 100 DH/h",
    desc: "Promenades, transport vers rendez-vous, sorties culturelles ou administratives. Restez actif et connecté.",
    features: ["Accompagnement transport", "Promenades adaptées", "Démarches administratives"],
  },
  {
    n: "04",
    icon: Smartphone,
    title: "Suivi famille",
    img: fam,
    price: "Inclus dans l'abonnement",
    desc: "Notifications temps réel, journal des interventions et notation des aidants depuis votre espace famille.",
    features: ["Alertes en direct", "Historique complet", "Note & retours"],
  },
];

const ADDONS = [
  { icon: HandHeart, title: "Compagnie & soutien moral", desc: "Lecture, conversation, jeux de société." },
  { icon: Pill, title: "Suivi médication", desc: "Rappels et préparation hebdomadaire." },
  { icon: Bath, title: "Hygiène & confort", desc: "Toilette adaptée et soins du quotidien." },
  { icon: HeartPulse, title: "Réadaptation légère", desc: "Exercices doux pour maintenir la mobilité." },
];

const PLANS = [
  {
    name: "Découverte",
    price: "0 DH",
    period: "/ mois",
    desc: "Pour tester AMANAH et planifier vos premières demandes.",
    features: ["Demandes à la carte", "Suivi de base", "Support email"],
    cta: "Commencer",
    highlight: false,
  },
  {
    name: "Famille",
    price: "199 DH",
    period: "/ mois",
    desc: "Le confort total pour suivre vos proches au quotidien.",
    features: [
      "Demandes illimitées",
      "Suivi temps réel",
      "Aidants prioritaires",
      "Support 7j/7 · FR + AR",
    ],
    cta: "Choisir Famille",
    highlight: true,
  },
  {
    name: "Sérénité",
    price: "499 DH",
    period: "/ mois",
    desc: "Pour les familles à distance qui veulent zéro souci.",
    features: [
      "Tout du plan Famille",
      "Coordinateur dédié",
      "Rapport mensuel détaillé",
      "Visite urgence < 2h",
    ],
    cta: "Nous contacter",
    highlight: false,
  },
];

function ServicesPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
        <PageHero
          eyebrow="Nos services"
          title={["Un soin", "pour chaque besoin."]}
          sub="Du médical au quotidien, des sorties au suivi famille — choisissez le service qui correspond aux besoins de votre proche, à l'heure ou en abonnement."
        />

        {/* Main services — alternating layout */}
        <section className="relative py-12 lg:py-20">
          <div className="mx-auto max-w-[1400px] space-y-24 px-6 lg:px-10">
            {SERVICES.map((s, i) => (
              <article
                key={s.title}
                className={`grid items-center gap-12 lg:grid-cols-2 ${
                  i % 2 === 1 ? "lg:[&>div:first-child]:order-2" : ""
                }`}
              >
                <div className="relative">
                  <div className="overflow-hidden rounded-[2rem] border border-border shadow-soft">
                    <img src={s.img} alt={s.title} loading="lazy" className="h-[440px] w-full object-cover" />
                  </div>
                  <span className="absolute -top-5 left-6 rounded-full bg-background/80 px-4 py-1.5 font-display text-xl text-primary backdrop-blur">
                    {s.n}
                  </span>
                </div>
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold uppercase tracking-widest text-primary">
                    <s.icon className="h-4 w-4" /> Service AMANAH
                  </span>
                  <h2 className="mt-5 font-display text-4xl text-balance sm:text-5xl">
                    {s.title}
                  </h2>
                  <p className="mt-5 leading-relaxed text-muted-foreground">{s.desc}</p>
                  <ul className="mt-6 space-y-3">
                    {s.features.map((f) => (
                      <li key={f} className="flex items-start gap-3 text-sm text-foreground/85">
                        <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/15 text-primary">
                          <Check className="h-3 w-3" />
                        </span>
                        {f}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-8 flex flex-wrap items-center gap-5">
                    <Link
                      to="/booking"
                      search={{ service: s.title }}
                      className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-glow hover:scale-[1.04] transition-transform"
                    >
                      Réserver <ArrowUpRight className="h-4 w-4" />
                    </Link>
                    <span className="text-sm text-muted-foreground">{s.price}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Add-ons grid */}
        <section className="relative py-20 lg:py-28">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
            <div className="text-center">
              <p className="sparkle inline-flex text-xs font-semibold uppercase tracking-[0.3em] text-foreground/70">
                Services complémentaires
              </p>
              <h2 className="mt-5 font-display text-4xl text-balance sm:text-5xl lg:text-6xl">
                D'autres <span className="text-primary">attentions</span> précieuses.
              </h2>
            </div>
            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {ADDONS.map(({ icon: Icon, title, desc }) => (
                <div
                  key={title}
                  className="group rounded-3xl border border-border bg-surface p-7 transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-glow"
                >
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/15 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-5 font-display text-xl text-foreground">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section className="relative py-20 lg:py-28">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
            <div className="text-center">
              <p className="sparkle inline-flex text-xs font-semibold uppercase tracking-[0.3em] text-foreground/70">
                Tarification
              </p>
              <h2 className="mt-5 font-display text-4xl text-balance sm:text-5xl lg:text-6xl">
                Simple, transparent, <span className="text-primary">sans surprise</span>.
              </h2>
            </div>
            <div className="mt-14 grid gap-6 lg:grid-cols-3">
              {PLANS.map((p) => (
                <article
                  key={p.name}
                  className={`relative overflow-hidden rounded-3xl border p-8 transition-all ${
                    p.highlight
                      ? "border-primary bg-primary-gradient text-primary-foreground shadow-glow lg:scale-[1.03]"
                      : "border-border bg-surface text-foreground"
                  }`}
                >
                  {p.highlight && (
                    <span className="absolute right-6 top-6 rounded-full bg-background/30 px-3 py-1 text-[10px] font-bold uppercase tracking-widest backdrop-blur">
                      Populaire
                    </span>
                  )}
                  <h3 className="font-display text-3xl">{p.name}</h3>
                  <p className={`mt-2 text-sm ${p.highlight ? "opacity-90" : "text-muted-foreground"}`}>
                    {p.desc}
                  </p>
                  <p className="mt-7 font-display text-5xl">
                    {p.price}
                    <span className={`ml-1 text-base font-sans ${p.highlight ? "opacity-80" : "text-muted-foreground"}`}>
                      {p.period}
                    </span>
                  </p>
                  <ul className="mt-7 space-y-3 text-sm">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-start gap-3">
                        <span
                          className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                            p.highlight ? "bg-background/30" : "bg-primary/15 text-primary"
                          }`}
                        >
                          <Check className="h-3 w-3" />
                        </span>
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link
                    to="/contact"
                    className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold transition-transform hover:scale-[1.03] ${
                      p.highlight
                        ? "bg-background text-foreground"
                        : "bg-primary text-primary-foreground shadow-glow"
                    }`}
                  >
                    {p.cta} <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        <CTASection />
      </main>
      <SiteFooter />
    </div>
  );
}
