repo: CodeForAfrica/PromiseTracker
branch: main
path: packages/ui

Used as the visual reference (type scale, colours, section labels, tile grids, header, footer, Lucide-style icons) for the sensors.AFRICA redesign.

Colour reference: CodeForAfrica/sensors.AFRICA (branch main) — src/theme.js, src/components/Header/Navbar.js, src/pages/air/city/[id].js.

## Last sync
date: 2026-12-03T10:42:12Z
### Updated in this project
- Swapped palette to sensors.AFRICA colours: green #1A995B accents, #2A2A2B/#424143 ink, #F3F3F3 surfaces
- Health bands now use the sensors.AFRICA air gauge colours
- Per-sensor colours (air, water, sound, radiation) on type tabs

## Sync history
- 2026-11-27T06:36:42Z — Lifted PromiseTracker theme tokens and reused header, tile grid, explainer and footer patterns

## Screen map
| Screen | Repo files |
|---|---|
| sensors.AFRICA home | packages/ui/src/theme.css, SiteHeader.tsx, home.tsx, editorial.tsx, Text.tsx, search.tsx, SiteFooter.tsx |
| City detail | packages/ui/src/editorial.tsx, ratings.tsx, Text.tsx |
