"use client";

import { LazyMotion, MotionConfig, domAnimation, m, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { useEffect } from "react";
import { TelegramPlane } from "./telegram-icon";

interface Orb {
  /** Pozicioni në % të ekranit. */
  x: number;
  y: number;
  /** Madhësia në rem. */
  size: number;
  /** 0 = larg (e turbullt, lëviz pak), 1 = afër (e qartë, lëviz shumë). */
  depth: number;
  /** Rruga e lëvizjes në px. */
  path: [number, number, number];
  seconds: number;
}

const ORBS: Orb[] = [
  { x: 1, y: 12, size: 7, depth: 1, path: [0, 26, -14], seconds: 11 },
  { x: 24, y: 3, size: 4.5, depth: 0.2, path: [0, -30, 22], seconds: 12 },
  { x: 47, y: 38, size: 10, depth: 0.4, path: [0, 40, -34], seconds: 12 },
  { x: 72, y: 1, size: 5.5, depth: 0.7, path: [0, 28, -24], seconds: 9 },
  { x: 91, y: 28, size: 8, depth: 0.9, path: [0, -26, 16], seconds: 10 },
  { x: 86, y: 80, size: 6.5, depth: 0.3, path: [0, -34, 18], seconds: 11 },
  { x: 3, y: 74, size: 8.5, depth: 0.8, path: [0, 22, -18], seconds: 12 },
];

function FloatingOrb({ orb, index, mouseX, mouseY }: { orb: Orb; index: number; mouseX: MotionValue<number>; mouseY: MotionValue<number> }) {
  // Shenja minus: sferat lëvizin në drejtim të kundërt me mausin.
  const x = useTransform(mouseX, (v) => v * -(16 + orb.depth * 44));
  const y = useTransform(mouseY, (v) => v * -(16 + orb.depth * 44));
  return (
    <m.div className={`absolute ${index === 2 || index === 5 ? "max-md:hidden" : ""}`} style={{ left: `${orb.x}%`, top: `${orb.y}%`, x, y }}>
      <m.div
        animate={{ x: [...orb.path, 0], rotate: [0, 7, -6, 0] }}
        transition={{ duration: orb.seconds * 1.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <div
          className={`orb ${index % 2 ? "orb-reverse" : "orb-slow"} ${orb.depth < 0.5 ? "blur-[2px]" : ""}`}
          style={{ width: `clamp(${orb.size * 0.6}rem, ${orb.size * 1.1}vw, ${orb.size}rem)`, animationDuration: `${orb.seconds}s` }}
        >
          <TelegramPlane className="w-[42%] text-[#0088cc]" />
        </div>
      </m.div>
    </m.div>
  );
}

/** Sferat 3D të Telegram-it pas xhamit, me lëvizje të vazhdueshme dhe parallax. */
export function Backdrop() {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const mouseX = useSpring(rawX, { stiffness: 50, damping: 18 });
  const mouseY = useSpring(rawY, { stiffness: 50, damping: 18 });

  // Poshtë Hero-s sferat zbehen, që titujt mbi to të lexohen qartë.
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [200, 800], [0.4, 0.2]);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    const move = (e: PointerEvent) => {
      rawX.set(e.clientX / window.innerWidth - 0.5);
      rawY.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [rawX, rawY]);

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-linear-to-b from-white to-[#eff6ff]">
          <div className="absolute -top-40 -right-20 size-[42rem] rounded-full bg-[#38bdf8] opacity-25 blur-3xl" />
          <div className="absolute top-1/3 left-1/4 size-[26rem] rounded-full bg-[#60a5fa] opacity-15 blur-3xl" />
          <div className="absolute -bottom-52 -left-32 size-[40rem] rounded-full bg-[#60a5fa] opacity-25 blur-3xl" />
          <m.div className="absolute inset-0" style={{ opacity }}>
            {ORBS.map((orb, i) => (
              <FloatingOrb key={i} orb={orb} index={i} mouseX={mouseX} mouseY={mouseY} />
            ))}
          </m.div>
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}
