"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { FaqItem } from "@/types/cms";

/**
 * FAQ accordion. As in the recording, items toggle independently (several can
 * be open at once), the first is open initially, the "+" collapses into a "–"
 * and answers expand in height with a fade.
 */
export default function FaqAccordion({ faqs }: { faqs: FaqItem[] }) {
  const prefersReduced = useReducedMotion();
  const visibleFaqs = faqs.filter(
    (f) => f.question?.trim() || f.answer?.trim()
  );
  const [open, setOpen] = useState<Set<number>>(
    () => new Set(visibleFaqs[0] ? [visibleFaqs[0].id] : [])
  );

  if (visibleFaqs.length === 0) return null;

  function toggle(id: number) {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="divide-y divide-[#0f0f0f]/30 border-t border-b border-[#0f0f0f]/30">
      {visibleFaqs.map((faq) => {
        const isOpen = open.has(faq.id);
        const panelId = `faq-panel-${faq.id}`;
        const hasAnswer = Boolean(faq.answer?.trim());
        return (
          <div key={faq.id} className="py-5">
            <button
              type="button"
              onClick={() => hasAnswer && toggle(faq.id)}
              aria-expanded={hasAnswer ? isOpen : undefined}
              aria-controls={hasAnswer ? panelId : undefined}
              className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-4 text-left"
            >
              <span className="font-display text-[22px] font-semibold uppercase leading-[1.1em] tracking-[-0.03em] lg:text-[28px]">
                {faq.question}
              </span>
              {hasAnswer && (
                <span
                  aria-hidden="true"
                  className="relative block h-5 w-5 shrink-0"
                >
                  <span className="absolute left-0 top-1/2 h-[2px] w-full -translate-y-1/2 bg-[#0f0f0f]" />
                  <span
                    className={`absolute left-1/2 top-0 h-full w-[2px] -translate-x-1/2 bg-[#0f0f0f] transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isOpen ? "rotate-90 opacity-0" : "rotate-0 opacity-100"
                    }`}
                  />
                </span>
              )}
            </button>

            {hasAnswer && (
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={panelId}
                    role="region"
                    initial={prefersReduced ? false : { height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={prefersReduced ? undefined : { height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="max-w-3xl pb-1 pt-3 font-body text-[18px] leading-[1.4em] tracking-[-0.01em] text-[#0f0f0f] lg:text-[20px]">
                      {faq.answer}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </div>
        );
      })}
    </div>
  );
}
