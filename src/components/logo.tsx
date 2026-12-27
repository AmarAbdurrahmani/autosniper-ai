/** Shënjestër radari me veturë përballë. E njëjta formë është edhe te `src/app/icon.svg`. */
const Mark = () => (
  <svg viewBox="0 0 32 32" fill="none" className="size-full" aria-hidden>
    <circle cx="16" cy="16" r="9.8" stroke="#fff" strokeWidth="1.8" />
    <path d="M16 3.2v5M16 23.8v5M3.2 16h5M23.8 16h5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
    <path fill="#fff" fillRule="evenodd" d="M12.1 12.2c.3-.9.9-1.4 1.8-1.4h4.2c.9 0 1.5.5 1.8 1.4l.9 2.7c.8.3 1.2.9 1.2 1.8v3.3c0 .6-.3.9-.9.9h-.8c-.6 0-.9-.3-.9-.9v-.5h-6.8v.5c0 .6-.3.9-.9.9h-.8c-.6 0-.9-.3-.9-.9v-3.3c0-.9.4-1.5 1.2-1.8zm1 2.5h5.8l-.6-1.8c-.1-.4-.3-.5-.7-.5h-3.2c-.4 0-.6.1-.7.5zM12.6 18a.9.9 0 1 0 0-1.8.9.9 0 0 0 0 1.8zm6.8 0a.9.9 0 1 0 0-1.8.9.9 0 0 0 0 1.8z" />
  </svg>
);

export const Logo = ({ className = "text-2xl" }: { className?: string }) => (
  <span className={`inline-flex items-center gap-2.5 font-bold tracking-[-0.03em] whitespace-nowrap text-slate-900 ${className}`}>
    <span className="size-[1.85em] shrink-0 rounded-xl bg-linear-to-br from-blue-700 via-blue-600 to-sky-400 shadow-md shadow-blue-600/30"><Mark /></span>
    <span>AutoSniper{" "}<span className="ml-0.5 inline-block rounded-md bg-blue-600 px-[0.45em] py-[0.22em] align-[0.16em] text-[0.55em] leading-none font-bold tracking-normal text-white">AI</span></span>
  </span>
);
