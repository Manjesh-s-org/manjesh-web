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
  return (
    <footer className="bg-[var(--surface-light,#dbdbd7)] text-[var(--canvas-dark,#0f0f0f)] px-6 pt-8 pb-6 lg:px-[80px] lg:pt-[32px] lg:pb-[20px] flex flex-col justify-between gap-16 lg:gap-[160px]">
      {/* Top Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8 items-start">
        {/* Brand Mark */}
        <div>
          <Link href="/" aria-label={settings.site_name} className="inline-block">
            <BrandMark settings={settings} />
          </Link>
        </div>

        {/* Role */}
        <div>
          <p className="font-display text-[22px] lg:text-[24px] font-semibold leading-[1.1em] tracking-[-0.04em] uppercase">
            {settings.role_line_1}
          </p>
          <p className="font-display text-[22px] lg:text-[24px] font-semibold leading-[1.1em] tracking-[-0.04em] uppercase">
            {settings.role_line_2}
          </p>
        </div>

        {/* Nav Links */}
        <div className="flex flex-col items-start gap-1">
          {footerNav.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="font-display text-[22px] lg:text-[24px] font-semibold leading-[1.1em] tracking-[-0.04em] uppercase"
            >
              <RollingText
                text={item.label}
                enabled={motionOn}
              />
            </Link>
          ))}
        </div>

        {/* Social Links */}
        <div className="flex flex-col items-start gap-1">
          {socialLinks.map((s) => (
            <a
              key={s.id}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-display text-[22px] lg:text-[24px] font-semibold leading-[1.1em] tracking-[-0.04em] uppercase"
            >
              <RollingText
                text={s.label}
                enabled={motionOn}
              />
            </a>
          ))}
        </div>

        {/* Direct Contact */}
        <div className="flex flex-col items-start gap-1">
          <a
            href={`mailto:${settings.contact_email}`}
            className="font-display text-[22px] lg:text-[24px] font-semibold leading-[1.1em] tracking-[-0.04em] uppercase break-all"
          >
            <RollingText text={settings.contact_email} enabled={motionOn} />
          </a>
          <a
            href={`tel:${settings.contact_phone}`}
            className="font-display text-[22px] lg:text-[24px] font-semibold leading-[1.1em] tracking-[-0.04em] uppercase"
          >
            <RollingText text={settings.contact_phone} enabled={motionOn} />
          </a>
        </div>
      </div>

      {/* Giant Footer Wordmark */}
      <div className="w-full overflow-hidden">
        <p className="font-display font-semibold uppercase tracking-[-0.06em] leading-[0.88em] text-[clamp(3.2rem,14.5vw,14.5rem)] whitespace-nowrap select-none text-center">
          {settings.footer_wordmark}
        </p>
      </div>
    </footer>
  );
}
