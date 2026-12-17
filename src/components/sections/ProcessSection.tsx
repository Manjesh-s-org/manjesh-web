import Eyebrow from "@/components/ui/Eyebrow";
import type { PageSection, ProcessStep, SiteSettings } from "@/types/cms";

export default function ProcessSection({
  section,
  steps,
}: {
  section?: PageSection;
  steps: ProcessStep[];
  settings?: SiteSettings;
}) {
  return (
    <section className="bg-[var(--surface-charcoal,#2e2e2e)] text-[var(--surface-light,#dbdbd7)] px-3 md:px-10 lg:px-[80px] py-[100px] lg:py-[200px]">
      {/* Top Lead */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pb-16 lg:pb-24 border-b border-[var(--border-muted,#5c5c5c)]">
        <div className="lg:col-span-4">
          {section?.eyebrow && <Eyebrow label={section.eyebrow} />}
        </div>
        <div className="lg:col-span-8">
            <p className="font-body font-medium text-[clamp(1.6rem,4vw,3.5rem)] leading-[1.18em] tracking-[-0.03em]">
              {section?.body ||
                "The process is built to move from clarity to execution without unnecessary back and forth. Each stage keeps the work focused, intentional, and aligned with real outcomes."}
            </p>
        </div>
      </div>

      {/* Steps: stair-stepped to the right, number small at top-right */}
      <div className="pt-6 lg:pt-10">
        {steps.map((step, i) => (
          <div
            key={step.id}
            style={{ "--indent": `${i * 10.6}vw` } as React.CSSProperties}
            className="relative py-10 lg:py-[6vh] lg:pl-[var(--indent)]"
          >
            <span className="absolute right-0 top-10 select-none font-display text-[18px] font-semibold leading-none tracking-[-0.02em] lg:top-[6vh] lg:text-[1.4vw]">
              {step.step_number}
            </span>
            <h3 className="font-display font-semibold uppercase text-[clamp(3.2rem,9vw,8rem)] leading-[0.95em] tracking-[-0.05em]">
              {step.title}
            </h3>
            <div className="mt-3 h-[3px] w-[52px] bg-[var(--accent-lime,#d4ff00)] lg:w-[4.4vw]" />
            <p className="mt-5 max-w-[32ch] font-body text-[17px] leading-[1.35em] text-[#dbdbd7]/90 lg:max-w-[26vw] lg:text-[1.25vw]">
              {step.description}
            </p>
          </div>
        ))}
      </div>    </section>
  );
}
