# Urim — art direction (redesign/minmin)

One-liner: a sunlit sky over a friend group's phones, where one folded paper slip floats down to each person and nobody holds the list, unless all 3 shufflers team up.

Hero pattern: product-as-hero. A real phone showing Urim's own draw flow (sealed ticket, in the circle, slip opened) sits in a cloud sky. The tool (Start a draw) is one tap away.

References (each with one job):
1. Minmin (tryminmin.com), primary. Hero atmosphere: a blue sky gradient that fades to warm cream, outlined drifting clouds, a centred big grotesk with tight tracking, a glossy blue primary pill next to a white secondary pill.
2. Augur (REFERENCE-INDEX, product-led). Section rhythm: a phone with real receipts, then numbered ledger rows instead of three cards.
3. Playful toy / tactile (REFERENCE-INDEX 3.6). Type and craft: chunky Bricolage Grotesque display, physical paper slip with a crease and a hard offset shadow, press squash at 0.97.

Type: Bricolage Grotesque (display, -3% tracking) and DM Sans (body), both through next/font. Two families.
Tokens: sky top #7CC4F5 → mid #CFE9FB → cream #FFF6EC (light); night #0B1430 → #1B2550 (dark). Surface white at 92%, ink #14121A, one accent: Urim magenta #A4277A (brand, kept). Radii 28 (cards), 999 (pills). Shadows soft blue 0 20px 50px -20px rgba(40,90,160,.35); the slip uses a hard 4px offset ink shadow.
Motion: clouds drift along X (40–70s), the slip floats ±6px and tilts 1° (6s). The first frame is already final, with no fade-in on the H1. prefers-reduced-motion keeps everything still.

How it beats Minmin:
- First paint is crisp: no hero content fades in, so the H1, CTA and phone render final at frame 0. Minmin's app window is captured mid-fade.
- Minmin's hero object is a generic desktop window below the fold. Urim shows its real phone-first draw flow above the fold at 390px.
- One primary CTA, not two equal pills, and no cookie card covering the first screen.
- The proof cue is part of the hero: "Nobody holds the list, unless all 3 shufflers team up", with links to the live judges replay.

Must not look like: Kairos (amber on near-black, mono), Warbeck/Runway (cream treasury), the warm-paper serif house habit, or a generic SaaS indigo hero.
