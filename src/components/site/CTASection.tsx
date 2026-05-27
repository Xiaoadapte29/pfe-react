import { ArrowUpRight } from "lucide-react";
import { Link } from "@tanstack/react-router";

export function CTASection() {
  return (
    <section className="relative py-20 lg:py-28">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <div className="relative overflow-hidden rounded-[2rem] border border-border bg-surface px-8 py-16 sm:px-16 sm:py-20">
          <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-primary/20 blur-3xl" />
          <div className="absolute -left-32 -bottom-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
          <div className="relative grid items-center gap-10 lg:grid-cols-2">
            <div>
              <p className="font-script text-3xl text-primary">Vous n'êtes pas seul</p>
              <h2 className="mt-3 font-display text-4xl text-balance text-foreground sm:text-5xl lg:text-6xl">
                Confiez les vôtres à des
                <span className="text-primary"> mains expertes</span>.
              </h2>
            </div>
            <div className="flex flex-col gap-5 lg:items-end">
              <p className="max-w-md text-base leading-relaxed text-muted-foreground lg:text-right">
                Demandez un aidant qualifié près de chez vous, ou rejoignez notre réseau en tant
                qu'aidant. AMANAH s'occupe du reste.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/booking"
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-4 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-[1.04]"
                >
                  Réserver un aidant <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/aidants"
                  className="inline-flex items-center gap-2 rounded-full border border-border px-7 py-4 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  Devenir aidant <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
