import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { IBM_Plex_Mono, Instrument_Serif } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const allo = localFont({ src: "./fonts/AlloVariable.woff2", variable: "--font-allo", weight: "100 900", display: "swap" });
const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", variable: "--font-instrument", display: "swap" });
const plex = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-plex", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL || "https://banker.vercel.app"),
  title: { default: "BANKER — Six cases. The Banker is the market.", template: "%s · BANKER" },
  description: "A live onchain game show. Prize cases are sealed in a MagicBlock TEE, the Banker’s offer is priced from live Oracle feeds, and the audience predicts every move.",
  openGraph: { title: "BANKER — Six cases. The Banker is the market.", description: "A live onchain game show on MagicBlock. Devnet pilot. Free entry. Sponsor-funded test prizes, no cash value.", type: "website", images: [{ url: "/og.png", width: 1200, height: 630, alt: "BANKER — Six cases. The Banker is the market." }] },
  twitter: { card: "summary_large_image", title: "BANKER — The Banker is the market.", description: "Hidden cases sealed in a TEE. Live Oracle-priced offers. Audience predictions. Devnet pilot.", images: ["/og.png"] },
};
export const viewport: Viewport = { themeColor: "#fafafa", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${allo.variable} ${instrument.variable} ${plex.variable}`}>
      <body>
        <a href="#main" className="sr">Skip to content</a>
        {children}
        <Toaster position="bottom-right" theme="light" />
      </body>
    </html>
  );
}
