import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { CTASection } from "@/components/site/CTASection";
import { PageHero } from "@/components/site/PageHero";
import { CareBadge } from "@/components/site/CareBadge";
import {
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Users,
  Quote,
} from "lucide-react";
import mission from "@/assets/mission.jpg";
import team from "@/assets/team.jpg";

export const Route = createFileRoute("/about")({
  component: AboutPage,
  head: () => ({
    meta: [
      { title: "À propos — AMANAH" },
      {
        name: "description",
        content:
          "AMANAH — la confiance au cœur du soin à domicile au Maroc. Notre mission, nos valeurs et l'équipe derrière la plateforme.",
      },
    ],
  }),
});

const VALUES = [
  {
    icon: HeartHandshake,
    title: "Bienveillance",
    desc: "Chaque geste compte. Nous formons nos aidants à l'écoute et au respect de chaque histoire.",
  },
  {
    icon: ShieldCheck,
    title: "Confiance",
    desc: "Profils vérifiés, contrats clairs et paiement sécurisé. AMANAH veut dire « confiance ».",
  },
  {
    icon: Sparkles,
    title: "Excellence",
    desc: "Une qualité de soin évaluée à chaque intervention par les bénéficiaires et leurs proches.",
  },
  {
    icon: Users,
    title: "Proximité",
    desc: "Des aidants près de chez vous, qui parlent votre langue et connaissent votre quartier.",
  },
];

const TIMELINE = [
  { year: "2023", title: "L'idée naît", desc: "Trois proches face à un manque criant d'aide à domicile à Casablanca." },
  { year: "2024", title: "Premier MVP", desc: "Lancement avec 12 aidants et 40 familles pilotes à Casablanca et Rabat." },
  { year: "2025", title: "Couverture nationale", desc: "AMANAH s'étend à 14 villes et dépasse les 12 000 interventions." },
  { year: "2026", title: "Application mobile", desc: "Suivi temps réel, notifications, et premier réseau d'aidants certifiés." },
];

function AboutPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
        <PageHero
          eyebrow="Notre histoire"
          title={["Le soin", "avec confiance."]}
          sub="AMANAH — qui signifie « confiance » en arabe — est née d'une conviction : prendre soin des nôtres ne devrait jamais être un parcours du combattant."
        />

        {/* Mission split */}
        <section className="relative py-20 lg:py-28">
          <div className="mx-auto grid max-w-[1400px] items-center gap-16 px-6 lg:grid-cols-2 lg:px-10">
            <div className="relative">
              <div className="overflow-hidden rounded-[2rem] border border-border shadow-soft">
                <img src={mission} alt="Notre mission" loading="lazy" className="h-[560px] w-full object-cover" />
              </div>
              <div className="absolute -right-6 -bottom-6 hidden lg:block">
                <CareBadge />
              </div>
            </div>
            <div>
              <p className="sparkle text-xs font-semibold uppercase tracking-[0.3em] text-foreground/70">
                Notre mission
              </p>
              <h2 className="mt-5 font-display text-4xl text-balance sm:text-5xl">
                Redonner aux familles marocaines le droit à un{" "}
                <span className="text-primary">accompagnement digne</span>.
              </h2>
              <p className="mt-6 leading-relaxed text-muted-foreground">
                Au Maroc, plus de 3 millions de personnes âgées vivent à domicile, souvent loin de
                leurs enfants partis en ville ou à l'étranger. Les femmes en situation de handicap
                ou vivant seules font face aux mêmes défis : isolement, démarches difficiles,
                manque de soins de proximité.
              </p>
              <p className="mt-3 leading-relaxed text-muted-foreground">
                AMANAH crée le pont — humain et technologique — entre les bénéficiaires, leurs
                familles et un réseau d'aidants vérifiés. Pour que prendre soin redevienne simple,
                transparent et profondément humain.
              </p>
              <p className="mt-6 font-script text-2xl text-primary">
                « Parce que la dignité ne se négocie pas. »
              </p>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="relative py-20 lg:py-28">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
            <div className="text-center">
              <p className="sparkle inline-flex text-xs font-semibold uppercase tracking-[0.3em] text-foreground/70">
                Nos valeurs
              </p>
              <h2 className="mt-5 font-display text-4xl text-balance sm:text-5xl lg:text-6xl">
                Quatre piliers, <span className="text-primary">un seul cœur</span>.
              </h2>
            </div>
            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {VALUES.map(({ icon: Icon, title, desc }, i) => (
                <article
                  key={title}
                  className="group relative overflow-hidden rounded-3xl border border-border bg-surface p-7 transition-all duration-500 hover:-translate-y-1 hover:border-primary/40 hover:shadow-glow"
                >
                  <span className="absolute -right-6 -top-6 grid h-24 w-24 place-items-center rounded-full bg-primary/5 text-7xl font-display text-primary/15 transition-transform group-hover:scale-110">
                    0{i + 1}
                  </span>
                  <span className="relative grid h-14 w-14 place-items-center rounded-2xl bg-primary-gradient text-primary-foreground shadow-glow">
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="relative mt-6 font-display text-2xl text-foreground">{title}</h3>
                  <p className="relative mt-3 text-sm leading-relaxed text-muted-foreground">{desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Timeline */}
        <section className="relative py-20 lg:py-28">
          <div className="mx-auto max-w-[1100px] px-6 lg:px-10">
            <div className="text-center">
              <p className="sparkle inline-flex text-xs font-semibold uppercase tracking-[0.3em] text-foreground/70">
                Notre parcours
              </p>
              <h2 className="mt-5 font-display text-4xl text-balance sm:text-5xl lg:text-6xl">
                Une aventure <span className="text-primary">qui grandit</span> avec vous.
              </h2>
            </div>
            <ol className="relative mt-16 space-y-10 before:absolute before:left-[58px] before:top-2 before:h-[calc(100%-3rem)] before:w-px before:bg-gradient-to-b before:from-primary before:via-border before:to-transparent">
              {TIMELINE.map((t) => (
                <li key={t.year} className="flex items-start gap-6">
                  <div className="relative grid h-[120px] w-[120px] shrink-0 place-items-center rounded-2xl border border-border bg-surface">
                    <span className="font-display text-3xl text-primary">{t.year}</span>
                  </div>
                  <div className="pt-3">
                    <h3 className="font-display text-2xl text-foreground sm:text-3xl">{t.title}</h3>
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">{t.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Team / quote */}
        <section className="relative py-20 lg:py-28">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
            <div className="relative overflow-hidden rounded-[2rem] border border-border">
              <img src={team} alt="Équipe AMANAH" loading="lazy" className="h-[460px] w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-background via-background/70 to-transparent" />
              <div className="absolute inset-0 flex items-center px-8 sm:px-16">
                <div className="max-w-xl">
                  <Quote className="h-10 w-10 text-primary" />
                  <p className="mt-4 font-display text-2xl leading-snug text-foreground sm:text-3xl lg:text-4xl">
                    "Nous ne fournissons pas un service. Nous tissons le lien entre les générations,
                    une visite à la fois."
                  </p>
                  <p className="mt-6 font-semibold text-foreground">L'équipe AMANAH</p>
                  <p className="text-sm text-muted-foreground">Casablanca, Maroc</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <CTASection />
      </main>
      <SiteFooter />
    </div>
  );
}
