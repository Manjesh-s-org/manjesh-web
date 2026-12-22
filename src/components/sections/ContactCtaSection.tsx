"use client";

import { useState } from "react";
import RollingText from "@/components/animations/RollingText";
import { isMotionEnabled } from "@/lib/motion";
import type { PageSection, SiteSettings } from "@/types/cms";

export default function ContactCtaSection({
  section,
  settings,
  fullBleedLime = false,
}: {
  section?: PageSection;
  settings?: SiteSettings;
  fullBleedLime?: boolean;
}) {
  const motionOn = settings ? isMotionEnabled(settings) : true;
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, company, email, phone, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({
          type: "error",
          text: data.error || "Please check your details and try again.",
        });
      } else {
        setStatus({
          type: "success",
          text: data.message || "Thank you! Your inquiry has been received.",
        });
        setName("");
        setCompany("");
        setEmail("");
        setPhone("");
        setMessage("");
      }
    } catch {
      setStatus({
        type: "error",
        text: "Network error. Please try again shortly.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      className={
        fullBleedLime
          ? "bg-[var(--accent-lime,#d4ff00)] text-[var(--canvas-dark,#0f0f0f)]"
          : "bg-[var(--canvas-dark,#0f0f0f)] px-3 pb-3 md:px-8 md:pb-8 lg:px-[80px] lg:pb-[80px]"
      }
    >
      <div
        className={
          fullBleedLime
            ? "bg-[var(--accent-lime,#d4ff00)] text-[var(--canvas-dark,#0f0f0f)] px-6 pt-16 pb-20 md:px-10 lg:px-[4.5vw] lg:pt-[clamp(110px,22vh,210px)] lg:pb-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-start"
            : "bg-[var(--accent-lime,#d4ff00)] text-[var(--canvas-dark,#0f0f0f)] px-5 py-20 md:px-10 lg:p-[80px] grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start"
        }
      >
        {(() => {
          const hasEmail = Boolean(settings?.contact_email?.trim());
          const hasPhone = Boolean(settings?.contact_phone?.trim());
          const hasDirectContact = fullBleedLime && Boolean(settings) && (hasEmail || hasPhone);
          const hasHeading = Boolean(section?.heading?.trim());
          const hasBody = Boolean(section?.body?.trim());

          return (
            <>
              {fullBleedLime ? (
                hasDirectContact && (
                  <div className="lg:col-span-4 order-2 lg:order-1 flex flex-col items-start gap-0 font-display text-[22px] lg:text-[clamp(21px,1.92vw,28px)] font-semibold uppercase leading-[1.08em] tracking-[-0.04em]">
                    {hasEmail && settings && (
                      <a href={`mailto:${settings.contact_email}`}>
                        <RollingText
                          text={settings.contact_email}
                          className="leading-[1.08em]"
                          enabled={motionOn}
                        />
                      </a>
                    )}
                    {hasPhone && settings && (
                      <a href={`tel:${settings.contact_phone}`}>
                        <RollingText
                          text={settings.contact_phone}
                          className="leading-[1.08em]"
                          enabled={motionOn}
                        />
                      </a>
                    )}
                  </div>
                )
              ) : (
                hasHeading && (
                  <div className="lg:col-span-6">
                    <h2 className="font-display font-semibold uppercase text-[clamp(3.4rem,11vw,11.25rem)] leading-[0.95em] tracking-[-0.06em]">
                      {section!.heading}
                    </h2>
                  </div>
                )
              )}

              <div
                className={`${
                  fullBleedLime
                    ? hasDirectContact
                      ? "lg:col-span-8 order-1 lg:order-2"
                      : "lg:col-span-12 order-1"
                    : hasHeading
                      ? "lg:col-span-6"
                      : "lg:col-span-12"
                } space-y-8`}
              >
                {fullBleedLime && hasHeading && (
                  <h1 className="font-display font-semibold uppercase text-[clamp(3.6rem,11.4vw,12rem)] leading-[0.98em] tracking-[-0.06em]">
                    {section!.heading}
                  </h1>
                )}
                {hasBody && (
                  <p className="font-body text-[18px] lg:text-[20px] leading-[1.35em]">
                    {section!.body}
                  </p>
                )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="contact-name"
                className="block font-display text-[16px] uppercase mb-1.5"
              >
                NAME
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Smith"
                className="w-full bg-transparent border border-[#0f0f0f] p-[12px] font-body text-[18px] leading-[1.2em] text-[#0f0f0f] placeholder:text-[#0f0f0f]/50 rounded-none focus:outline-none focus:shadow-[2px_2px_0px_0px_#0f0f0f] transition-shadow"
              />
            </div>

            <div>
              <label
                htmlFor="contact-company"
                className="block font-display text-[16px] uppercase mb-1.5"
              >
                COMPANY
              </label>
              <input
                id="contact-company"
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Acme Studio"
                className="w-full bg-transparent border border-[#0f0f0f] p-[12px] font-body text-[18px] leading-[1.2em] text-[#0f0f0f] placeholder:text-[#0f0f0f]/50 rounded-none focus:outline-none focus:shadow-[2px_2px_0px_0px_#0f0f0f] transition-shadow"
              />
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="block font-display text-[16px] uppercase mb-1.5"
              >
                EMAIL
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jane@studio.com"
                className="w-full bg-transparent border border-[#0f0f0f] p-[12px] font-body text-[18px] leading-[1.2em] text-[#0f0f0f] placeholder:text-[#0f0f0f]/50 rounded-none focus:outline-none focus:shadow-[2px_2px_0px_0px_#0f0f0f] transition-shadow"
              />
            </div>

            <div>
              <label
                htmlFor="contact-phone"
                className="block font-display text-[16px] uppercase mb-1.5"
              >
                PHONE NUMBER
              </label>
              <input
                id="contact-phone"
                type="tel"
                autoComplete="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 123-4567"
                className="w-full bg-transparent border border-[#0f0f0f] p-[12px] font-body text-[18px] leading-[1.2em] text-[#0f0f0f] placeholder:text-[#0f0f0f]/50 rounded-none focus:outline-none focus:shadow-[2px_2px_0px_0px_#0f0f0f] transition-shadow"
              />
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block font-display text-[16px] uppercase mb-1.5"
              >
                MESSAGE
              </label>
              <textarea
                id="contact-message"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Hi there,"
                className="w-full bg-transparent border border-[#0f0f0f] p-[12px] font-body text-[18px] leading-[1.2em] text-[#0f0f0f] placeholder:text-[#0f0f0f]/50 rounded-none focus:outline-none focus:shadow-[2px_2px_0px_0px_#0f0f0f] transition-shadow"
              />
            </div>

            {status && (
              <div
                role="status"
                className={`p-3 text-sm font-body border border-[#0f0f0f] ${
                  status.type === "success"
                    ? "bg-[#0f0f0f] text-[#d9ff1c]"
                    : "bg-red-900 text-white"
                }`}
              >
                {status.text}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full lg:w-[198px] lg:ml-auto block h-[56px] bg-[#0f0f0f] text-[#dbdbd7] hover:text-[#d9ff1c] font-display text-[22px] font-semibold uppercase tracking-[-0.02em] pt-[10px] pb-[13px] rounded-none transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting
                ? "SENDING..."
                : section?.cta_label?.trim() || "BOOK A CALL"}
            </button>
          </form>
        </div>
            </>
          );
        })()}
      </div>
    </section>
  );
}
