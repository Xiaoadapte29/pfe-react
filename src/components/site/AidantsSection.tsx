import { Star, MapPin, ArrowUpRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import a1 from "@/assets/aidant-1.jpg";
import a2 from "@/assets/aidant-2.jpg";
import a3 from "@/assets/aidant-3.jpg";

const AIDANTS = [
  { img: a1, name: "Salma El Amrani", role: "Infirmière diplômée", city: "Casablanca", rating: 4.9 },
  { img: a2, name: "Yassine Bennis", role: "Aide-soignant", city: "Rabat", rating: 4.8 },
  { img: a3, name: "Fatima Zahra", role: "Auxiliaire de vie", city: "Marrakech", rating: 5.0 },
];

export function AidantsSection() {
  return (
    <section id="aidants" className="relative py-28 lg:py-36">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="sparkle text-xs font-semibold uppercase tracking-[0.3em] text-foreground/70">
              Nos aidants
            </p>
            <h2 className="mt-5 font-display text-4xl text-balance text-foreground sm:text-5xl lg:text-6xl">
              Des professionnels <span className="text-primary">de confiance</span>,
              <br /> près de chez vous.
            </h2>
          </div>
          <Link
            to="/aidants"
            className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            Voir tous les aidants <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-16 grid gap-7 md:grid-cols-3">
          {AIDANTS.map((a) => (
            <article
              key={a.name}
              className="group relative overflow-hidden rounded-3xl border border-border bg-surface transition-all duration-500 hover:-translate-y-2 hover:shadow-glow hover:border-primary/40"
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
                </span>
                <span className="absolute right-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground">
                  Disponible
                </span>
              </div>
              <div className="p-6">
                <h3 className="font-display text-2xl text-foreground">{a.name}</h3>
                <p className="mt-1 text-sm text-primary">{a.role}</p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" /> {a.city}
                  </span>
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
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
