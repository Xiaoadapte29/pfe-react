import { Link } from "@tanstack/react-router";
import { Heart, Menu, X, Search, ArrowUpRight, LayoutDashboard, LogOut } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { NotificationBell } from "./NotificationBell";


const NAV = [
  { label: "Accueil", to: "/" },
  { label: "À propos", to: "/about" },
  { label: "Services", to: "/services" },
  { label: "Aidants", to: "/aidants" },
  { label: "Contact", to: "/contact" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, logout } = useAuth();
  const dashPath =
    user?.role === "admin"
      ? "/dashboard/admin"
      : user?.role === "aidant"
        ? "/dashboard/aidant"
        : user?.role === "beneficiaire"
          ? "/dashboard/beneficiaire"
          : "/dashboard/famille";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled
          ? "backdrop-blur-md bg-background/70 border-b border-border"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-20 w-full max-w-[1400px] items-center justify-between px-6 lg:px-10">
        <Link to="/" className="flex items-center gap-3 group">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-primary-gradient shadow-glow transition-transform group-hover:scale-105">
            <Heart className="h-5 w-5 fill-primary-foreground text-primary-foreground" />
          </span>
          <span className="leading-tight">
            <span className="block font-display text-2xl tracking-tight text-foreground">
              AMANAH
            </span>
            <span className="block font-script text-sm text-primary -mt-1">
              prendre soin, ensemble
            </span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-9">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="text-sm font-medium text-foreground/80 transition-colors hover:text-primary"
              activeProps={{ className: "text-primary" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            to="/aidants"
            aria-label="Rechercher un aidant"
            className="hidden sm:grid h-10 w-10 place-items-center rounded-full border border-border text-foreground/80 transition-colors hover:border-primary hover:text-primary"
          >
            <Search className="h-4 w-4" />
          </Link>
          <NotificationBell />

          {!user ? (
            <>
              <Link
                to="/login"
                className="hidden sm:inline-flex items-center gap-2 text-sm font-semibold text-foreground/80 transition-colors hover:text-primary"
              >
                Connexion
              </Link>
              <Link
                to="/signup"
                className="hidden sm:inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-[1.03]"
              >
                Inscription
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </>
          ) : (
            <>
              <Link
                to={dashPath}
                className="hidden sm:inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-[1.03]"
              >
                <LayoutDashboard className="h-4 w-4" /> Tableau de bord
              </Link>
              <button
                onClick={logout}
                aria-label="Déconnexion"
                className="hidden sm:grid h-10 w-10 place-items-center rounded-full border border-border text-foreground/80 transition-colors hover:border-primary hover:text-primary"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          )}
          <button
            aria-label="Menu"
            onClick={() => setOpen((v) => !v)}
            className="lg:hidden grid h-10 w-10 place-items-center rounded-full border border-border text-foreground"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-border bg-background/95 backdrop-blur-md">
          <div className="flex flex-col gap-1 p-6">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className="rounded-lg px-4 py-3 text-base font-medium text-foreground/90 hover:bg-surface"
              >
                {n.label}
              </Link>
            ))}
            {!user ? (
              <Link
                to="/signup"
                onClick={() => setOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
              >
                Inscription <ArrowUpRight className="h-4 w-4" />
              </Link>
            ) : (
              <Link
                to={dashPath}
                onClick={() => setOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
              >
                <LayoutDashboard className="h-4 w-4" /> Tableau de bord
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
