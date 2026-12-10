import type { Metadata, Viewport } from "next";
import "./globals.css";
import { publicConfig } from "@/lib/config";

export function generateMetadata(): Metadata {
  const { origin } = publicConfig();
  return {
    metadataBase: new URL(origin),
    title: "Urim: Secret Santa the organiser can't peek at",
    description: "Draw Secret Santa names online so nobody, not even the organiser, can peek or rig who gets whom, unless all 3 shufflers team up.",
    applicationName: "Urim",
    manifest: "/site.webmanifest",
    openGraph: {
      siteName: "Urim",
      type: "website",
      images: [{ url: "/brand/og.png", width: 1200, height: 630, alt: "Urim: Draw Secret Santa names online so nobody, not even the organiser, can peek or rig who gets whom, unless all 3 shufflers team up." }],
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
    { media: "(prefers-color-scheme: light)", color: "#FCF9FB" },
    { media: "(prefers-color-scheme: dark)", color: "#0F0C0E" },
  ],
};

// Applies a saved light/dark choice before first paint; with none, the
// system preference applies through CSS.
const themeScript = `try{var t=localStorage.getItem("urim:theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh bg-bg text-text antialiased font-sans">
        <div className="mx-auto flex min-h-dvh max-w-md flex-col px-4 pb-8 pt-4">{children}</div>
      </body>
    </html>
  );
}
