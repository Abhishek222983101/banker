import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Instrument_Sans, Instrument_Serif } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import "./backdrop.css";

const sans = Instrument_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-sans-instrument", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", variable: "--font-instrument", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-plex", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL || "https://banker-web-beryl.vercel.app"),
  title: { default: "BANKER — Six cases. The Banker is the market.", template: "%s · BANKER" },
  description: "A live onchain game show. Prize cases are sealed in a MagicBlock TEE, the Banker’s offer is priced from live Oracle feeds, and the audience predicts every move.",
  openGraph: { title: "BANKER — Six cases. The Banker is the market.", description: "A live onchain game show on MagicBlock. Devnet pilot. Free entry. Sponsor-funded test prizes, no cash value.", type: "website", images: [{ url: "/og.png", width: 1200, height: 630, alt: "BANKER — Six cases. The Banker is the market." }] },
  twitter: { card: "summary_large_image", title: "BANKER — The Banker is the market.", description: "Hidden cases sealed in a TEE. Live Oracle-priced offers. Audience predictions. Devnet pilot.", images: ["/og.png"] },
};
export const viewport: Viewport = { themeColor: "#fafafa", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${mono.variable}`}>
      <body>
        <a href="#main" className="sr">Skip to content</a>
        {children}
        <Toaster position="bottom-right" theme="light" />
      </body>
    </html>
  );
}
