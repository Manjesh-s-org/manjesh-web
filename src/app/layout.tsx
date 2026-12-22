import type { Metadata } from "next";
import { Antonio, IBM_Plex_Sans, Instrument_Sans } from "next/font/google";
import { getSiteSettings } from "@/lib/services/public-data";
import "./globals.css";

const antonio = Antonio({
  variable: "--font-antonio",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
});

const ibmPlexSans = IBM_Plex_Sans({
  variable: "--font-ibm-plex-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  try {
    const settings = await getSiteSettings();
    const role = [settings.role_line_1, settings.role_line_2]
      .map((s) => s?.trim())
      .filter(Boolean)
      .join(" & ");
    const name = settings.site_name?.trim();
    const title = [name, role].filter(Boolean).join(" — ") || "Studio";
    return {
      title,
      description:
        "Shaping strategy, brand identity, and digital work that holds up over time.",
    };
  } catch {
    return {
      title: "Studio — Creative Director",
      description:
        "Shaping strategy, brand identity, and digital work that holds up over time.",
    };
  }
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${antonio.variable} ${ibmPlexSans.variable} ${instrumentSans.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#0f0f0f] text-[#dbdbd7] font-body overflow-x-clip">
        {children}
      </body>
    </html>
  );
}
