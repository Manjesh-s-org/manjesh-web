"use client";

import { Monitor, Smartphone } from "lucide-react";
import ImageUploadField, { type ImageSpec } from "@/components/admin/ImageUploadField";

/**
 * Paired Desktop + Mobile image uploader for the Admin Studio.
 * Keeps desktop and mobile art-direction cleanly aligned side by side.
 */
export default function ResponsiveImagePair({
  label,
  desktopValue,
  mobileValue,
  onDesktopChange,
  onMobileChange,
  desktopRequired = false,
  desktopPlaceholder = "/media/... or https://...",
  mobilePlaceholder = "Optional mobile image URL...",
  desktopHelpText,
  mobileHelpText = "Optional (<1024px). Automatically reuses the desktop image optimized for mobile if blank.",
  desktopSpec,
  mobileSpec,
}: {
  label: string;
  desktopValue: string;
  mobileValue: string;
  onDesktopChange: (nextUrl: string) => void;
  onMobileChange: (nextUrl: string) => void;
  desktopRequired?: boolean;
  desktopPlaceholder?: string;
  mobilePlaceholder?: string;
  desktopHelpText?: string;
  mobileHelpText?: string;
  desktopSpec?: ImageSpec;
  mobileSpec?: ImageSpec;
}) {
  const hasMobile = Boolean(mobileValue.trim());

  return (
    <div className="border border-[#2b2b2b] bg-[#121212] p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#dbdbd7]">
          {label}
          {desktopRequired && <span className="text-[#d9ff1c] ml-1">*</span>}
        </span>
        <span
          className={`inline-flex items-center gap-1 text-[10px] uppercase tracking-wider px-2 py-0.5 border ${
            hasMobile
              ? "border-[#d9ff1c]/60 bg-[#d9ff1c]/15 text-[#d9ff1c]"
              : "border-[#2b2b2b] bg-[#161616] text-[#dbdbd7]/50"
          }`}
        >
          <Smartphone className="w-3 h-3" />
          {hasMobile ? "Custom Mobile" : "Auto Fallback"}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#dbdbd7]/70">
            <Monitor className="w-3.5 h-3.5 text-[#d9ff1c]" />
            <span>Desktop Image</span>
          </div>
          <ImageUploadField
            variant="desktop"
            value={desktopValue}
            required={desktopRequired}
            placeholder={desktopPlaceholder}
            spec={desktopSpec}
            onChange={onDesktopChange}
          />
          {desktopHelpText && (
            <p className="text-[11px] text-[#dbdbd7]/50">{desktopHelpText}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#dbdbd7]/70">
            <Smartphone className="w-3.5 h-3.5 text-[#d9ff1c]" />
            <span>Mobile Image (Optional)</span>
          </div>
          <ImageUploadField
            variant="mobile"
            value={mobileValue}
            required={false}
            placeholder={mobilePlaceholder}
            spec={mobileSpec}
            onChange={onMobileChange}
          />
          {mobileHelpText && (
            <p className="text-[11px] text-[#dbdbd7]/50">{mobileHelpText}</p>
          )}
        </div>
      </div>
    </div>
  );
}
