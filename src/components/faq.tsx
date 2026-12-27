"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { FAQ } from "@/lib/seo";
import { T } from "./language";

/** Një pyetje e hapur njëkohësisht. Përgjigjet mbeten në HTML, që kërkuesit t'i lexojnë. */
export function FaqAccordion() {
  const [open, setOpen] = useState<string | null>(FAQ[0]);
  return (
    <div className="mt-8 grid gap-3">
      {FAQ.map((n) => {
        const active = open === n;
        return (
          <div key={n} className="rounded-2xl border border-white/80 bg-white/60 backdrop-blur-xl transition-colors duration-300 hover:bg-white/75">
            <h3>
              <button type="button" id={`faq-q-${n}`} aria-expanded={active} aria-controls={`faq-a-${n}`} onClick={() => setOpen(active ? null : n)} className="flex min-h-16 w-full items-center justify-between gap-4 rounded-2xl px-5 py-3 text-left text-lg font-semibold tracking-tight">
                <T k={`faq.${n}.q`} />
                <span className={`grid size-9 shrink-0 place-items-center rounded-full transition duration-300 ${active ? "rotate-45 bg-blue-600 text-white" : "bg-white text-blue-700"}`}><Plus className="size-5" aria-hidden /></span>
              </button>
            </h3>
            <div id={`faq-a-${n}`} role="region" aria-labelledby={`faq-q-${n}`} className={`grid transition-[grid-template-rows,visibility] duration-300 ease-out ${active ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"}`}>
              <div className="overflow-hidden">
                <p className="px-5 pb-5 leading-relaxed text-pretty text-slate-700"><T k={`faq.${n}.a`} /></p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
