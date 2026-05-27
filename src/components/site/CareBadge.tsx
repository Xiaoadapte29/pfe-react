export function CareBadge({ className = "" }: { className?: string }) {
  return (
    <div className={`relative h-36 w-36 ${className}`}>
      <div className="absolute inset-0 animate-spin-slow">
        <svg viewBox="0 0 200 200" className="h-full w-full">
          <defs>
            <path
              id="circlePath"
              d="M 100, 100 m -78, 0 a 78,78 0 1,1 156,0 a 78,78 0 1,1 -156,0"
            />
          </defs>
          <text className="fill-foreground" style={{ fontSize: "16px", letterSpacing: "6px" }}>
            <textPath href="#circlePath">
              SOIN ✦ FAMILLE ✦ CONFIANCE ✦ AMANAH ✦
            </textPath>
          </text>
        </svg>
      </div>
      <div className="absolute inset-6 grid place-items-center rounded-full bg-primary-gradient shadow-glow">
        <svg viewBox="0 0 24 24" className="h-12 w-12 text-primary-foreground" fill="none">
          <path
            d="M12 21s-7-4.534-7-10a4 4 0 0 1 7-2.646A4 4 0 0 1 19 11c0 5.466-7 10-7 10z"
            fill="currentColor"
          />
          <path
            d="M14 7l2-2m0 0l2 2m-2-2v6"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}
