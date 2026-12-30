import type { Metadata, Viewport } from "next";
import {
  Bricolage_Grotesque,
  Inter,
  JetBrains_Mono,
  Reenie_Beanie,
} from "next/font/google";
import { ToastProvider } from "@/components/ToastProvider";
import "./globals.css";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const sans = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-mono",
  display: "swap",
});

const hand = Reenie_Beanie({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-hand",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://steven-lai-vr.vercel.app"),
  title: {
    default: "Steven Lai — Operations Automation, Unity VR & WebAR Engineer",
    template: "%s — Steven Lai",
  },
  description:
    "Steven Lai builds crowd-proof browser WebAR installations, commercial Unity VR attractions, and retail operations automation in Hong Kong.",
  openGraph: {
    type: "website",
    locale: "en_HK",
    url: "https://steven-lai-vr.vercel.app",
    siteName: "Steven Lai",
    title: "Steven Lai — Operations Automation, Unity VR & WebAR Engineer",
    description:
      "Zero-install WebAR event installations, commercial Unity VR titles, and Google Workspace retail automations built in Hong Kong.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Steven Lai — Operations Automation, Unity VR & WebAR Engineer",
    description:
      "Zero-install WebAR event installations, commercial Unity VR titles, and Google Workspace retail automations built in Hong Kong.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} ${mono.variable} ${hand.variable}`}
      suppressHydrationWarning
    >
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
