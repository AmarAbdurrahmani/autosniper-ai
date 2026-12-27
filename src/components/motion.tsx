"use client";

import { LazyMotion, MotionConfig, domAnimation, m, useMotionValue, useSpring } from "framer-motion";
import type { PointerEvent, ReactNode } from "react";

export function MotionRoot({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}

const EASE = [0.22, 1, 0.36, 1] as const;

/** Hyrja kur hapet faqja. `glass`: pa `filter`, sepse ai prish turbullimin e xhamit brenda. */
export function Enter({ children, delay = 0, className, glass }: { children: ReactNode; delay?: number; className?: string; glass?: boolean }) {
  return (
    <m.div
      className={className}
      initial={{ opacity: 0, y: 28, ...(!glass && { filter: "blur(12px)" }) }}
      animate={{ opacity: 1, y: 0, ...(!glass && { filter: "blur(0px)" }) }}
      transition={{ duration: 0.8, delay, ease: EASE }}
    >
      {children}
    </m.div>
  );
}

/** Shfaqja kur elementi hyn në ekran gjatë lëvizjes poshtë. */
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <m.div
      className={className}
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, delay, ease: EASE }}
    >
      {children}
    </m.div>
  );
}

/** Karta anohet lehtë në 3D sipas mausit; në prekje nuk bën asgjë. */
export function Tilt({ children, className }: { children: ReactNode; className?: string }) {
  const rotateX = useSpring(useMotionValue(0), { stiffness: 160, damping: 18 });
  const rotateY = useSpring(useMotionValue(0), { stiffness: 160, damping: 18 });
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = e.currentTarget.getBoundingClientRect();
    rotateY.set(((e.clientX - box.left) / box.width - 0.5) * 12);
    rotateX.set(((e.clientY - box.top) / box.height - 0.5) * -12);
  };
  const reset = () => {
    rotateX.set(0);
    rotateY.set(0);
  };
  return (
    <div className={className} onPointerMove={move} onPointerLeave={reset}>
      <m.div style={{ rotateX, rotateY, transformPerspective: 1000 }}>{children}</m.div>
    </div>
  );
}
