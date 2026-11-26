import type { Metadata, Viewport } from "next";
import "./globals.css";
import { publicConfig } from "@/lib/config";

export function generateMetadata(): Metadata {
  const { origin } = publicConfig();
  return {
    metadataBase: new URL(origin),
    title: "Urim: Secret Santa nobody can peek at",
    description: "Draw Secret Santa names online so nobody, not even the organiser, can peek or rig who gets whom.",
    applicationName: "Urim",
    openGraph: { siteName: "Urim", type: "website" },
    icons: { icon: "/icon.svg" },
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
