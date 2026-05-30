import { Check, Circle, Clock, Play, XCircle } from "lucide-react";
import type { BookingStatus } from "@/types/models";

const STEPS: { key: BookingStatus; label: string; icon: typeof Check }[] = [
  { key: "En attente", label: "Demandée", icon: Clock },
  { key: "Acceptée", label: "Acceptée", icon: Check },
  { key: "En cours", label: "En cours", icon: Play },
  { key: "Terminée", label: "Terminée", icon: Check },
];

function progressFor(status: BookingStatus): number {
  switch (status) {
    case "En attente":
      return 10;
    case "Acceptée":
      return 40;
    case "En cours":
      return 70;
    case "Terminée":
      return 100;
    default:
      return 0;
  }
}

export interface InterventionTimelineProps {
  status: BookingStatus;
  compact?: boolean;
}

export function InterventionTimeline({ status, compact = false }: InterventionTimelineProps) {
  const cancelled = status === "Refusée" || status === "Annulée";
  const reachedIdx = STEPS.findIndex((s) => s.key === status);
  const progress = cancelled ? 100 : progressFor(status);

  return (
    <div className="w-full">
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-background">
        <div
          className={`absolute inset-y-0 left-0 rounded-full transition-all ${
            cancelled ? "bg-rose-500" : "bg-primary-gradient"
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>

      {cancelled ? (
        <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-rose-500/15 px-3 py-1 text-xs font-semibold text-rose-300">
          <XCircle className="h-3.5 w-3.5" />
          {status === "Refusée" ? "Refusée par l'aidant" : "Annulée"}
        </div>
      ) : (
        <ol
          className={`mt-4 grid gap-2 ${
            compact ? "grid-cols-4" : "grid-cols-2 sm:grid-cols-4"
          }`}
        >
          {STEPS.map((step, idx) => {
            const done = reachedIdx >= idx;
            const current = reachedIdx === idx;
            const Icon = done ? step.icon : Circle;
            return (
              <li
                key={step.key}
                className={`flex items-center gap-2 rounded-2xl border px-3 py-2 text-xs transition-colors ${
                  done
                    ? "border-primary/40 bg-primary/10 text-primary"
                    : "border-border bg-background text-muted-foreground"
                } ${current ? "shadow-glow" : ""}`}
              >
                <span
                  className={`grid h-6 w-6 place-items-center rounded-full ${
                    done
                      ? "bg-primary text-primary-foreground"
                      : "bg-background text-muted-foreground"
                  }`}
                >
                  <Icon className="h-3 w-3" />
                </span>
                <span className="truncate font-semibold">{step.label}</span>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
