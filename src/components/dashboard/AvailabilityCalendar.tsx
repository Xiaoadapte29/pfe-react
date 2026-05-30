import { useEffect, useState } from "react";
import { CalendarOff, Save } from "lucide-react";
import { toast } from "sonner";

const DAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const SLOTS = ["08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00"];

const KEY = "amanah_availability";

type Grid = Record<string, boolean>; // `${day}-${slot}` -> available

function loadGrid(userId: string): Grid {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(`${KEY}_${userId}`) ?? "{}");
  } catch {
    return {};
  }
}

function saveGrid(userId: string, grid: Grid) {
  if (typeof window === "undefined") return;
  localStorage.setItem(`${KEY}_${userId}`, JSON.stringify(grid));
}

export interface AvailabilityCalendarProps {
  userId: string;
}

export function AvailabilityCalendar({ userId }: AvailabilityCalendarProps) {
  const [grid, setGrid] = useState<Grid>({});
  const [vacation, setVacation] = useState(false);

  useEffect(() => {
    setGrid(loadGrid(userId));
    if (typeof window !== "undefined") {
      setVacation(localStorage.getItem(`${KEY}_${userId}_vacation`) === "1");
    }
  }, [userId]);

  const toggle = (day: string, slot: string) => {
    const k = `${day}-${slot}`;
    setGrid((g) => ({ ...g, [k]: !g[k] }));
  };

  const save = () => {
    saveGrid(userId, grid);
    if (typeof window !== "undefined") {
      localStorage.setItem(`${KEY}_${userId}_vacation`, vacation ? "1" : "0");
    }
    toast.success("Disponibilités enregistrées");
  };

  const toggleVacation = () => {
    setVacation((v) => {
      const next = !v;
      toast(next ? "Mode vacances activé" : "Mode vacances désactivé");
      return next;
    });
  };

  return (
    <div className="rounded-3xl border border-border bg-surface p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-xl text-foreground">Mes disponibilités</h3>
          <p className="text-sm text-muted-foreground">
            Sélectionnez les créneaux pendant lesquels vous pouvez intervenir.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={toggleVacation}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
              vacation
                ? "border-amber-400/60 bg-amber-500/15 text-amber-300"
                : "border-border text-foreground hover:border-primary hover:text-primary"
            }`}
          >
            <CalendarOff className="h-3.5 w-3.5" />
            Mode vacances
          </button>
          <button
            onClick={save}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-glow hover:scale-[1.03] transition-transform"
          >
            <Save className="h-3.5 w-3.5" /> Enregistrer
          </button>
        </div>
      </header>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[480px] border-separate border-spacing-1 text-center text-xs">
          <thead>
            <tr>
              <th className="w-14" />
              {DAYS.map((d) => (
                <th
                  key={d}
                  className="rounded-lg bg-background/60 px-2 py-2 font-semibold text-muted-foreground"
                >
                  {d}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SLOTS.map((slot) => (
              <tr key={slot}>
                <td className="text-[10px] text-muted-foreground">{slot}</td>
                {DAYS.map((day) => {
                  const k = `${day}-${slot}`;
                  const on = !!grid[k] && !vacation;
                  return (
                    <td key={k}>
                      <button
                        type="button"
                        disabled={vacation}
                        onClick={() => toggle(day, slot)}
                        aria-pressed={on}
                        className={`h-9 w-full rounded-lg border text-[10px] font-semibold transition-all ${
                          vacation
                            ? "cursor-not-allowed border-border bg-background/40 text-muted-foreground/50"
                            : on
                              ? "border-primary bg-primary/20 text-primary shadow-glow"
                              : "border-border bg-background text-muted-foreground hover:border-primary/60 hover:text-primary"
                        }`}
                      >
                        {on ? "Dispo" : "—"}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
