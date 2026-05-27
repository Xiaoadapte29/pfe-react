import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, PlayCircle } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { CareBadge } from "./CareBadge";
import hero1 from "@/assets/hero-care.jpg";
import hero2 from "@/assets/hero-2.jpg";
import about from "@/assets/about-care.jpg";

const SLIDES = [
  {
    img: hero1,
    eyebrow: "Personnes âgées · Présence · Dignité",
    title: ["Une présence bienveillante", "à chaque âge de la vie."],
    sub: "AMANAH connecte les bénéficiaires avec des aidants de proximité de confiance, et permet aux familles de suivre les interventions à distance.",
  },
  {
    img: hero2,
    eyebrow: "Handicap · Autonomie · Adaptation",
    title: ["Une aide adaptée,", "qui respecte chaque autonomie."],
    sub: "Aidants formés à l'accompagnement des personnes en situation de handicap : mobilité, soins, sorties et activités sur mesure.",
  },
  {
    img: about,
    eyebrow: "Femmes seules · Soutien · Sécurité",
    title: ["Vous n'êtes plus", "seule au quotidien."],
    sub: "Soutien moral, aide aux courses, accompagnement médical : un réseau d'aidantes vérifiées pour les femmes vivant seules au Maroc.",
  },
];

export function HeroSlider() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % SLIDES.length), 7000);
    return () => clearInterval(t);
  }, []);
  const s = SLIDES[i];

  return (
    <section className="relative min-h-[100svh] w-full overflow-hidden bg-background pb-24 sm:pb-28">
      {/* Slides */}
      {SLIDES.map((slide, idx) => (
        <div
          key={idx}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            idx === i ? "opacity-100" : "opacity-0"
          }`}
          aria-hidden={idx !== i}
        >
          <img
            src={slide.img}
            alt=""
            className="absolute inset-0 h-full w-full object-cover animate-ken-burns"
          />
          <div className="absolute inset-0 bg-hero-gradient" />
          <div className="absolute inset-0 bg-radial-glow opacity-60" />
        </div>
      ))}

      {/* Decorative script line */}
      <svg
        className="pointer-events-none absolute left-4 top-1/2 hidden h-[60%] -translate-y-1/2 text-primary/70 lg:block"
        viewBox="0 0 100 600"
        fill="none"
      >
        <path
          d="M50 0 C 20 80, 80 160, 50 240 C 20 320, 80 400, 50 480 C 30 540, 70 580, 50 600"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>

      {/* Content */}
      <div className="relative z-10 mx-auto flex min-h-[calc(100svh-7rem)] max-w-[1400px] items-center px-5 pt-28 pb-32 sm:px-6 lg:px-10">
        <div key={i} className="max-w-2xl animate-fade-up">
          <p className="sparkle text-[10px] sm:text-xs font-semibold uppercase tracking-[0.25em] sm:tracking-[0.3em] text-foreground/80">
            {s.eyebrow}
          </p>
          <h1 className="mt-5 sm:mt-6 font-display text-4xl leading-[1.05] text-foreground sm:text-5xl md:text-6xl lg:text-[78px]">
            {s.title[0]}
            <br />
            <span className="text-primary">{s.title[1]}</span>
          </h1>
          <p className="mt-5 sm:mt-6 max-w-xl text-sm leading-relaxed text-foreground/75 sm:text-base md:text-lg">
            {s.sub}
          </p>

          <div className="mt-8 sm:mt-10 flex flex-wrap items-center gap-4">
            <Link
              to="/booking"
              className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 sm:px-7 sm:py-4 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-[1.04]"
            >
              Réserver un aidant
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" />
            </Link>
            <a
              href="#how"
              className="group inline-flex items-center gap-3 text-sm font-semibold text-foreground"
            >
              <span className="grid h-12 w-12 place-items-center rounded-full border border-border transition-colors group-hover:border-primary group-hover:text-primary">
                <PlayCircle className="h-5 w-5" />
              </span>
              Comment ça marche ?
            </a>
          </div>
        </div>
      </div>

      {/* Floating badge */}
      <div className="pointer-events-none absolute right-[6%] top-1/2 z-10 hidden -translate-y-1/2 xl:block">
        <div className="animate-float">
          <CareBadge />
        </div>
      </div>

      {/* Slider controls — sit just above the marquee */}
      <div className="absolute bottom-20 sm:bottom-24 left-5 sm:left-6 lg:left-10 z-20 flex items-center gap-3">
        <button
          aria-label="Précédent"
          onClick={() => setI((x) => (x - 1 + SLIDES.length) % SLIDES.length)}
          className="grid h-11 w-11 sm:h-12 sm:w-12 place-items-center border border-border bg-background/40 backdrop-blur text-foreground transition-colors hover:bg-primary hover:text-primary-foreground hover:border-primary"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <button
          aria-label="Suivant"
          onClick={() => setI((x) => (x + 1) % SLIDES.length)}
          className="grid h-11 w-11 sm:h-12 sm:w-12 place-items-center border border-border bg-background/40 backdrop-blur text-foreground transition-colors hover:bg-primary hover:text-primary-foreground hover:border-primary"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
        <span className="ml-2 sm:ml-3 font-display text-sm text-foreground/70">
          0{i + 1} <span className="text-foreground/40">— 0{SLIDES.length}</span>
        </span>
      </div>

      {/* Bottom marquee strip — pushed down beneath the controls */}
      <div className="absolute bottom-0 left-0 right-0 z-10 overflow-hidden border-t border-border bg-background/50 backdrop-blur-sm py-4 sm:py-5">
        <div className="flex w-max animate-marquee items-center gap-12 whitespace-nowrap font-display text-lg sm:text-xl text-foreground/70">
          {Array.from({ length: 2 }).map((_, k) => (
            <div key={k} className="flex items-center gap-12">
              {[
                "Casablanca",
                "Rabat",
                "Marrakech",
                "Fès",
                "Tanger",
                "Agadir",
                "Oujda",
                "Tétouan",
              ].map((c) => (
                <span key={c + k} className="flex items-center gap-12">
                  <span>{c}</span>
                  <span className="text-primary">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
