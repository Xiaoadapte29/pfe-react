import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import {
  Heart,
  LogOut,
  Bell,
  Search,
  type LucideIcon,
} from "lucide-react";
import { useAuth, type Role } from "@/lib/auth";

export interface NavItem {
  label: string;
  to?: string;
  onClick?: () => void;
  active?: boolean;
  icon: LucideIcon;
}

export function DashboardShell({
  children,
  nav,
  role,
  title,
}: {
  children: ReactNode;
  nav: NavItem[];
  role: Role;
  title: string;
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const loc = useLocation();

  useEffect(() => {
    // Soft guard: if not logged or wrong role, send to login
    if (!user) {
      navigate({ to: "/login" });
      return;
    }
    if (user.role !== role) {
      const dest =
        user.role === "admin"
          ? "/dashboard/admin"
          : user.role === "aidant"
            ? "/dashboard/aidant"
            : user.role === "beneficiaire"
              ? "/dashboard/beneficiaire"
              : "/dashboard/famille";
      navigate({ to: dest });
    }
  }, [user, role, navigate]);

  if (!user) return null;

  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="flex">
        {/* Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-72 shrink-0 border-r border-border bg-surface lg:flex lg:flex-col">
          <div className="flex h-20 items-center gap-3 border-b border-border px-6">
            <Link to="/" className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-primary-gradient shadow-glow">
                <Heart className="h-4 w-4 fill-primary-foreground text-primary-foreground" />
              </span>
              <span className="font-display text-xl">AMANAH</span>
            </Link>
          </div>

          <nav className="flex-1 space-y-1 p-4">
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
              {title}
            </p>
            {nav.map((item, idx) => {
              const active = item.active ?? (item.to ? loc.pathname === item.to : false);
              const cls = `flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors text-left ${
                active
                  ? "bg-primary text-primary-foreground shadow-glow"
                  : "text-foreground/80 hover:bg-background hover:text-foreground"
              }`;
              if (item.onClick) {
                return (
                  <button key={idx} type="button" onClick={item.onClick} className={cls}>
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              }
              return (
                <a key={idx} href={item.to} className={cls}>
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="border-t border-border p-4">
            <div className="flex items-center gap-3 rounded-xl bg-background p-3">
              <Link
                to="/profile"
                className="grid h-10 w-10 place-items-center overflow-hidden rounded-full bg-primary-gradient text-sm font-bold text-primary-foreground"
                aria-label="Mon profil"
              >
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.name} className="h-full w-full object-cover" />
                ) : (
                  initials
                )}
              </Link>
              <Link to="/profile" className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
                <p className="truncate text-xs text-muted-foreground capitalize">{user.role}</p>
              </Link>
              <button
                onClick={() => {
                  logout();
                  navigate({ to: "/" });
                }}
                aria-label="Déconnexion"
                className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground hover:bg-surface hover:text-primary"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </aside>

        {/* Main */}
        <div className="min-w-0 flex-1">
          {/* Topbar */}
          <header className="sticky top-0 z-30 flex h-20 items-center justify-between gap-4 border-b border-border bg-background/80 px-6 backdrop-blur lg:px-10">
            <div className="flex items-center gap-3 lg:hidden">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-primary-gradient">
                <Heart className="h-4 w-4 fill-primary-foreground text-primary-foreground" />
              </span>
              <span className="font-display text-lg">AMANAH</span>
            </div>
            <div className="hidden flex-1 max-w-md md:block">
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  placeholder="Rechercher..."
                  className="w-full rounded-full border border-border bg-surface pl-11 pr-4 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                aria-label="Notifications"
                className="relative grid h-10 w-10 place-items-center rounded-full border border-border text-foreground hover:border-primary hover:text-primary"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-primary" />
              </button>
              <span className="grid h-10 w-10 place-items-center rounded-full bg-primary-gradient text-xs font-bold text-primary-foreground lg:hidden">
                {initials}
              </span>
            </div>
          </header>

          <main className="p-6 lg:p-10">{children}</main>
        </div>
      </div>

      {/* Bottom nav for mobile */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 backdrop-blur lg:hidden">
        <div className="grid grid-cols-4">
          {nav.slice(0, 4).map((item, idx) => {
            const active = item.active ?? (item.to ? loc.pathname === item.to : false);
            const cls = `flex flex-col items-center gap-1 py-3 text-[11px] font-medium ${
              active ? "text-primary" : "text-muted-foreground"
            }`;
            if (item.onClick) {
              return (
                <button key={idx} type="button" onClick={item.onClick} className={cls}>
                  <item.icon className="h-5 w-5" />
                  {item.label}
                </button>
              );
            }
            return (
              <a key={idx} href={item.to} className={cls}>
                <item.icon className="h-5 w-5" />
                {item.label}
              </a>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export function StatCard({
  icon: Icon,
  label,
  value,
  trend,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  trend?: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            {label}
          </p>
          <p className="mt-3 font-display text-4xl text-foreground">{value}</p>
          {trend && <p className="mt-2 text-xs text-primary">{trend}</p>}
        </div>
        <span className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-primary">
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </div>
  );
}

export function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    "En attente": "bg-amber-500/15 text-amber-300 border-amber-500/30",
    Acceptée: "bg-primary/15 text-primary border-primary/30",
    "En cours": "bg-blue-500/15 text-blue-300 border-blue-500/30",
    Terminée: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    Refusée: "bg-rose-500/15 text-rose-300 border-rose-500/30",
    Validé: "bg-primary/15 text-primary border-primary/30",
    "À valider": "bg-amber-500/15 text-amber-300 border-amber-500/30",
    Suspendu: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
        map[status] ?? "bg-surface text-muted-foreground border-border"
      }`}
    >
      {status}
    </span>
  );
}
