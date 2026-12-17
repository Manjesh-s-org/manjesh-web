import Eyebrow from "@/components/ui/Eyebrow";
import ResponsiveImage from "@/components/ui/ResponsiveImage";
import { isMotionEnabled } from "@/lib/motion";
import type { ClientLogo, PageSection, SiteSettings } from "@/types/cms";

export const DEFAULT_MARQUEE_TEXTS = [
  "Creative Thinker",
  "Strategic Problem Solver",
  "Creative Director",
  "Brand Strategist",
  "Social Media Management",
  "Digital Marketing Strategist",
  "Content Creator",
  "Visual Storyteller",
  "Brand Development",
  "Campaign Strategy",
];

function parseMarqueeTexts(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof raw === "string") {
    return raw
      .split(/[|\n]+/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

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
  const meta = marqueeSection?.meta_json ?? null;
  const rawMode = meta?.display_mode;
  const displayMode: "text" | "logos" =
    rawMode === "text" || rawMode === "logos"
      ? rawMode
      : logos.length > 0
        ? "logos"
        : "text";

  const parsedTexts = parseMarqueeTexts(meta?.marquee_texts);
  const textItems =
    parsedTexts.length > 0 ? parsedTexts : DEFAULT_MARQUEE_TEXTS;

  const showHeading =
    typeof meta?.show_heading === "boolean"
      ? meta.show_heading
      : displayMode === "logos";

  const motionOn = isMotionEnabled(settings);
  const hasMarqueeContent =
    Boolean(marqueeSection) &&
    (displayMode === "text" ? textItems.length > 0 : logos.length > 0);

  const marqueeLogoItems = [...logos, ...logos];
  const marqueeTextItems = [...textItems, ...textItems];

  return (
    <section className="bg-[var(--surface-light,#dbdbd7)] text-[var(--canvas-dark,#0f0f0f)]">
      {/* Marquee Strip (supports both Text/Titles mode and Client Logos mode) */}
      {hasMarqueeContent && (
        <div
          className={`border-b border-[var(--border-muted,#5c5c5c)] overflow-hidden ${
            displayMode === "text" && !showHeading
              ? "py-5 lg:py-7"
              : "py-6 lg:py-8"
          }`}
        >
          {showHeading && marqueeSection?.heading && (
            <div className="px-6 lg:px-[48px] mb-5">
              <p className="font-display text-[16px] uppercase tracking-normal text-[#0f0f0f]/80">
                {marqueeSection.heading}
              </p>
            </div>
          )}

          <div
            className="overflow-hidden"
            style={
              {
                "--marquee-duration": `${settings.marquee_speed_seconds}s`,
              } as React.CSSProperties
            }
          >
            {displayMode === "text" ? (
              <div
                className={
                  motionOn
                    ? "animate-marquee items-center"
                    : "flex flex-wrap items-center gap-y-3 px-6 lg:px-[48px]"
                }
              >
                {(motionOn ? marqueeTextItems : textItems).map((label, idx, arr) => (
                  <div
                    key={`${label}-${idx}`}
                    className="inline-flex items-center shrink-0"
                  >
                    <span className="font-supporting text-[19px] sm:text-[21px] lg:text-[24px] font-medium tracking-[-0.015em] leading-[1.2] text-[#0f0f0f] whitespace-nowrap">
                      {label}
                    </span>
                    {(motionOn || idx < arr.length - 1) && (
                      <span
                        aria-hidden="true"
                        className="mx-5 lg:mx-7 inline-block w-[2px] h-[22px] lg:h-[26px] bg-[var(--accent-lime,#d4ff00)] shrink-0"
                      />
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div
                className={
                  motionOn
                    ? "animate-marquee items-center gap-16 lg:gap-24 pr-16 lg:pr-24"
                    : "flex flex-wrap items-center gap-12 px-6 lg:px-[48px]"
                }
              >
                {(motionOn ? marqueeLogoItems : logos).map((logo, idx) => {
                  const hasLogoUrl = Boolean(
                    logo.logo_url?.trim() || logo.mobile_logo_url?.trim()
                  );
                  return (
                    <div
                      key={`${logo.id}-${idx}`}
                      className="shrink-0 h-8 lg:h-10 flex items-center opacity-85 hover:opacity-100 transition-opacity"
                    >
                      {hasLogoUrl ? (
                        <ResponsiveImage
                          desktopUrl={logo.logo_url}
                          mobileUrl={logo.mobile_logo_url}
                          desktopWidth={320}
                          mobileWidth={240}
                          desktopSizes="160px"
                          mobileSizes="120px"
                          fallbackKey={`client:${logo.name}`}
                          alt={logo.alt_text || logo.name}
                          pictureClassName="block h-full"
                          className="h-full w-auto object-contain"
                        />
                      ) : (
                        <span className="font-supporting text-[19px] lg:text-[22px] font-medium tracking-[-0.015em] text-[#0f0f0f] whitespace-nowrap">
                          {logo.name}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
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
              <ResponsiveImage
                desktopUrl={introSection.media_url}
                mobileUrl={introSection.mobile_media_url}
                desktopWidth={240}
                mobileWidth={160}
                desktopSizes="56px"
                mobileSizes="56px"
                fallbackKey="section:intro"
                alt={introSection.heading || "Author"}
                pictureClassName="block w-14 h-14 shrink-0"
                className="w-14 h-14 rounded-full object-cover grayscale"
              />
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
