import { Link } from "@tanstack/react-router";
import { Heart, Facebook, Instagram, Linkedin, Mail, MapPin, Phone } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="relative mt-32 border-t border-border bg-surface">
      <div className="absolute inset-x-0 -top-px mx-auto h-px max-w-[1400px] bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

      <div className="mx-auto grid max-w-[1400px] gap-12 px-6 py-20 lg:grid-cols-4 lg:px-10">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-primary-gradient shadow-glow">
              <Heart className="h-5 w-5 fill-primary-foreground text-primary-foreground" />
            </span>
            <span className="font-display text-2xl">AMANAH</span>
          </div>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Une plateforme marocaine pour l'assistance à domicile des personnes âgées,
            en situation de handicap et des femmes vivant seules.
          </p>
          <div className="mt-6 flex gap-3">
            {[Facebook, Instagram, Linkedin].map((Icon, i) => (
              <a
                key={i}
                href="#"
                aria-label="social"
                className="grid h-10 w-10 place-items-center rounded-full border border-border text-foreground/80 transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-base font-semibold text-foreground">Navigation</h4>
          <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
            {[
              { label: "Accueil", to: "/" },
              { label: "À propos", to: "/about" },
              { label: "Services", to: "/services" },
              { label: "Nos aidants", to: "/aidants" },
              { label: "Contact", to: "/contact" },
            ].map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="transition-colors hover:text-primary">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-base font-semibold text-foreground">Services</h4>
          <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
            {[
              "Assistance médicale",
              "Aide quotidienne",
              "Mobilité & sorties",
              "Suivi famille",
              "Compagnie & soutien",
            ].map((l) => (
              <li key={l}>
                <Link to="/services" className="transition-colors hover:text-primary">
                  {l}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-base font-semibold text-foreground">Contact</h4>
          <ul className="mt-5 space-y-4 text-sm text-muted-foreground">
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 text-primary" />
              <span>Casablanca, Maroc</span>
            </li>
            <li className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 text-primary" />
              <span>+212 5 22 00 00 00</span>
            </li>
            <li className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 text-primary" />
              <span>contact@amanah.ma</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-[1400px] flex-col items-center justify-between gap-3 px-6 py-6 text-xs text-muted-foreground sm:flex-row lg:px-10">
          <p>© {new Date().getFullYear()} AMANAH. Tous droits réservés.</p>
          <p>Conçu avec <span className="text-primary">♥</span> au Maroc</p>
        </div>
      </div>
    </footer>
  );
}
