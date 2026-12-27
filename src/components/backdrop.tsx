import type { CSSProperties } from "react";
import { TelegramPlane } from "./telegram-icon";

// Pozicioni (%), madhësia (rem), turbullimi (px) dhe pjerrësia e aeroplanit.
const ORBS = [
  { x: -4, y: 24, size: 13, blur: 1, tilt: -12 },
  { x: 22, y: -5, size: 14, blur: 3, tilt: 14 },
  { x: 38, y: 30, size: 19, blur: 4, tilt: -8 },
  { x: 60, y: -3, size: 7, blur: 0, tilt: 20 },
  { x: 72, y: 10, size: 10, blur: 2, tilt: -18 },
  { x: 91, y: 36, size: 9, blur: 0, tilt: 10 },
  { x: 14, y: 58, size: 8, blur: 3, tilt: 24 },
  { x: 55, y: 64, size: 10, blur: 3, tilt: -20 },
  { x: 80, y: 70, size: 16, blur: 2, tilt: 8 },
  { x: 3, y: 84, size: 10, blur: 0, tilt: 16 },
  { x: 34, y: 86, size: 6, blur: 2, tilt: -10 },
];

/** Sferat blu që notojnë pas xhamit. */
export function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-linear-to-br from-[#040914] via-[#06264a] to-[#040914]">
      <div className="absolute -top-60 right-0 size-[48rem] rounded-full bg-[#38bdf8]/30 blur-[140px]" />
      <div className="absolute -bottom-60 -left-20 size-[40rem] rounded-full bg-telegram/30 blur-[140px]" />
      {ORBS.map((o, i) => (
        <div
          key={i}
          className={`orb absolute grid place-items-center rounded-full ${i % 3 === 2 ? "max-md:hidden" : ""}`}
          style={{
            left: `${o.x}%`,
            top: `${o.y}%`,
            width: `clamp(${o.size * 0.55}rem, ${o.size * 1.25}vw, ${o.size}rem)`,
            aspectRatio: 1,
            filter: o.blur ? `blur(${o.blur}px)` : undefined,
            "--dx": `${i % 2 ? 22 : -18}px`,
            "--dy": `${i % 3 ? -30 : 26}px`,
            "--duration": `${11 + (i % 5) * 2}s`,
          } as CSSProperties}
        >
          <span className="grid w-3/5" style={{ rotate: `${o.tilt}deg` }}>
            <TelegramPlane className="w-full text-white/90" />
          </span>
        </div>
      ))}
    </div>
  );
}
