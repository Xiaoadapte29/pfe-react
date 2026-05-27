export function PageHero({
  eyebrow,
  title,
  sub,
}: {
  eyebrow: string;
  title: [string, string];
  sub: string;
}) {
  return (
    <section className="relative overflow-hidden pt-40 pb-20 lg:pt-48 lg:pb-28">
      <div className="absolute inset-0 bg-radial-glow opacity-70" />
      <div className="absolute -top-32 left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-primary/15 blur-[120px]" />
      <div className="relative mx-auto max-w-[1100px] px-6 text-center lg:px-10">
        <p className="sparkle inline-flex text-xs font-semibold uppercase tracking-[0.3em] text-foreground/70">
          {eyebrow}
        </p>
        <h1 className="mt-6 font-display text-5xl text-balance text-foreground sm:text-6xl lg:text-7xl">
          {title[0]} <span className="text-primary">{title[1]}</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          {sub}
        </p>
      </div>
    </section>
  );
}
