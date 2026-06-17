import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { aidantsService } from "@/services/aidants.service";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { useAuth } from "@/lib/auth";
import { aidantsStore } from "@/lib/aidants";
import { toast } from "sonner";
import { User, Mail, MapPin, Phone, Image as ImageIcon, Save, Trash2, Lock, ShieldCheck, ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
  head: () => ({ meta: [{ title: "Mon profil — AMANAH" }] }),
});

function ProfilePage() {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

  useEffect(() => {
    if (!user) {
      navigate({ to: "/login" });
      return;
    }
    setName(user.name);
    setEmail(user.email);
    setCity(user.city ?? "");
    setPhone(user.phone ?? "");
    setAvatarUrl(user.avatarUrl ?? "");
  }, [user, navigate]);

  if (!user) return null;

  const initials = (name || user.name)
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

 const save = async (e: React.FormEvent) => {
  e.preventDefault();

  updateProfile({
    name,
    email,
    city,
    phone,
    avatarUrl,
  });

  if (user.role === "aidant") {
    try {
      await aidantsService.update(user.id, {
        name,
        city,
        phone,
        photoProfil: avatarUrl,
      });
    } catch (error) {
      console.error(error);
    }
  }

  toast.success("Profil mis à jour");
};
  const onPickAvatar = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setAvatarUrl(String(reader.result));
    reader.readAsDataURL(file);
  };

  const dashPath =
    user.role === "admin"
      ? "/dashboard/admin"
      : user.role === "aidant"
        ? "/dashboard/aidant"
        : user.role === "beneficiaire"
          ? "/dashboard/beneficiaire"
          : "/dashboard/famille";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="pt-28 pb-20">
        <div className="mx-auto max-w-4xl px-6 lg:px-10">
          <Link
            to={dashPath}
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" /> Retour au tableau de bord
          </Link>

          <div className="mt-6 text-center">
            <p className="font-script text-3xl text-primary">Mon espace</p>
            <h1 className="mt-2 font-display text-4xl sm:text-5xl">Gérer mon profil</h1>
            <p className="mt-3 text-sm text-muted-foreground">
              Mettez à jour vos informations, votre photo et vos préférences AMANAH.
            </p>
          </div>

          <form
            onSubmit={save}
            className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.5fr]"
          >
            {/* Avatar card */}
            <aside className="rounded-3xl border border-border bg-surface p-7 text-center">
              <div className="mx-auto h-32 w-32 overflow-hidden rounded-full bg-primary-gradient grid place-items-center shadow-glow">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={name} className="h-full w-full object-cover" />
                ) : (
                  <span className="font-display text-4xl text-primary-foreground">{initials}</span>
                )}
              </div>
              <p className="mt-5 font-display text-2xl">{name || "Votre nom"}</p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-primary">
                <ShieldCheck className="h-3.5 w-3.5" /> {user.role}
              </p>

              <label className="mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-dashed border-border px-5 py-3 text-sm font-semibold hover:border-primary hover:text-primary">
                <ImageIcon className="h-4 w-4" /> Changer la photo
                <input type="file" accept="image/*" hidden onChange={onPickAvatar} />
              </label>
              {avatarUrl && (
                <button
                  type="button"
                  onClick={() => setAvatarUrl("")}
                  className="mt-2 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Retirer la photo
                </button>
              )}
            </aside>

            {/* Fields */}
            <div className="rounded-3xl border border-border bg-surface p-7 sm:p-9">
              <h2 className="font-display text-2xl">Informations</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Ces informations apparaissent sur votre profil et vos réservations.
              </p>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <Field icon={User} label="Nom complet" value={name} onChange={setName} />
                <Field icon={Mail} label="Email" type="email" value={email} onChange={setEmail} />
                <Field icon={MapPin} label="Ville" value={city} onChange={setCity} />
                <Field icon={Phone} label="Téléphone" type="tel" value={phone} onChange={setPhone} />
                <Field icon={Lock} label="Mot de passe" type="password" value="••••••••" onChange={() => {}} />
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-glow hover:scale-[1.03] transition-transform"
                >
                  <Save className="h-4 w-4" /> Enregistrer
                </button>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    toast.success("Déconnexion réussie");
                    navigate({ to: "/" });
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3.5 text-sm font-semibold text-foreground hover:border-rose-500 hover:text-rose-400"
                >
                  Se déconnecter
                </button>
              </div>
            </div>
          </form>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function Field({
  icon: Icon,
  label,
  type = "text",
  value,
  onChange,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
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
          className="w-full rounded-xl border border-border bg-background pl-11 pr-4 py-3.5 text-sm outline-none focus:border-primary"
        />
      </div>
    </div>
  );
}
