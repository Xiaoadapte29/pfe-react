import { useEffect, useRef, useState } from "react";

const STATS = [
  { v: 12000, suf: "+", label: "Interventions réalisées" },
  { v: 320, suf: "+", label: "Aidants vérifiés" },
  { v: 14, suf: "", label: "Villes au Maroc" },
  { v: 98, suf: "%", label: "Familles satisfaites" },
];

function Counter({ to, suffix }: { to: number; suffix: string }) {
  const [n, setN] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let started = false;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && !started) {
            started = true;
            const dur = 1600;
            const t0 = performance.now();
            const tick = (t: number) => {
              const p = Math.min(1, (t - t0) / dur);
              setN(Math.floor(p * to));
              if (p < 1) requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
          }
        });
      },
      { threshold: 0.4 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [to]);
  return (
    <span ref={ref}>
      {n.toLocaleString("fr-FR")}
      {suffix}
    </span>
  );
}

export function StatsSection() {
  return (
    <section className="relative">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <div className="relative overflow-hidden rounded-[2rem] bg-primary-gradient px-8 py-14 sm:px-14 sm:py-16">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/15 blur-3xl" />
          <div className="absolute -left-10 -bottom-10 h-56 w-56 rounded-full bg-black/10 blur-2xl" />
          <div className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.label} className="text-primary-foreground">
                <div className="font-display text-5xl sm:text-6xl">
                  <Counter to={s.v} suffix={s.suf} />
                </div>
                <p className="mt-2 text-sm font-medium opacity-90">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
