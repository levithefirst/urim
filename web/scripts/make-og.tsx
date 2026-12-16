// Regenerates the default share card (web/public/brand/og.png and copies).
// Run from web/: npx tsx scripts/make-og.tsx
import { readFile, writeFile } from "node:fs/promises";
import React from "react";
import { ImageResponse } from "next/og";

const logo = `data:image/png;base64,${(await readFile("public/brand/logo.png")).toString("base64")}`;
const img = new ImageResponse(
  (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", gap: 40, background: "#FCF9FB", padding: 88 }}>
      <img src={logo} width={200} height={200} alt="" />
      <div style={{ display: "flex", flexDirection: "column", gap: 12, width: 820 }}>
        <div style={{ display: "flex", fontSize: 88, fontWeight: 800, color: "#1A1417" }}>Urim</div>
        <div style={{ display: "flex", fontSize: 34, color: "#5D5559", lineHeight: 1.35 }}>Draw names for a gift exchange online so nobody, not even the organiser, can peek or rig who gets whom.</div>
      </div>
    </div>
  ),
  { width: 1200, height: 630 },
);
const buf = Buffer.from(await img.arrayBuffer());
for (const f of ["public/brand/og.png", "public/og.png", "app/opengraph-image.png"]) await writeFile(f, buf);
