import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import { Sky } from "@/components/ui";

const display = Bricolage_Grotesque({ subsets: ["latin"], weight: ["600", "800"], variable: "--font-display-face", display: "swap" });
const body = DM_Sans({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-body", display: "swap" });
import { publicConfig } from "@/lib/config";

export function generateMetadata(): Metadata {
  const { origin } = publicConfig();
  return {
    metadataBase: new URL(origin),
    title: "Urim: a gift exchange where the organiser can't peek",
    description: "Draw names for a gift exchange online. Everyone sees only their own giftee. Nobody can read the pairs, unless all 3 shufflers team up. No wallet or sign-up.",
    applicationName: "Urim",
    manifest: "/site.webmanifest",
    openGraph: {
      siteName: "Urim",
      type: "website",
      images: [{ url: "/brand/og.png", width: 1200, height: 630, alt: "Urim: a gift exchange where everyone sees only their own giftee. Nobody can read the pairs, unless all 3 shufflers team up." }],
    },
    twitter: {
      card: "summary_large_image",
      images: ["/brand/og.png"],
    },
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "16x16 32x32" },
        { url: "/favicon-16.png", sizes: "16x16", type: "image/png" },
        { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
        { url: "/icon.svg", type: "image/svg+xml" },
      ],
      apple: "/apple-touch-icon.png",
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#79C2F4" },
    { media: "(prefers-color-scheme: dark)", color: "#0F0C0E" },
  ],
};

// Applies a saved light/dark choice before first paint; with none, the
// system preference applies through CSS.
const themeScript = `try{var t=localStorage.getItem("urim:theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${body.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh bg-bg text-text antialiased font-sans">
        <Sky />
        <div className="shell mx-auto flex min-h-dvh max-w-6xl flex-col px-4 pb-8 pt-4 sm:px-6">{children}</div>
      </body>
    </html>
  );
}
