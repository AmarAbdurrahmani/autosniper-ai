"use client";

import { useEffect, useRef, useState } from "react";
import { useT } from "./language";
import { SavingChip } from "./live-deals";
import type { HeroCar } from "@/lib/stats";

const CHIP = "absolute rounded-2xl border border-white/20 bg-slate-950/70 px-3.5 py-2 text-sm font-semibold text-white shadow-lg shadow-black/30 md:text-base";

/** Vetura 3D mbi platformën e xhamit. three.js shkarkohet pas faqes, që teksti të dalë menjëherë. */
export function CarStage({ showcase }: { showcase: HeroCar[] }) {
  const { t } = useT();
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let unmount: (() => void) | undefined;
    let cancelled = false;
    const animate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    import("@/lib/car-scene")
      .then(({ mountCarScene }) => {
        if (cancelled || !ref.current) return;
        unmount = mountCarScene(ref.current, animate);
        setReady(true);
      })
      // Pa WebGL faqja mbetet e plotë, vetëm pa veturën 3D.
      .catch((error) => console.warn("[3D]", error));
    return () => {
      cancelled = true;
      unmount?.();
    };
  }, []);

  return (
    <div className="relative h-[17rem] w-full sm:h-[22rem] xl:h-[25rem]">
      <div
        ref={ref}
        role="img"
        aria-label={t("hero.car")}
        className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}
      />
      <p className={`${CHIP} top-1 left-0`}>⚡ {t("hero.chip")}</p>
      <SavingChip showcase={showcase} className={`${CHIP} right-0 bottom-1`} />
    </div>
  );
}
