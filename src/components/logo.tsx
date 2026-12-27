/** Veturë sportive me valë radari. E njëjta formë është edhe te `src/app/icon.svg`. */
const Mark = () => (
  <svg viewBox="0 0 32 32" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="relative size-full" aria-hidden>
    <path d="M3 24.8c-.3-1.6-.2-2.8.4-4 4.6-.2 6.4-3.6 11.2-3.6 3.4 0 5.2 1.7 7.6 3.5 3.8.5 6.2 1.5 6.8 4.1M12.2 25.4h7.8" />
    <path d="M20 7.2a3.6 3.6 0 0 1 3.6 3.6M20 3.4a7.4 7.4 0 0 1 7.4 7.4" />
    <g fill="#fff" stroke="none">
      <circle cx="8.7" cy="25.4" r="2.3" />
      <circle cx="23.5" cy="25.4" r="2.3" />
      <circle cx="19.8" cy="11" r="1.6" className="animate-pulse" />
    </g>
  </svg>
);

export const Logo = ({ className = "text-2xl" }: { className?: string }) => (
  <span className={`inline-flex items-center gap-2.5 font-bold tracking-tight whitespace-nowrap text-slate-900 max-[359px]:gap-2 ${className}`}>
    <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-blue-600 via-sky-500 to-cyan-400 shadow-lg ring-1 shadow-blue-500/30 ring-white/40 max-[359px]:size-8">
      <span aria-hidden className="absolute inset-x-0 top-0 h-1/2 bg-linear-to-b from-white/25 to-transparent" />
      <Mark />
    </span>
    <span className="inline-flex items-center gap-1.5">AutoRadar{" "}<span className="rounded-md bg-blue-600 px-2 py-0.5 text-[11px] font-bold tracking-normal text-white">AI</span></span>
  </span>
);
