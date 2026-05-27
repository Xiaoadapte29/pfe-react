import { UserPlus, Search, CalendarCheck, HeartHandshake } from "lucide-react";

const STEPS = [
  {
    n: "01",
    icon: UserPlus,
    title: "Créez votre compte",
    desc: "Inscrivez-vous en tant que bénéficiaire, famille ou aidant en quelques minutes.",
  },
  {
    n: "02",
    icon: Search,
    title: "Trouvez un aidant",
    desc: "Parcourez les profils vérifiés, consultez les notes et choisissez selon vos besoins.",
  },
  {
    n: "03",
    icon: CalendarCheck,
    title: "Planifiez l'intervention",
    desc: "Décrivez la demande, l'aidant accepte et l'intervention est programmée.",
  },
  {
    n: "04",
    icon: HeartHandshake,
    title: "Suivez & notez",
    desc: "Recevez les mises à jour en temps réel et notez l'aidant après l'intervention.",
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="relative py-28 lg:py-36 scroll-mt-24">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <div className="text-center max-w-3xl mx-auto">
          <p className="sparkle inline-flex text-xs font-semibold uppercase tracking-[0.3em] text-foreground/70">
            Comment ça marche
          </p>
          <h2 className="mt-5 font-display text-4xl text-balance text-foreground sm:text-5xl lg:text-6xl">
            Quatre étapes simples pour
            <span className="text-primary"> recevoir de l'aide</span>.
          </h2>
        </div>

        <div className="relative mt-20 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {/* Connecting line */}
          <div className="pointer-events-none absolute left-0 right-0 top-12 hidden lg:block">
            <svg className="h-2 w-full" viewBox="0 0 1000 8" preserveAspectRatio="none">
              <line
                x1="0"
                y1="4"
                x2="1000"
                y2="4"
                stroke="currentColor"
                strokeWidth="1"
                strokeDasharray="6 8"
                className="text-border"
              />
            </svg>
          </div>

          {STEPS.map(({ n, icon: Icon, title, desc }) => (
            <div key={n} className="relative">
              <div className="relative z-10 mx-auto grid h-24 w-24 place-items-center rounded-full border border-border bg-background">
                <div className="grid h-full w-full place-items-center rounded-full bg-surface">
                  <Icon className="h-9 w-9 text-primary" />
                </div>
                <span className="absolute -right-1 -top-1 grid h-9 w-9 place-items-center rounded-full bg-primary font-display text-sm text-primary-foreground shadow-glow">
                  {n}
                </span>
              </div>
              <div className="mt-6 text-center">
                <h3 className="font-display text-2xl text-foreground">{title}</h3>
                <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
                  {desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
