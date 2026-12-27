/** Shënjestër radari me rrufe. E njëjta formë është edhe te `src/app/icon.svg`. */
const Mark = () => (
  <svg viewBox="0 0 32 32" fill="none" className="size-full" aria-hidden>
    <circle cx="16" cy="16" r="8.6" stroke="#fff" strokeWidth="2" />
    <path d="M16 4.4v5M16 22.6v5M4.4 16h5M22.6 16h5" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M17.6 10.6 12.2 17h3.3l-1.1 4.6 5.4-6.5h-3.3z" fill="#fff" />
  </svg>
);

export const Logo = ({ className = "text-2xl" }: { className?: string }) => (
  <span className={`inline-flex items-center gap-2.5 font-bold tracking-tight whitespace-nowrap text-slate-900 ${className}`}>
    <span className="size-[1.7em] shrink-0 rounded-xl bg-linear-to-br from-blue-600 to-sky-400 p-[0.12em] shadow-md shadow-blue-500/25"><Mark /></span>
    <span>AutoSniper{" "}<span className="ml-0.5 inline-block rounded-md bg-blue-600 px-[0.45em] py-[0.22em] align-[0.16em] text-[0.55em] leading-none font-bold tracking-normal text-white">AI</span></span>
  </span>
);
