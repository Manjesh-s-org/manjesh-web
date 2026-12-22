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
  const visibleSteps = steps.filter(
    (s) => s.step_number?.trim() || s.title?.trim() || s.description?.trim()
  );
  const hasEyebrow = Boolean(section?.eyebrow?.trim());
  const hasBody = Boolean(section?.body?.trim());
  const hasLead = hasEyebrow || hasBody;

  if (!hasLead && visibleSteps.length === 0) return null;

  return (
    <section className="bg-[var(--surface-charcoal,#2e2e2e)] text-[var(--surface-light,#dbdbd7)] px-3 md:px-10 lg:px-[80px] py-[100px] lg:py-[200px]">
      {/* Top Lead */}
      {hasLead && (
        <div
          className={`grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 ${
            visibleSteps.length > 0
              ? "pb-16 lg:pb-24 border-b border-[var(--border-muted,#5c5c5c)]"
              : ""
          }`}
        >
          {hasEyebrow && (
            <div className="lg:col-span-4">
              <Eyebrow label={section!.eyebrow!} />
            </div>
          )}
          {hasBody && (
            <div className={hasEyebrow ? "lg:col-span-8" : "lg:col-span-12"}>
              <p className="font-body font-medium text-[clamp(1.6rem,4vw,3.5rem)] leading-[1.18em] tracking-[-0.03em]">
                {section!.body}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Steps: stair-stepped to the right, number small at top-right */}
      {visibleSteps.length > 0 && (
        <div className={hasLead ? "pt-6 lg:pt-10" : ""}>
          {visibleSteps.map((step, i) => (
            <div
              key={step.id}
              style={{ "--indent": `${i * 10.6}vw` } as React.CSSProperties}
              className="relative py-10 lg:py-[6vh] lg:pl-[var(--indent)]"
            >
              {step.step_number?.trim() && (
                <span className="absolute right-0 top-10 select-none font-display text-[18px] font-semibold leading-none tracking-[-0.02em] lg:top-[6vh] lg:text-[1.4vw]">
                  {step.step_number}
                </span>
              )}
              {step.title?.trim() && (
                <>
                  <h3 className="font-display font-semibold uppercase text-[clamp(3.2rem,9vw,8rem)] leading-[0.95em] tracking-[-0.05em]">
                    {step.title}
                  </h3>
                  <div className="mt-3 h-[3px] w-[52px] bg-[var(--accent-lime,#d4ff00)] lg:w-[4.4vw]" />
                </>
              )}
              {step.description?.trim() && (
                <p className="mt-5 max-w-[32ch] font-body text-[17px] leading-[1.35em] text-[#dbdbd7]/90 lg:max-w-[26vw] lg:text-[1.25vw]">
                  {step.description}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
