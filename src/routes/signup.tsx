import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth, type Role } from "@/lib/auth";
import { aidantsService } from "@/services/aidants.service";
import {
  ArrowUpRight,
  Heart,
  Mail,
  Lock,
  User,
  MapPin,
  Stethoscope,
  Phone,
  Briefcase,
  FileText,
} from "lucide-react";
import { toast } from "sonner";
import authArt from "@/assets/auth-art.jpg";

export const Route = createFileRoute("/signup")({
  component: SignupPage,
  head: () => ({
    meta: [{ title: "Inscription — AMANAH" }],
  }),
});

const ROLES: { value: Role; label: string; desc: string }[] = [
  { value: "famille", label: "Famille", desc: "Je suis un proche" },
  { value: "beneficiaire", label: "Bénéficiaire", desc: "Je cherche de l'aide" },
  { value: "aidant", label: "Aidant", desc: "Je propose mes services" },
];

const SPECIALITES = [
  "Médical",
  "Personnes âgées",
  "Handicap",
  "Quotidien",
  "Mobilité",
  "Compagnie",
  "Hygiène",
];

function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [role, setRole] = useState<Role>("famille");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  // Aidant-specific
  const [specialite, setSpecialite] = useState(SPECIALITES[0]);
  const [experience, setExperience] = useState<number>(1);
  const [zoneIntervention, setZoneIntervention] = useState("");
  const [disponibilite, setDisponibilite] = useState(true);
  const [description, setDescription] = useState("");
  const [cinUrl, setCinUrl] = useState("");
  const [diplomeUrl, setDiplomeUrl] = useState("");
  // Bénéficiaire / Famille
  const [notesMedicales, setNotesMedicales] = useState("");
  const [relation, setRelation] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (role === "aidant" && (!specialite || !zoneIntervention.trim())) {
      toast.error("Spécialité et zone d'intervention requises");
      return;
    }
    if ((role === "famille" || role === "beneficiaire") && !cinUrl) {
      toast.error("Pièce d'identité requise pour la vérification");
      return;
    }
    setLoading(true);
    try {
      const u = await signup({
        name,
        email,
        password,
        role,
        city,
        phone,
        specialite: role === "aidant" ? specialite : undefined,
        zoneIntervention: role === "aidant" ? zoneIntervention : undefined,
        disponibilite: role === "aidant" ? disponibilite : undefined,
        description: role === "aidant" ? description : undefined,
        notesMedicales: role === "beneficiaire" ? notesMedicales : undefined,
        relation: role === "famille" ? relation : undefined,
        documentUrl: role === "famille" || role === "beneficiaire" ? cinUrl : undefined,
      });
      if (u.role === "aidant") {
        try {
          await aidantsService.register({
            id: u.id,
            name: u.name,
            city,
            specialite,
            experience,
            phone,
            zoneIntervention,
            disponibilite,
            description,
            cinUrl,
            diplomeUrl,
          });
        } catch {
          // non-blocking
        }
        toast.success("Profil aidant créé", {
          description: `Bienvenue ${u.name} — votre profil est en attente de validation par l'administrateur.`,
        });
      } else {
        toast.success("Compte créé", {
          description: `Bienvenue ${u.name}, ravi de vous accueillir sur AMANAH.`,
        });
      }
      const dest =
        u.role === "admin"
          ? "/dashboard/admin"
          : u.role === "aidant"
            ? "/dashboard/aidant"
            : u.role === "beneficiaire"
              ? "/dashboard/beneficiaire"
              : "/dashboard/famille";
      navigate({ to: dest });
    } catch (err) {
      const message =
        (err as { message?: string })?.message ?? "Inscription impossible. Réessayez.";
      toast.error("Échec de l'inscription", { description: message });
    } finally {
      setLoading(false);
    }
  };




  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <main className="relative flex items-center justify-center p-6 sm:p-10">
        <div className="absolute inset-0 bg-radial-glow opacity-50" />
        <div className="relative w-full max-w-lg">
          <Link to="/" className="mb-8 inline-flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-primary-gradient shadow-glow">
              <Heart className="h-5 w-5 fill-primary-foreground text-primary-foreground" />
            </span>
            <span className="font-display text-2xl">AMANAH</span>
          </Link>

          <p className="sparkle text-xs font-semibold uppercase tracking-[0.3em] text-foreground/70">
            Inscription · Étape {step}/2
          </p>
          <h1 className="mt-4 font-display text-4xl text-foreground sm:text-5xl">
            Créons votre <span className="text-primary">espace</span>.
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Vous avez déjà un compte ?{" "}
            <Link to="/login" className="font-semibold text-primary hover:underline">
              Connectez-vous
            </Link>
          </p>

          {/* Progress */}
          <div className="mt-6 flex gap-2">
            <span className={`h-1.5 flex-1 rounded-full ${step >= 1 ? "bg-primary" : "bg-border"}`} />
            <span className={`h-1.5 flex-1 rounded-full ${step >= 2 ? "bg-primary" : "bg-border"}`} />
          </div>

          <form onSubmit={submit} className="mt-8 space-y-5">
            {step === 1 && (
              <div className="animate-fade-up space-y-5">
                <div>
                  <label className="mb-3 block text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Quel est votre rôle ?
                  </label>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {ROLES.map((r) => (
                      <button
                        key={r.value}
                        type="button"
                        onClick={() => setRole(r.value)}
                        className={`rounded-2xl border p-5 text-left transition-all ${
                          role === r.value
                            ? "border-primary bg-primary/10 shadow-glow"
                            : "border-border bg-surface hover:border-primary/40"
                        }`}
                      >
                        <p className="font-display text-xl text-foreground">{r.label}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{r.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-7 py-4 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-[1.02]"
                >
                  Continuer <ArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" />
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="animate-fade-up space-y-5">
                <Field icon={User} label="Nom complet" value={name} onChange={setName} required />
                <Field
                  icon={Mail}
                  label="Email"
                  type="email"
                  value={email}
                  onChange={setEmail}
                  required
                />
                <Field
                  icon={Lock}
                  label="Mot de passe"
                  type="password"
                  value={password}
                  onChange={setPassword}
                  required
                />
                <Field icon={MapPin} label="Ville" value={city} onChange={setCity} placeholder="Casablanca" />
                <Field icon={Phone} label="Téléphone" value={phone} onChange={setPhone} placeholder="+212 6 00 00 00 00" />

                {role === "aidant" && (
                  <div className="grid gap-5 sm:grid-cols-2 rounded-2xl border border-primary/20 bg-primary/5 p-4">
                    <div className="sm:col-span-2 text-[11px] font-semibold uppercase tracking-widest text-primary">
                      Profil aidant
                    </div>
                    <div>
                      <label className="mb-2 block text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                        Spécialité
                      </label>
                      <div className="relative">
                        <Stethoscope className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <select
                          value={specialite}
                          onChange={(e) => setSpecialite(e.target.value)}
                          required
                          className="w-full appearance-none rounded-xl border border-border bg-surface pl-11 pr-4 py-3.5 text-sm text-foreground outline-none focus:border-primary"
                        >
                          {SPECIALITES.map((s) => (
                            <option key={s} value={s} className="bg-background">
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="mb-2 block text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                        Expérience (années)
                      </label>
                      <div className="relative">
                        <Briefcase className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                          type="number"
                          min={0}
                          max={50}
                          value={experience}
                          onChange={(e) => setExperience(Number(e.target.value))}
                          className="w-full rounded-xl border border-border bg-surface pl-11 pr-4 py-3.5 text-sm text-foreground outline-none focus:border-primary"
                        />
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-2 block text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                        Zone d'intervention
                      </label>
                      <div className="relative">
                        <MapPin className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                          value={zoneIntervention}
                          onChange={(e) => setZoneIntervention(e.target.value)}
                          required
                          placeholder="Casablanca, Mohammedia..."
                          className="w-full rounded-xl border border-border bg-surface pl-11 pr-4 py-3.5 text-sm text-foreground outline-none focus:border-primary"
                        />
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-2 block text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                        Présentation
                      </label>
                      <div className="relative">
                        <FileText className="pointer-events-none absolute left-4 top-4 h-4 w-4 text-muted-foreground" />
                        <textarea
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          rows={3}
                          placeholder="Quelques mots sur votre expérience et votre approche..."
                          className="w-full rounded-xl border border-border bg-surface pl-11 pr-4 py-3.5 text-sm text-foreground outline-none focus:border-primary"
                        />
                      </div>
                    </div>
                    <label className="sm:col-span-2 flex items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground">
                      <input
                        type="checkbox"
                        checked={disponibilite}
                        onChange={(e) => setDisponibilite(e.target.checked)}
                        className="h-4 w-4 rounded border-border accent-[oklch(0.78_0.18_142)]"
                      />
                      Je suis disponible pour de nouvelles missions
                    </label>
                    <FileField label="Carte d'identité (CIN)" value={cinUrl} onChange={setCinUrl} required />
                    <FileField label="Diplôme / certification" value={diplomeUrl} onChange={setDiplomeUrl} required />
                    <p className="sm:col-span-2 text-[11px] text-muted-foreground">
                      Votre profil restera <strong>en attente</strong> jusqu'à validation par l'administrateur AMANAH.
                    </p>
                  </div>
                )}

                {(role === "famille" || role === "beneficiaire") && (
                  <div className="grid gap-5 sm:grid-cols-2 rounded-2xl border border-primary/20 bg-primary/5 p-4">
                    <div className="sm:col-span-2 text-[11px] font-semibold uppercase tracking-widest text-primary">
                      Vérification d'identité
                    </div>
                    {role === "beneficiaire" && (
                      <div className="sm:col-span-2">
                        <label className="mb-2 block text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                          Notes médicales (optionnel)
                        </label>
                        <textarea
                          value={notesMedicales}
                          onChange={(e) => setNotesMedicales(e.target.value)}
                          rows={2}
                          placeholder="Conditions, allergies, traitements en cours..."
                          className="w-full rounded-xl border border-border bg-surface px-4 py-3.5 text-sm text-foreground outline-none focus:border-primary"
                        />
                      </div>
                    )}
                    {role === "famille" && (
                      <div className="sm:col-span-2">
                        <label className="mb-2 block text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                          Lien avec le bénéficiaire
                        </label>
                        <input
                          value={relation}
                          onChange={(e) => setRelation(e.target.value)}
                          placeholder="Fils, fille, conjoint..."
                          className="w-full rounded-xl border border-border bg-surface px-4 py-3.5 text-sm text-foreground outline-none focus:border-primary"
                        />
                      </div>
                    )}
                    <div className="sm:col-span-2">
                      <FileField label="Pièce d'identité (CIN ou passeport)" value={cinUrl} onChange={setCinUrl} required />
                    </div>
                    <p className="sm:col-span-2 text-[11px] text-muted-foreground">
                      Votre compte sera <strong>en attente de vérification</strong> par l'équipe AMANAH (généralement &lt; 24h).
                    </p>
                  </div>
                )}





                <label className="flex items-start gap-3 text-xs text-muted-foreground">
                  <input
                    type="checkbox"
                    required
                    className="mt-0.5 h-4 w-4 rounded border-border accent-[oklch(0.78_0.18_142)]"
                  />
                  J'accepte les <a className="text-primary hover:underline" href="#">conditions d'utilisation</a> et la
                  politique de confidentialité d'AMANAH.
                </label>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="rounded-full border border-border px-6 py-4 text-sm font-semibold text-foreground hover:border-primary"
                  >
                    Retour
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="group inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-7 py-4 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-[1.02] disabled:opacity-60"
                  >
                    {loading ? "Création..." : "Créer mon compte"}
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" />
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </main>

      <aside className="relative hidden overflow-hidden lg:block">
        <img src={authArt} alt="" className="absolute inset-0 h-full w-full object-cover opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-bl from-background/80 via-background/40 to-background/80" />
        <div className="relative flex h-full flex-col justify-end p-12">
          <p className="font-script text-3xl text-primary">Soyez les bienvenus</p>
          <h2 className="mt-3 font-display text-5xl text-foreground">
            Une communauté qui <br /> prend soin des siens.
          </h2>
          <p className="mt-5 max-w-md text-foreground/80">
            Plus de 480 familles et 320 aidants vérifiés rejoignent AMANAH chaque mois pour
            réinventer le soin à domicile au Maroc.
          </p>
        </div>
      </aside>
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

function FileField({
  label,
  value,
  onChange,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-2 block text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        {label}
      </label>
      <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-border bg-surface px-4 py-3 text-xs text-muted-foreground hover:border-primary hover:text-primary">
        <FileText className="h-4 w-4" />
        <span className="flex-1 truncate">{value ? "Document chargé ✓" : "Choisir un fichier (PDF, JPG, PNG)"}</span>
        <input
          type="file"
          accept="application/pdf,image/*"
          required={required && !value}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            const reader = new FileReader();
            reader.onload = () => onChange(typeof reader.result === "string" ? reader.result : "");
            reader.readAsDataURL(f);
          }}
          className="hidden"
        />
      </label>
    </div>
  );
}
