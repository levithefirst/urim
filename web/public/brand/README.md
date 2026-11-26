# Urim brand assets

Official mark: a berry flap over an ink pouch, with a diagonal crease and a lot peeking out as a half-moon. Colours are snapped to the theme in `docs` / `URIM_BRAND.md`.

| File | Use |
|---|---|
| `logo.svg` / `logo.png` | Light mark (flap `#A4277A`, pouch `#1A1417`). Crease and lot are transparent. |
| `logo-dark.svg` / `logo-dark.png` | Dark-mode mark (flap `#E977BB`, pouch `#F6F2F4`). Use on `#0F0C0E` / `#191517`. |
| `logo-whitegap.png` | Same as the light mark, but crease and lot are opaque white — better for favicons on unknown chrome. |
| `logo-mono-black.svg` / `logo-mono-white.svg` | Single-colour versions; negative space is the crease and lot. |
| `icon.svg` | Favicon SVG; follows `prefers-color-scheme`. |
| `favicon-16.png`, `favicon-32.png`, `favicon.ico` | Also copied to `web/public/` and `web/app/favicon.ico`. |
| `apple-touch-icon.png` (180) | Also at `web/public/apple-touch-icon.png` and `web/app/apple-icon.png`. |
| `icon-192.png`, `icon-512.png` | PWA / manifest icons (also in `web/public/`). |
| `og.png` (1200×630) | Default Open Graph card. Also at `web/public/og.png` and `web/app/opengraph-image.png`. |

The header uses the inline `Mark` in `components/ui.tsx`, which follows `--accent` and `--text` so it tracks the light/dark theme automatically.
