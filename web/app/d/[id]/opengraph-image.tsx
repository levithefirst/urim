// The share card: "Urim: Gift exchange for Office Crew. 6 joined. The organiser can't peek."
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { drawState } from "@/lib/chain";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Urim gift exchange draw";

// Light-theme token values (globals.css), as hex for the image renderer.
const T = { bg: "#FCF9FB", surface: "#FFFFFF", text: "#1A1417", text2: "#5D5559", accent: "#A4277A", onAccent: "#FFFFFF", divider: "#E4DEE1" };

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const st = await drawState(Number((await params).id)).catch(() => null);
  const logoSrc = `data:image/png;base64,${(await readFile(join(process.cwd(), "public/brand/logo.png"))).toString("base64")}`;
  const group = st?.title ?? "your group";
  const joined = st ? `${st.people.length} joined.` : "";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: T.bg, padding: 72, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <img src={logoSrc} width={64} height={64} alt="" />
          <div style={{ display: "flex", fontSize: 44, fontWeight: 700, color: T.text }}>Urim</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", fontSize: 76, fontWeight: 800, color: T.text, lineHeight: 1.05 }}>{`Gift exchange for ${group}`}</div>
          <div style={{ display: "flex", fontSize: 44, color: T.text2 }}>{`${joined} The organiser can't peek.`.trim()}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, borderTop: `2px solid ${T.divider}`, paddingTop: 28 }}>
          <div style={{ display: "flex", background: T.accent, color: T.onAccent, fontSize: 32, fontWeight: 700, padding: "14px 28px", borderRadius: 16 }}>Tap to join</div>
          <div style={{ display: "flex", fontSize: 30, color: T.text2 }}>No app, no wallet, no sign-up.</div>
        </div>
      </div>
    ),
    size,
  );
}
