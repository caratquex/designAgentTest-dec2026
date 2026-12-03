# DESIGN.md
- **UI Kit:** shadcn/ui (visual tokens and primitives locked in [brik-ui-kit.svg](./brik-ui-kit.svg) / [brik-ui-kit.png](./brik-ui-kit.png))
- **Main Typeface:** Schibsted Grotesk (weights: 400, 500, 600, 700)
- **Display Typeface:** Host Grotesk
- **Accent Typeface (Optional):** Martian Mono (weights: 400, 500, 600 — ASCII symbol-halftone canvas glyphs, credit counters, and controller values)
- **Color System (60/30/10 + OKLCH):**
  - 60% Base: Gallery White `oklch(1.000 0 0)` (`#FFFFFF`) & Paper Mist `oklch(0.967 0.004 91.4)` (`#F5F4F1`)
  - 30% Secondary / Structural Ink: Charcoal Ink `oklch(0.187 0.006 271.1)` (`#121316`), Muted Slate `oklch(0.449 0.012 267.2)` (`#52555C`), and Risograph Rose-Pink hero ground `oklch(0.788 0.113 354.6)` (`#F39BBE`, `ΔL = 0.212 >= 0.20` vs. white in grayscale)
  - 10% Accent: Acid Chartreuse signal plates `oklch(0.943 0.175 120.2)` (`#DDFD6A`) paired strictly with Charcoal Ink (`ΔL = 0.756`)
  - Gradients & Value Steps: `ΔL >= 0.20` in OKLCH; prefer flat tactile stippled risograph grounds
- **Aesthetic DNA:** Tactile risograph paper grain on Rose-Pink and Acid Chartreuse plates; full-bleed ground shifts separating open-canvas sections without hairlines or nested cards; monochrome symbol-halftone ASCII matrix sculptures (3D shaded sphere + vertical column reliefs); solid charcoal pill primary CTAs paired with ghost pill links; tight-tracked sentence-case editorial headlines.
- **Usability Model:** `brik.space` redesign IA — single-row top nav (`Use cases`, `Tool gallery`, `Collections`, `Pricing`, `Sign in`, `Build a Tool`) -> open product-first hero with prompt bar (`go on, make something`), 5 instant preset chips (`Image Effect`, `Logo Motion`, `Kinetic Typography`, `3D Scene`, `Animated Gallery`), and live visual stage -> live Tool Viewer (Controllers & Presets playable signed out, Save, Remix with lineage, Export PNG/AVIF/GIF/MP4/WebM/HTML/Embed, Place in canvas) -> Canvas / Live Tools / Remix & Export 3-pillar workflow -> filterable Tool Gallery (`Team picks` / `Community`, visual behaviors including `Ascii`) -> transparent AI-credit Plans (`Free $0`, `Play $7/mo`, `Standard $12/mo`, `Pro $40/mo`) + Connected AI MCP (`brik.space/connect/mcp`) + scannable FAQ -> unified closing CTA + footer.
- **Motion System (Default):** GPU-composited `cubic-bezier(0.16, 1, 0.3, 1)` arrivals (`hero-reveal-1..4` opening settle + `IntersectionObserver` scroll reveals with `curtain` / `rise` and capped `<= 195ms` gallery/plan stagger); smooth parameter lerping and offscreen auto-pause inside `BrikCanvasVisual`; CSS `grid-template-rows` FAQ/mobile-drawer accordions; child-only card hover scale (`scale(1.02)`) and tactile press detents (`.brik-pressable`); `prefers-reduced-motion: reduce` suppresses spatial transforms while retaining `140ms` opacity/color state transitions.

## Overrides
- none
