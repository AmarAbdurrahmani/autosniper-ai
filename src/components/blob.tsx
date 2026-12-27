/** Format blu poshtë kartave: pjesa pas xhamit turbullohet. Prindi duhet të jetë `relative isolate`. */
export const Blob = ({ className }: { className: string }) => (
  <span aria-hidden className={`pointer-events-none absolute -z-10 aspect-square rounded-full ${className}`} />
);

/** Valë blu në gjithë gjerësinë. */
export const Wave = ({ className }: { className: string }) => (
  <svg aria-hidden viewBox="0 0 1440 320" preserveAspectRatio="none" className={`pointer-events-none absolute -inset-x-4 -z-10 w-[calc(100%+2rem)] ${className}`}>
    <path fill="#38bdf8" d="M0 150C220 40 420 70 680 140S1180 210 1440 60V240C1200 330 960 250 700 220S240 330 0 270Z" />
    <path fill="#2563eb" d="M0 215C260 130 470 175 720 205S1190 230 1440 130V255C1190 320 960 285 700 255S230 320 0 285Z" />
  </svg>
);
