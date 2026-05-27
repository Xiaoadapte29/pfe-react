import { Check, ArrowUpRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import about from "@/assets/about-care.jpg";
import { CareBadge } from "./CareBadge";

const POINTS = [
  "Aidants vérifiés et notés par la communauté",
  "Suivi en temps réel pour les familles à distance",
  "Tarifs transparents, sans engagement long",
  "Support humain 7j/7 en français et en arabe",
];

export function AboutSection() {
  return (
    <section id="about" className="relative overflow-hidden py-28 lg:py-36">
      <div className="mx-auto grid max-w-[1400px] items-center gap-16 px-6 lg:grid-cols-2 lg:px-10">
        <div className="relative">
          <div className="relative overflow-hidden rounded-[2rem] border border-border shadow-soft">
            <img
              src={about}
              alt="Aidant prenant soin d'une personne âgée"
              loading="lazy"
              className="h-[560px] w-full object-cover"
            />
          </div>
          {/* Floating stat card */}
          <div className="absolute -bottom-8 -right-4 hidden rounded-2xl border border-border bg-surface p-6 shadow-glow sm:block lg:-right-8">
            <div className="flex items-center gap-4">
              <span className="font-display text-5xl text-primary">12K+</span>
              <span className="text-sm leading-tight text-muted-foreground">
                interventions <br /> réalisées avec amour
              </span>
            </div>
          </div>
          <div className="absolute -top-6 -left-6 hidden lg:block">
            <CareBadge />
          </div>
        </div>

        <div>
          <p className="sparkle text-xs font-semibold uppercase tracking-[0.3em] text-foreground/70">
            À propos d'AMANAH
          </p>
          <h2 className="mt-5 font-display text-4xl text-balance text-foreground sm:text-5xl lg:text-[56px]">
            Un nouveau souffle pour
            <span className="text-primary"> l'assistance à domicile</span> au Maroc.
          </h2>
          <p className="mt-6 text-base leading-relaxed text-muted-foreground">
            AMANAH — qui signifie « confiance » en arabe — est une plateforme web et mobile qui
            connecte les bénéficiaires avec des aidants de proximité, et permet aux familles de
            suivre les interventions à distance, où qu'elles soient.
          </p>
          <p className="mt-3 font-script text-2xl text-primary">
            Parce que prendre soin, c'est un acte de cœur.
          </p>

          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {POINTS.map((p) => (
              <li key={p} className="flex items-start gap-3 text-sm text-foreground/85">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/15 text-primary">
                  <Check className="h-3.5 w-3.5" />
                </span>
                {p}
              </li>
            ))}
          </ul>

          <div className="mt-10 flex flex-wrap items-center gap-6">
            <Link
              to="/about"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-4 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-[1.04]"
            >
              En savoir plus <ArrowUpRight className="h-4 w-4" />
            </Link>
            <div className="flex items-center gap-3">
              <div className="flex -space-x-3">
                {[1, 2, 3].map((n) => (
                  <span
                    key={n}
                    className="h-10 w-10 rounded-full border-2 border-background bg-primary-gradient"
                  />
                ))}
              </div>
              <span className="text-sm text-muted-foreground">
                +480 familles nous font confiance
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
