import Eyebrow from "@/components/ui/Eyebrow";
import { isMotionEnabled } from "@/lib/motion";
import { getOptimizedImageUrl } from "@/lib/media";
import type { ClientLogo, PageSection, SiteSettings } from "@/types/cms";

export default function ClientMarqueeSection({
  marqueeSection,
  introSection,
  logos,
  settings,
}: {
  marqueeSection?: PageSection;
  introSection?: PageSection;
  logos: ClientLogo[];
  settings: SiteSettings;
}) {
  const marqueeItems = [...logos, ...logos];

  return (
    <section className="bg-[var(--surface-light,#dbdbd7)] text-[var(--canvas-dark,#0f0f0f)]">
      {/* Client Logo Marquee */}
      {marqueeSection && logos.length > 0 && (
        <div className="border-b border-[var(--border-muted,#5c5c5c)] py-6 lg:py-8 overflow-hidden">
          <div className="px-6 lg:px-[48px] mb-5">
            <p className="font-display text-[16px] uppercase tracking-normal text-[#0f0f0f]/80">
              {marqueeSection.heading}
            </p>
          </div>
          <div
            className="overflow-hidden"
            style={
              {
                "--marquee-duration": `${settings.marquee_speed_seconds}s`,
              } as React.CSSProperties
            }
          >
            <div
              className={
                isMotionEnabled(settings)
                  ? "animate-marquee items-center gap-16 lg:gap-24 pr-16 lg:pr-24"
                  : "flex flex-wrap items-center gap-12 px-6 lg:px-[48px]"
              }
            >
              {marqueeItems.map((logo, idx) => (
                <div
                  key={`${logo.id}-${idx}`}
                  className="shrink-0 h-8 lg:h-10 flex items-center opacity-85 hover:opacity-100 transition-opacity"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getOptimizedImageUrl(logo.logo_url, {
                      width: 320,
                      fallbackKey: `client:${logo.name}`,
                    })}
                    alt={logo.alt_text || logo.name}
                    className="h-full w-auto object-contain"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Editorial Intro Statement */}
      {introSection && (
        <div className="px-6 lg:px-[48px] py-16 lg:py-28">
          <div>
            <div className="relative">
              {introSection.eyebrow && (
                <div className="mb-4 lg:mb-0 lg:absolute lg:top-5 lg:left-0">
                  <Eyebrow label={introSection.eyebrow} />
                </div>
              )}
              <p className="font-body font-medium text-[clamp(1.85rem,5.55vw,5rem)] leading-[1.16em] tracking-[-0.04em] text-left lg:indent-[14%]">
                {introSection.body}
              </p>
            </div>
          </div>

          {/* Author Bar */}
          <div className="mt-14 lg:mt-20 pt-8 border-t border-[var(--border-muted,#5c5c5c)] flex items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              {(() => {
                const introImg = getOptimizedImageUrl(introSection.media_url, {
                  width: 240,
                  fallbackKey: "section:intro",
                });
                return introImg ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={introImg}
                    alt={introSection.heading || "Author"}
                    className="w-14 h-14 rounded-full object-cover grayscale shrink-0"
                  />
                ) : null;
              })()}
              <div>
                <p className="font-display text-[22px] lg:text-[26px] font-semibold uppercase leading-[1.1em] tracking-[-0.04em]">
                  {introSection.heading}
                </p>
                <p className="font-display text-[14px] lg:text-[16px] uppercase tracking-normal text-[#0f0f0f]/70 mt-0.5">
                  {introSection.subheading}
                </p>
              </div>
            </div>

            {/* Closing Quote Mark SVG */}
            <svg
              viewBox="0 0 63 56"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-11 h-10 lg:w-[63px] lg:h-[56px] text-[var(--accent-lime,#d9ff1c)] shrink-0"
              aria-hidden="true"
            >
              <path
                d="M0 0H26V28C26 43 17 52 2 56L0 47C9 44 13 38 14 28H0V0ZM37 0H63V28C63 43 54 52 39 56L37 47C46 44 50 38 51 28H37V0Z"
                fill="currentColor"
              />
            </svg>
          </div>
        </div>
      )}
    </section>
  );
}
