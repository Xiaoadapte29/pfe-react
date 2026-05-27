import { Quote, Star } from "lucide-react";
import { useState } from "react";

const T = [
  {
    quote:
      "Grâce à AMANAH, je peux suivre les visites de l'aidant qui prend soin de ma mère à Casablanca depuis Paris. Je dors enfin tranquille.",
    name: "Nadia T.",
    role: "Famille — Paris",
  },
  {
    quote:
      "L'aidant qui vient chez moi est ponctuel, doux et très respectueux. C'est devenu un vrai membre de la famille.",
    name: "Hajja Aïcha",
    role: "Bénéficiaire — Rabat",
  },
  {
    quote:
      "L'application est simple, les paiements sont clairs et la qualité du service est exceptionnelle. Je recommande à tous les proches.",
    name: "Karim B.",
    role: "Famille — Marrakech",
  },
];

export function TestimonialsSection() {
  const [i, setI] = useState(0);
  const t = T[i];
  return (
    <section className="relative py-28 lg:py-36">
      <div className="mx-auto max-w-[1100px] px-6 lg:px-10">
        <div className="text-center">
          <p className="sparkle inline-flex text-xs font-semibold uppercase tracking-[0.3em] text-foreground/70">
            Ils nous font confiance
          </p>
          <h2 className="mt-5 font-display text-4xl text-balance text-foreground sm:text-5xl lg:text-6xl">
            Des familles qui ont retrouvé
            <span className="text-primary"> la sérénité</span>.
          </h2>
        </div>

        <div className="relative mt-16 overflow-hidden rounded-[2rem] border border-border bg-surface p-10 sm:p-16">
          <Quote className="absolute right-10 top-10 h-24 w-24 text-primary/15" />
          <div key={i} className="animate-fade-up">
            <div className="flex items-center gap-1 text-primary">
              {Array.from({ length: 5 }).map((_, k) => (
                <Star key={k} className="h-5 w-5 fill-primary" />
              ))}
            </div>
            <p className="mt-6 font-display text-2xl leading-snug text-foreground sm:text-3xl lg:text-4xl">
              "{t.quote}"
            </p>
            <div className="mt-8 flex items-center gap-4">
              <span className="h-12 w-12 rounded-full bg-primary-gradient" />
              <div>
                <p className="font-semibold text-foreground">{t.name}</p>
                <p className="text-sm text-muted-foreground">{t.role}</p>
              </div>
            </div>
          </div>

          <div className="mt-10 flex items-center gap-2">
            {T.map((_, k) => (
              <button
                key={k}
                onClick={() => setI(k)}
                aria-label={`Témoignage ${k + 1}`}
                className={`h-2 rounded-full transition-all ${
                  k === i ? "w-10 bg-primary" : "w-2 bg-border"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
