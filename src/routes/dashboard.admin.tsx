import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard,
  Users,
  Shield,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  TrendingUp,
  UserCheck,
  Activity,
  Star,
  Search,
  Eye,
  Download,
  FileText,
} from "lucide-react";
import { DashboardShell, StatCard, StatusPill } from "@/components/dashboard/DashboardShell";
import { toast } from "sonner";
import { useAidants } from "@/hooks/useAidants";
import { aidantsService } from "@/services/aidants.service";
import { authService } from "@/services/auth.service";
import type { Aidant, StatutValidation, User } from "@/types/models";

export const Route = createFileRoute("/dashboard/admin")({
  component: AdminDashboard,
  head: () => ({ meta: [{ title: "Administration — AMANAH" }] }),
});

function scrollTo(id: string) {
  if (typeof document === "undefined") return;
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  else window.scrollTo({ top: 0, behavior: "smooth" });
}

const STATUS_LABEL: Record<StatutValidation, "À valider" | "Validé" | "Suspendu"> = {
  EN_ATTENTE: "À valider",
  VALIDE: "Validé",
  REFUSE: "Suspendu",
};

function AdminDashboard() {
  const { data: aidants, refresh } = useAidants("all");
  const [q, setQ] = useState("");
  const [profile, setProfile] = useState<Aidant | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [docUser, setDocUser] = useState<User | null>(null);

  const refreshUsers = async () => {
    try { setUsers(await authService.listUsers()); } catch { /* ignore */ }
  };
  useEffect(() => { void refreshUsers(); }, []);

  const validateUser = async (id: string) => {
    await authService.validateUser(id);
    await refreshUsers();
    toast.success("Compte validé");
  };
  const rejectUser = async (id: string) => {
    const reason = typeof window !== "undefined" ? window.prompt("Motif du refus (optionnel)") ?? undefined : undefined;
    await authService.rejectUser(id, reason);
    await refreshUsers();
    toast.success("Document refusé");
  };
  const toggleSuspend = async (u: User) => {
    await authService.suspendUser(u.id, !u.suspended);
    await refreshUsers();
    toast.success(!u.suspended ? "Compte suspendu" : "Compte réactivé");
  };

  const validate = async (id: string) => {
    await aidantsService.validate(id);
    await refresh();
    toast.success("Aidant validé");
  };
  const reject = async (id: string) => {
    const reason = typeof window !== "undefined" ? window.prompt("Motif du refus (optionnel)") ?? undefined : undefined;
    await aidantsService.reject(id, reason);
    await refresh();
    toast.success("Aidant refusé / suspendu");
  };

  const exportCsv = () => {
    const rows = [
      ["ID", "Nom", "Ville", "Spécialité", "Note", "Statut"],
      ...aidants.map((a) => [
        a.id,
        a.name,
        a.city,
        a.specialite ?? "",
        String(a.noteMoyenne ?? a.rating ?? 0),
        STATUS_LABEL[(a.statutValidation ?? "EN_ATTENTE") as StatutValidation],
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "amanah-aidants.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Export CSV téléchargé");
  };

  const filtered = useMemo(
    () =>
      aidants.filter((a) => {
        const hay = `${a.name} ${a.city} ${a.specialite ?? ""}`.toLowerCase();
        return hay.includes(q.toLowerCase());
      }),
    [aidants, q],
  );

  const pendingCount = aidants.filter((a) => (a.statutValidation ?? "EN_ATTENTE") === "EN_ATTENTE").length;
  const validatedCount = aidants.filter((a) => a.statutValidation === "VALIDE").length;

  const NAV = [
    { label: "Vue d'ensemble", icon: LayoutDashboard, onClick: () => scrollTo("hero") },
    { label: "Utilisateurs", icon: Users, onClick: () => scrollTo("kpis") },
    { label: "Validation aidants", icon: Shield, onClick: () => scrollTo("validation") },
    { label: "Signalements", icon: AlertTriangle, onClick: () => scrollTo("reports") },
  ];

  return (
    <DashboardShell nav={NAV} role="admin" title="Administration">
      {/* Header */}
      <section id="hero" className="relative overflow-hidden rounded-3xl border border-border bg-surface p-8 sm:p-10 scroll-mt-24">
        <div className="absolute -left-20 -top-20 h-80 w-80 rounded-full bg-primary/20 blur-3xl" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-script text-2xl text-primary">Console administrateur</p>
            <h1 className="mt-1 font-display text-4xl text-foreground sm:text-5xl">
              Pilotez la plateforme AMANAH.
            </h1>
            <p className="mt-3 max-w-xl text-sm text-muted-foreground">
              Validez les aidants, surveillez l'activité et garantissez la qualité du service.
            </p>
          </div>
          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-glow hover:scale-[1.04] transition-transform"
          >
            <Download className="h-4 w-4" /> Exporter CSV
          </button>
        </div>
      </section>

      {/* KPIs */}
      <section id="kpis" className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 scroll-mt-24">
        <StatCard icon={Users} label="Aidants enregistrés" value={String(aidants.length)} trend={`${pendingCount} en attente`} />
        <StatCard icon={UserCheck} label="Aidants validés" value={String(validatedCount)} trend="Visibles publiquement" />
        <StatCard icon={Activity} label="Interventions actives" value="58" trend="↑ 9% cette semaine" />
        <StatCard icon={Star} label="Note plateforme" value="4.86" trend="Stable" />
      </section>

      {/* User verification (famille + bénéficiaire) */}
      <section id="user-verification" className="mt-6 rounded-3xl border border-border bg-surface scroll-mt-24">
        <header className="flex flex-col gap-2 border-b border-border p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl text-foreground">Vérification d'identité — utilisateurs</h2>
            <p className="text-sm text-muted-foreground">
              Valider les pièces d'identité des familles et bénéficiaires.
            </p>
          </div>
          <span className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
            {users.filter((u) => u.role !== "aidant" && u.role !== "admin" && (u.statutValidation ?? "EN_ATTENTE") === "EN_ATTENTE").length} en attente
          </span>
        </header>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-6 py-4">Utilisateur</th>
                <th className="px-6 py-4">Rôle</th>
                <th className="px-6 py-4">Ville</th>
                <th className="px-6 py-4">Statut</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.filter((u) => u.role !== "aidant" && u.role !== "admin").length === 0 && (
                <tr><td colSpan={5} className="px-6 py-10 text-center text-muted-foreground">Aucun utilisateur à vérifier.</td></tr>
              )}
              {users.filter((u) => u.role !== "aidant" && u.role !== "admin").map((u) => {
                const sv = (u.statutValidation ?? "EN_ATTENTE") as StatutValidation;
                const label = STATUS_LABEL[sv];
                return (
                  <tr key={u.id} className="text-foreground/90 hover:bg-background/50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <span className="grid h-10 w-10 place-items-center rounded-full bg-primary-gradient text-xs font-bold text-primary-foreground">
                          {u.name.split(" ").map((p) => p[0]).join("").slice(0, 2)}
                        </span>
                        <div>
                          <p className="font-semibold">{u.name}</p>
                          <p className="text-xs text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground capitalize">{u.role}</td>
                    <td className="px-6 py-4 text-muted-foreground">{u.city ?? "—"}</td>
                    <td className="px-6 py-4"><StatusPill status={label} />{u.suspended && <span className="ml-2 rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] uppercase text-rose-300">Suspendu</span>}</td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        {u.documentUrl && (
                          <button onClick={() => setDocUser(u)} aria-label="Voir document" className="grid h-9 w-9 place-items-center rounded-lg border border-border hover:border-primary hover:text-primary">
                            <Eye className="h-4 w-4" />
                          </button>
                        )}
                        {sv !== "VALIDE" && (
                          <button onClick={() => validateUser(u.id)} aria-label="Valider" className="grid h-9 w-9 place-items-center rounded-lg bg-primary/15 text-primary hover:bg-primary hover:text-primary-foreground">
                            <CheckCircle2 className="h-4 w-4" />
                          </button>
                        )}
                        {sv !== "REFUSE" && (
                          <button onClick={() => rejectUser(u.id)} aria-label="Refuser" className="grid h-9 w-9 place-items-center rounded-lg bg-rose-500/15 text-rose-300 hover:bg-rose-500 hover:text-white">
                            <XCircle className="h-4 w-4" />
                          </button>
                        )}
                        <button onClick={() => toggleSuspend(u)} aria-label="Suspendre" className="rounded-lg border border-border px-3 text-xs hover:border-amber-400 hover:text-amber-300">
                          {u.suspended ? "Réactiver" : "Suspendre"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Validation table */}

      <section id="validation" className="mt-6 rounded-3xl border border-border bg-surface scroll-mt-24">
        <header className="flex flex-col gap-4 border-b border-border p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl text-foreground">Validation des aidants</h2>
            <p className="text-sm text-muted-foreground">Approuvez, suspendez ou consultez les profils</p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Rechercher un aidant..."
              className="w-full rounded-full border border-border bg-background pl-11 pr-4 py-2.5 text-sm text-foreground outline-none focus:border-primary"
            />
          </div>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-6 py-4">Aidant</th>
                <th className="px-6 py-4">Spécialité</th>
                <th className="px-6 py-4">Ville</th>
                <th className="px-6 py-4">Note</th>
                <th className="px-6 py-4">Statut</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-sm text-muted-foreground">
                    Aucun aidant enregistré pour l'instant.
                  </td>
                </tr>
              )}
              {filtered.map((a) => {
                const statusLabel = STATUS_LABEL[(a.statutValidation ?? "EN_ATTENTE") as StatutValidation];
                const note = a.noteMoyenne ?? a.rating ?? 0;
                return (
                  <tr key={a.id} className="text-foreground/90 hover:bg-background/50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <span className="grid h-10 w-10 place-items-center rounded-full bg-primary-gradient text-xs font-bold text-primary-foreground">
                          {a.name
                            .split(" ")
                            .map((p) => p[0])
                            .join("")
                            .slice(0, 2)}
                        </span>
                        <div>
                          <p className="font-semibold">{a.name}</p>
                          <p className="text-xs text-muted-foreground">{a.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">{a.specialite ?? a.role}</td>
                    <td className="px-6 py-4 text-muted-foreground">{a.city}</td>
                    <td className="px-6 py-4">
                      {note > 0 ? (
                        <span className="inline-flex items-center gap-1 text-primary">
                          <Star className="h-3.5 w-3.5 fill-primary" /> {note}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <StatusPill status={statusLabel} />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setProfile(a)}
                          aria-label="Voir le profil"
                          className="grid h-9 w-9 place-items-center rounded-lg border border-border text-foreground hover:border-primary hover:text-primary"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {a.statutValidation !== "VALIDE" && (
                          <button
                            onClick={() => validate(a.id)}
                            aria-label="Valider"
                            className="grid h-9 w-9 place-items-center rounded-lg bg-primary/15 text-primary hover:bg-primary hover:text-primary-foreground"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </button>
                        )}
                        {a.statutValidation !== "REFUSE" && (
                          <button
                            onClick={() => reject(a.id)}
                            aria-label="Refuser"
                            className="grid h-9 w-9 place-items-center rounded-lg bg-rose-500/15 text-rose-300 hover:bg-rose-500 hover:text-white"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Activity & Cities */}
      <section id="reports" className="mt-6 grid gap-6 lg:grid-cols-2 scroll-mt-24">
        <div className="rounded-3xl border border-border bg-surface p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-2xl text-foreground">Activité par ville</h3>
            <TrendingUp className="h-5 w-5 text-primary" />
          </div>
          <ul className="mt-5 space-y-4">
            {[
              { city: "Casablanca", v: 88 },
              { city: "Rabat", v: 64 },
              { city: "Marrakech", v: 52 },
              { city: "Fès", v: 38 },
              { city: "Tanger", v: 31 },
            ].map((c) => (
              <li key={c.city}>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-foreground">{c.city}</span>
                  <span className="text-muted-foreground">{c.v} interventions</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-background">
                  <div
                    className="h-full rounded-full bg-primary-gradient"
                    style={{ width: `${c.v}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-3xl border border-border bg-surface p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-2xl text-foreground">Signalements récents</h3>
            <AlertTriangle className="h-5 w-5 text-amber-300" />
          </div>
          <ul className="mt-5 space-y-3">
            {[
              { who: "Famille El Fassi", what: "Retard de l'aidant", when: "il y a 2h" },
              { who: "Bénéficiaire #B-309", what: "Demande d'annulation", when: "il y a 5h" },
              { who: "Aidant Imane Saidi", what: "Profil incomplet", when: "Hier" },
            ].map((s, i) => (
              <li
                key={i}
                className="flex items-start gap-4 rounded-2xl border border-border bg-background p-4"
              >
                <span className="grid h-10 w-10 place-items-center rounded-full bg-amber-500/15 text-amber-300">
                  <AlertTriangle className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-foreground">{s.who}</p>
                  <p className="text-xs text-muted-foreground">{s.what}</p>
                </div>
                <button
                  onClick={() => toast.success(`Signalement traité : ${s.who}`)}
                  className="rounded-full border border-border px-3 py-1.5 text-xs font-semibold hover:border-primary hover:text-primary"
                >
                  Traiter
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {profile && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-background/80 p-4 backdrop-blur-sm"
          onClick={() => setProfile(null)}
        >
          <div
            className="relative w-full max-w-md rounded-3xl border border-border bg-surface p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setProfile(null)}
              aria-label="Fermer"
              className="absolute right-5 top-5 grid h-9 w-9 place-items-center rounded-full border border-border hover:border-primary hover:text-primary"
            >
              <XCircle className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-4">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-primary-gradient text-lg font-bold text-primary-foreground">
                {profile.name.split(" ").map((p) => p[0]).join("").slice(0, 2)}
              </span>
              <div>
                <h3 className="font-display text-2xl">{profile.name}</h3>
                <p className="text-sm text-primary">{profile.specialite ?? profile.role}</p>
              </div>
            </div>
            <dl className="mt-6 grid gap-3 text-sm">
              <div className="flex justify-between border-b border-border pb-2">
                <dt className="text-muted-foreground">ID</dt>
                <dd>{profile.id}</dd>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <dt className="text-muted-foreground">Ville</dt>
                <dd>{profile.city}</dd>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <dt className="text-muted-foreground">Zone</dt>
                <dd>{profile.zoneIntervention ?? "—"}</dd>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <dt className="text-muted-foreground">Disponibilité</dt>
                <dd>{profile.disponibilite ? "Disponible" : "Indisponible"}</dd>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <dt className="text-muted-foreground">Note moyenne</dt>
                <dd>{(profile.noteMoyenne ?? profile.rating ?? 0) > 0 ? `${profile.noteMoyenne ?? profile.rating} / 5` : "—"}</dd>
              </div>
              <div className="flex justify-between border-b border-border pb-2">
                <dt className="text-muted-foreground">Statut</dt>
                <dd><StatusPill status={STATUS_LABEL[(profile.statutValidation ?? "EN_ATTENTE") as StatutValidation]} /></dd>
              </div>
              <div className="border-b border-border pb-2">
                <dt className="text-muted-foreground mb-1">Documents</dt>
                <dd className="flex flex-wrap gap-2">
                  {profile.cinUrl ? (
                    <a href={profile.cinUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-3 py-1 text-xs hover:border-primary hover:text-primary">
                      <FileText className="h-3 w-3" /> CIN
                    </a>
                  ) : <span className="text-xs text-muted-foreground">CIN manquante</span>}
                  {profile.diplomeUrl ? (
                    <a href={profile.diplomeUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-3 py-1 text-xs hover:border-primary hover:text-primary">
                      <FileText className="h-3 w-3" /> Diplôme
                    </a>
                  ) : <span className="text-xs text-muted-foreground">Diplôme manquant</span>}
                </dd>
              </div>
              {profile.refusalReason && (
                <div className="rounded-2xl bg-rose-500/10 p-3 text-xs text-rose-300">
                  Motif refus : {profile.refusalReason}
                </div>
              )}
            </dl>
            <div className="mt-6 flex gap-2">
              {profile.statutValidation !== "VALIDE" && (
                <button
                  onClick={() => { validate(profile.id); setProfile(null); }}
                  className="flex-1 rounded-full bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground hover:scale-[1.02] transition-transform"
                >
                  Valider
                </button>
              )}
              {profile.statutValidation !== "REFUSE" && (
                <button
                  onClick={() => { reject(profile.id); setProfile(null); }}
                  className="flex-1 rounded-full border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-300 hover:bg-rose-500 hover:text-white"
                >
                  Refuser
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      {docUser && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-background/80 p-4 backdrop-blur-sm" onClick={() => setDocUser(null)}>
          <div className="relative w-full max-w-lg rounded-3xl border border-border bg-surface p-6" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setDocUser(null)} aria-label="Fermer" className="absolute right-5 top-5 grid h-9 w-9 place-items-center rounded-full border border-border hover:border-primary hover:text-primary">
              <XCircle className="h-4 w-4" />
            </button>
            <h3 className="font-display text-xl">Pièce d'identité — {docUser.name}</h3>
            <p className="mt-1 text-xs text-muted-foreground capitalize">{docUser.role} · {docUser.email}</p>
            <div className="mt-5 overflow-hidden rounded-2xl border border-border bg-background">
              {docUser.documentUrl?.startsWith("data:image") || docUser.documentUrl?.match(/\.(png|jpe?g|webp)$/i) ? (
                <img src={docUser.documentUrl} alt="Pièce d'identité" className="max-h-[60vh] w-full object-contain" />
              ) : (
                <a href={docUser.documentUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 p-6 text-primary hover:underline">
                  <FileText className="h-4 w-4" /> Ouvrir le document
                </a>
              )}
            </div>
            <div className="mt-5 flex gap-2">
              <button onClick={() => { void validateUser(docUser.id); setDocUser(null); }} className="flex-1 rounded-full bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground">Valider</button>
              <button onClick={() => { void rejectUser(docUser.id); setDocUser(null); }} className="flex-1 rounded-full border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-300 hover:bg-rose-500 hover:text-white">Refuser</button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
