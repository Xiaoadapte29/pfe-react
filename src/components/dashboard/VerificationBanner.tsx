import { Link } from "@tanstack/react-router";
import { AlertCircle, Clock, ShieldCheck, XCircle } from "lucide-react";
import type { StatutValidation } from "@/types/models";

export interface VerificationBannerProps {
  status: StatutValidation;
  refusalReason?: string;
}

export function VerificationBanner({ status, refusalReason }: VerificationBannerProps) {
  if (status === "VALIDE") {
    return (
      <div className="flex items-center gap-3 rounded-3xl border border-emerald-400/30 bg-emerald-500/10 p-5 text-sm text-emerald-300">
        <ShieldCheck className="h-5 w-5 shrink-0" />
        <div>
          <p className="font-semibold">Profil vérifié</p>
          <p className="text-emerald-300/80">
            Vous êtes visible publiquement et pouvez recevoir des demandes.
          </p>
        </div>
      </div>
    );
  }

  if (status === "REFUSE") {
    return (
      <div className="flex items-start gap-3 rounded-3xl border border-rose-400/30 bg-rose-500/10 p-5 text-sm text-rose-300">
        <XCircle className="h-5 w-5 shrink-0" />
        <div className="min-w-0">
          <p className="font-semibold">Candidature refusée</p>
          <p className="text-rose-300/80">
            {refusalReason ||
              "Vos documents n'ont pas pu être validés. Contactez le support pour relancer la procédure."}
          </p>
          <Link
            to="/contact"
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold underline underline-offset-4"
          >
            Contacter le support
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3 rounded-3xl border border-amber-400/30 bg-amber-500/10 p-5 text-sm text-amber-200">
      <Clock className="h-5 w-5 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-amber-200">Vérification en cours</p>
        <p className="text-amber-200/80">
          Votre profil est en attente de validation par notre équipe (24-48 h). Vous ne serez
          visible publiquement qu'une fois vérifié.
        </p>
      </div>
      <AlertCircle className="hidden h-4 w-4 sm:block" />
    </div>
  );
}
