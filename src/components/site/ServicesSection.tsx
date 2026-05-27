import { ArrowUpRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import med from "@/assets/service-medical.jpg";
import daily from "@/assets/service-daily.jpg";
import mob from "@/assets/service-mobility.jpg";
import fam from "@/assets/service-family.jpg";

const SERVICES = [
  {
    n: "01",
    title: "Assistance médicale",
    desc: "Suivi des traitements, prise de tension, accompagnement aux rendez-vous médicaux par des aidants qualifiés.",
    img: med,
  },
  {
    n: "02",
    title: "Aide au quotidien",
    desc: "Repas, hygiène, ménage léger, courses — un soutien pratique pour préserver l'autonomie à domicile.",
    img: daily,
  },
  {
    n: "03",
    title: "Mobilité & sorties",
    desc: "Promenades, transport, sorties culturelles ou administratives. Rester actif et connecté à la vie locale.",
    img: mob,
  },
  {
    n: "04",
    title: "Suivi famille",
    desc: "Notifications en temps réel, historique des interventions et notation des aidants depuis votre espace famille.",
    img: fam,
  },
];

export function ServicesSection() {
  return (
    <section id="services" className="relative py-28 lg:py-36">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="sparkle text-xs font-semibold uppercase tracking-[0.3em] text-foreground/70">
              Nos services
            </p>
            <h2 className="mt-5 font-display text-4xl text-balance text-foreground sm:text-5xl lg:text-6xl">
              Des soins <span className="text-primary">pensés</span> pour
              <br /> chaque besoin du quotidien.
            </h2>
          </div>
          <p className="max-w-md text-base leading-relaxed text-muted-foreground">
            Choisissez le type d'assistance qui convient à votre proche. Tous nos aidants sont
            formés, vérifiés et notés par la communauté.
          </p>
        </div>

        <div className="mt-16 grid gap-6 md:grid-cols-2">
          {SERVICES.map((s, idx) => (
            <article
              key={s.title}
              className="group relative overflow-hidden rounded-3xl bg-surface border border-border transition-all duration-500 hover:border-primary/40 hover:shadow-glow"
              style={{ animationDelay: `${idx * 80}ms` }}
            >
              <div className="relative h-64 overflow-hidden">
                <img
                  src={s.img}
                  alt={s.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-[1.4s] group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/30 to-transparent" />
                <span className="absolute left-6 top-6 rounded-full bg-background/70 px-4 py-1.5 font-display text-sm text-primary backdrop-blur">
                  {s.n}
                </span>
              </div>
              <div className="p-7 lg:p-9">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-display text-2xl text-foreground lg:text-3xl">
                    {s.title}
                  </h3>
                  <Link
                    to="/services"
                    aria-label={`En savoir plus sur ${s.title}`}
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-border text-foreground transition-all duration-300 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground group-hover:rotate-45"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
