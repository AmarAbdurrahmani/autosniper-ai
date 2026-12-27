/** Valë dhe sfera drite blu, të fiksuara pas paneleve të xhamit në gjithë faqen. */
export function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-linear-to-br from-sky-200 via-blue-200 to-sky-300">
      <span className="light-sphere drift-a absolute -top-[18vmin] -left-[12vmin] size-[62vmin] rounded-full" />
      <span className="light-sphere drift-b absolute top-[12%] -right-[16vmin] size-[70vmin] rounded-full" />
      <span className="light-sphere drift-b absolute top-[46%] left-[30%] size-[36vmin] rounded-full" />
      <svg viewBox="0 0 1600 700" preserveAspectRatio="none" className="drift-wave absolute -inset-x-[6%] bottom-0 h-[62%] w-[112%]">
        <defs>
          <linearGradient id="wave-a" x1="0" x2="1"><stop stopColor="#38bdf8" /><stop offset=".5" stopColor="#0284c7" /><stop offset="1" stopColor="#38bdf8" /></linearGradient>
          <linearGradient id="wave-b" x1="0" x2="1"><stop stopColor="#2563eb" /><stop offset=".55" stopColor="#3b82f6" /><stop offset="1" stopColor="#2563eb" /></linearGradient>
        </defs>
        <path fill="url(#wave-a)" d="M0 260C260 90 470 150 760 270S1290 390 1600 170V420C1290 600 1010 520 740 440S260 330 0 470Z" />
        <path fill="url(#wave-b)" d="M0 470C240 320 480 390 760 470S1300 560 1600 400V700H0Z" />
      </svg>
    </div>
  );
}
