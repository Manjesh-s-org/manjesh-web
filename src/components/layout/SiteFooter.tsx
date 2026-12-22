import Link from "next/link";
import RollingText from "@/components/animations/RollingText";
import BrandMark from "@/components/layout/BrandMark";
import { isMotionEnabled } from "@/lib/motion";
import type { NavigationItem, SiteSettings, SocialLink } from "@/types/cms";

export default function SiteFooter({
  settings,
  footerNav,
  socialLinks,
}: {
  settings: SiteSettings;
  footerNav: NavigationItem[];
  socialLinks: SocialLink[];
}) {
  const motionOn = isMotionEnabled(settings);

  const validFooterNav = footerNav.filter(
    (item) => item.label?.trim() && item.href?.trim()
  );
  const validSocialLinks = socialLinks.filter(
    (s) => s.label?.trim() && s.url?.trim()
  );
  const hasBrand = Boolean(
    settings.logo_url?.trim() ||
      settings.mobile_logo_url?.trim() ||
      settings.brand_mark?.trim()
  );
  const hasRole1 = Boolean(settings.role_line_1?.trim());
  const hasRole2 = Boolean(settings.role_line_2?.trim());
  const hasRole = hasRole1 || hasRole2;
  const hasEmail = Boolean(settings.contact_email?.trim());
  const hasPhone = Boolean(settings.contact_phone?.trim());
  const hasContact = hasEmail || hasPhone;
  const hasWordmark = Boolean(settings.footer_wordmark?.trim());

  const hasTopGrid =
    hasBrand ||
    hasRole ||
    validFooterNav.length > 0 ||
    validSocialLinks.length > 0 ||
    hasContact;

  if (!hasTopGrid && !hasWordmark) return null;

  return (
    <footer className="bg-[var(--surface-light,#dbdbd7)] text-[var(--canvas-dark,#0f0f0f)] px-6 pt-8 pb-6 lg:px-[80px] lg:pt-[32px] lg:pb-[20px] flex flex-col justify-between gap-16 lg:gap-[160px]">
      {/* Top Grid */}
      {hasTopGrid && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8 items-start">
          {/* Brand Mark */}
          {hasBrand && (
            <div>
              <Link
                href="/"
                aria-label={settings.site_name || "Home"}
                className="inline-block"
              >
                <BrandMark settings={settings} />
              </Link>
            </div>
          )}

          {/* Role */}
          {hasRole && (
            <div>
              {hasRole1 && (
                <p className="font-display text-[22px] lg:text-[24px] font-semibold leading-[1.1em] tracking-[-0.04em] uppercase">
                  {settings.role_line_1}
                </p>
              )}
              {hasRole2 && (
                <p className="font-display text-[22px] lg:text-[24px] font-semibold leading-[1.1em] tracking-[-0.04em] uppercase">
                  {settings.role_line_2}
                </p>
              )}
            </div>
          )}

          {/* Nav Links */}
          {validFooterNav.length > 0 && (
            <div className="flex flex-col items-start gap-1">
              {validFooterNav.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  className="font-display text-[22px] lg:text-[24px] font-semibold leading-[1.1em] tracking-[-0.04em] uppercase"
                >
                  <RollingText text={item.label} enabled={motionOn} />
                </Link>
              ))}
            </div>
          )}

          {/* Social Links */}
          {validSocialLinks.length > 0 && (
            <div className="flex flex-col items-start gap-1">
              {validSocialLinks.map((s) => (
                <a
                  key={s.id}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-display text-[22px] lg:text-[24px] font-semibold leading-[1.1em] tracking-[-0.04em] uppercase"
                >
                  <RollingText text={s.label} enabled={motionOn} />
                </a>
              ))}
            </div>
          )}

          {/* Direct Contact */}
          {hasContact && (
            <div className="flex flex-col items-start gap-1">
              {hasEmail && (
                <a
                  href={`mailto:${settings.contact_email}`}
                  className="font-display text-[22px] lg:text-[24px] font-semibold leading-[1.1em] tracking-[-0.04em] uppercase break-all"
                >
                  <RollingText text={settings.contact_email} enabled={motionOn} />
                </a>
              )}
              {hasPhone && (
                <a
                  href={`tel:${settings.contact_phone}`}
                  className="font-display text-[22px] lg:text-[24px] font-semibold leading-[1.1em] tracking-[-0.04em] uppercase"
                >
                  <RollingText text={settings.contact_phone} enabled={motionOn} />
                </a>
              )}
            </div>
          )}
        </div>
      )}

      {/* Giant Footer Wordmark */}
      {hasWordmark && (
        <div className="w-full overflow-hidden">
          <p className="font-display font-semibold uppercase tracking-[-0.06em] leading-[0.88em] text-[clamp(3.2rem,14.5vw,14.5rem)] whitespace-nowrap select-none text-center">
            {settings.footer_wordmark}
          </p>
        </div>
      )}
    </footer>
  );
}
