import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth, type Role } from "@/lib/auth";
import { ArrowUpRight, Heart, Mail, Lock, Eye, EyeOff } from "lucide-react";
import authArt from "@/assets/auth-art.jpg";

export const Route = createFileRoute("/login")({
  component: LoginPage,
  head: () => ({
    meta: [{ title: "Connexion — AMANAH" }],
  }),
});

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("famille");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const u = await login(email, password, role);
    setLoading(false);
    const dest =
      u.role === "admin"
        ? "/dashboard/admin"
        : u.role === "aidant"
          ? "/dashboard/aidant"
          : u.role === "beneficiaire"
            ? "/dashboard/beneficiaire"
            : "/dashboard/famille";
    navigate({ to: dest });
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left: art panel */}
      <aside className="relative hidden overflow-hidden lg:block">
        <img src={authArt} alt="" className="absolute inset-0 h-full w-full object-cover opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-br from-background/80 via-background/40 to-background/80" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Link to="/" className="flex items-center gap-3 text-foreground">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-primary-gradient shadow-glow">
              <Heart className="h-5 w-5 fill-primary-foreground text-primary-foreground" />
            </span>
            <span className="font-display text-2xl">AMANAH</span>
          </Link>
          <div>
            <p className="font-script text-3xl text-primary">Bon retour parmi nous</p>
            <h2 className="mt-3 font-display text-5xl text-foreground">
              Reprenez le soin <br /> là où vous l'avez laissé.
            </h2>
            <p className="mt-5 max-w-md text-foreground/80">
              Accédez à votre espace personnel pour suivre les interventions, gérer vos demandes
              et rester en lien avec vos aidants.
            </p>
          </div>
          <p className="text-sm text-foreground/60">© AMANAH — confiance & soin au Maroc</p>
        </div>
      </aside>

      {/* Right: form */}
      <main className="relative flex items-center justify-center p-6 sm:p-10">
        <div className="absolute inset-0 bg-radial-glow opacity-50" />
        <div className="relative w-full max-w-md">
          <Link to="/" className="mb-10 inline-flex items-center gap-3 lg:hidden">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-primary-gradient shadow-glow">
              <Heart className="h-4 w-4 fill-primary-foreground text-primary-foreground" />
            </span>
            <span className="font-display text-xl">AMANAH</span>
          </Link>

          <p className="sparkle text-xs font-semibold uppercase tracking-[0.3em] text-foreground/70">
            Connexion
          </p>
          <h1 className="mt-4 font-display text-4xl text-foreground sm:text-5xl">
            Heureux de vous <span className="text-primary">revoir</span>.
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Pas encore de compte ?{" "}
            <Link to="/signup" className="font-semibold text-primary hover:underline">
              Créez-en un en 1 minute
            </Link>
          </p>

          <form onSubmit={submit} className="mt-8 space-y-5">
            <RoleSelect value={role} onChange={setRole} />

            <Field
              icon={Mail}
              label="Email"
              type="email"
              value={email}
              onChange={setEmail}
              placeholder="vous@email.com"
              required
            />
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Mot de passe
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type={show ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-border bg-surface pl-11 pr-12 py-3.5 text-sm text-foreground outline-none focus:border-primary"
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  aria-label="Afficher le mot de passe"
                  className="absolute right-3 top-1/2 -translate-y-1/2 grid h-8 w-8 place-items-center rounded-md text-muted-foreground hover:text-primary"
                >
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="inline-flex items-center gap-2 text-muted-foreground">
                <input type="checkbox" className="h-4 w-4 rounded border-border accent-[oklch(0.78_0.18_142)]" />
                Se souvenir de moi
              </label>
              <a href="#" className="text-primary hover:underline">
                Mot de passe oublié ?
              </a>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-7 py-4 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-[1.02] disabled:opacity-60"
            >
              {loading ? "Connexion..." : "Se connecter"}
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" />
            </button>
          </form>

          <p className="mt-8 text-center text-xs text-muted-foreground">
            Vos identifiants sont sécurisés et chiffrés conformément aux standards d'AMANAH.
          </p>
        </div>
      </main>
    </div>
  );
}

function Field({
  icon: Icon,
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  required,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-2 block text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        {label}
      </label>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
          placeholder={placeholder}
          className="w-full rounded-xl border border-border bg-surface pl-11 pr-4 py-3.5 text-sm text-foreground outline-none focus:border-primary"
        />
      </div>
    </div>
  );
}

const ROLES: { value: Role; label: string; desc: string }[] = [
  { value: "famille", label: "Famille", desc: "Suivre un proche" },
  { value: "beneficiaire", label: "Bénéficiaire", desc: "Recevoir de l'aide" },
  { value: "aidant", label: "Aidant", desc: "Proposer mes services" },
];

function RoleSelect({ value, onChange }: { value: Role; onChange: (r: Role) => void }) {
  return (
    <div>
      <label className="mb-2 block text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        Je suis...
      </label>
      <div className="grid grid-cols-3 gap-2">
        {ROLES.map((r) => (
          <button
            key={r.value}
            type="button"
            onClick={() => onChange(r.value)}
            className={`rounded-xl border p-3 text-left transition-all ${
              value === r.value
                ? "border-primary bg-primary/10 text-foreground"
                : "border-border bg-surface text-muted-foreground hover:border-primary/40"
            }`}
          >
            <p className="text-sm font-semibold">{r.label}</p>
            <p className="mt-0.5 text-[11px]">{r.desc}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
