# Code for Africa — Design System

Code for Africa (CfA) is the continent's largest network of civic technology and data journalism labs, with teams in more than 20 African countries. CfA builds digital democracy infrastructure — fact‑checking newsrooms, open‑data portals, citizen‑science sensors, investigative forensics — and incubates many distinct products that all need to read as *one family*.

This design system gives designers and agents the foundations (colors, type, spacing, iconography), the brand voice, and a UI kit of high‑fidelity components so that anything produced — a landing page, a dashboard, a deck, a report — feels unmistakably *Code for Africa*.

## At a glance

- **Built on Untitled UI v8** — Tailwind v4.2 neutrals + Untitled UI component patterns, with CfA brand colours swapped in for primary.
- **Voice** — clear, civic, indigenous. We speak for African citizens, from African newsrooms.
- **Color** — CfA Blue `#0B2AEA` and pure Black `#000000` lead — especially on buttons. Gold (`#FFDA44`) and Red (`#D80027`) as sub‑product accents.
- **Type** — Inter everywhere; Inter Display optical for 36px+ headlines. Roboto Mono for metadata/code.
- **Shape** — minimal. Untitled UI radii. Borders over shadows. Flat fills over gradients.
- **Imagery** — African illustrations, documentary photography, editorial data visualisations. No stock.

## Products in the CfA family

CfA is a multi‑product umbrella. The following logos / wordmarks are represented in this system:

- **Code for Africa** — umbrella brand, civic tech + data journalism.
- **ANCIR** — African Network of Centres for Investigative Reporting.
- **PesaCheck** — largest indigenous fact‑checking network in Africa.
- **CivicSignal** — media monitoring / analysis.
- **HURUmap** — census + demographic data visualization.
- **sensors.AFRICA** — citizen‑science sensor network (air, water, acoustic).
- **sourceAFRICA** — open document/data portal.

Each product keeps its own mark but adopts the shared system for type, spacing, forms, and layout.

## Sources referenced while building this system

- **Figma (attached)** — "Untitled UI – PRO VARIABLES (v8.0)" — **this IS the Code for Africa design system**, not a reference. All tokens, components, spacing, radii, shadows and type come from this file. Default brand (violet) has been overridden with CfA Blue.
- **codeforafrica.org** (public site) — brand colors, voice, product list.
- **medium.com/code-for-africa** — product positioning, team structure.
- **github.com/CodeForAfrica** — product inventory (HURUmap, PesaYetu, sensors.AFRICA apps, etc.).

The reader is not assumed to have access to any of these; everything needed is distilled into this folder.

---

## CONTENT FUNDAMENTALS

**Tone.** Civic, direct, un‑precious. CfA writes for African journalists, citizens, and funders — people who want facts and tools, not marketing. Hype is avoided; specificity wins. A paragraph usually names a country, a number, or a dated event.

**Person.** "We" for CfA. "You" for the reader, when the reader is a partner or citizen. Avoid "users." Prefer *journalists*, *fact‑checkers*, *citizens*, *newsrooms*, *partners*.

**Casing.** Sentence case for headings and buttons. Product names keep their own casing — `PesaCheck`, `sensors.AFRICA`, `sourceAFRICA`, `HURUmap`, `ANCIR`. Never uppercase product names into ALL CAPS. Labels use Sentence case; short CTAs in buttons are imperative (`Read the report`, `Get involved`, not `Click here`).

**Spelling.** British/South African English. *Organisation*, *programme*, *analyse*, *centre*.

**Numbers.** Use digits, give scale (`27 countries`, `170+ fact‑checks a month`, `11 million readers`). Avoid rounding claims without a source.

**Headlines.** Short, concrete, verb‑forward. Good: *"Tracking public spending across 27 African countries."* Bad: *"Empowering democracy through data."*

**Body.** Medium length. Plain language. Acronyms expanded on first use (`African Network of Centres for Investigative Reporting (ANCIR)`), then used freely.

**CTAs.** `Read the story`, `Explore the data`, `See our methodology`, `Partner with us`, `Donate`. Never `Click here`, never `Learn more →` in isolation.

**Emoji.** Not used in product UI or editorial copy. Occasionally used on social. Never in slide decks or reports.

**Hashtags.** Only in social — `#CivicTech`, `#OpenData`, `#PesaCheck`, `#sensorsAFRICA`.

**Example voice (taken from public materials):**
> "PesaCheck is an indigenous initiative pioneering frontline fact‑checking across Africa. We verify the numbers that shape citizens' lives — public finances, service delivery, election claims — often from countries in active conflict."

---

## VISUAL FOUNDATIONS

**Palette.** **CfA Blue `#0B2AEA`** (official) is the primary brand fill — buttons, links, focus rings. **Pure Black `#000000`** (official) is the workhorse for buttons, wordmarks, heroes, and dense data UI. Both black and blue lead the button hierarchy. Sub‑brand accents: PesaCheck gold (`#FFDA44`), ANCIR red (`#D80027`), sensors green (`#15803D`). Neutrals are the Tailwind v4.2 Neutral ramp from `#FAFAFA` → `#0A0A0A`.

**Type.** Inter across the board. Inter Display for H1/H2 only (tighter tracking, heavier weight). Display tracking is slightly negative (`-0.02em`); body tracking is neutral. Line‑height 1.5× for body, 1.15–1.3× for display.

**Spacing.** 4‑px base, powers‑of‑two scale (`4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 80 · 96`). Generous vertical rhythm — editorial pages use 80–96 px between sections.

**Backgrounds.** White first. Secondary surfaces use `--bg-muted` (`#fafafa`) or `--bg-subtle` (`#f5f5f5`). Full‑bleed documentary photography on landing heroes; never stock photography. For dashboards, flat white with 1‑px borders. Gradients are *rare* — only the deep‑blue → navy hero gradient on specific campaign pages.

**Patterns & texture.** CfA occasionally uses African print motifs (kente, mudcloth, shweshwe) as divider bands or section headers, always monochrome over navy or white, never as wallpaper. Data viz sometimes uses a subtle paper‑grain overlay on photographic headers, never on UI chrome.

**Animation.** Understated. Fades (`180–240ms`), micro‑translate (`4–8 px`), no bounce, no parallax. Charts animate their data‑series on entry, once. Easing: `cubic-bezier(0.2, 0.6, 0.2, 1)` as the house standard.

**Hover.** Buttons darken the fill by ~10% (navy → deeper navy; black stays ink‑800). Links get `--cfa-blue-800`. Cards lift by 2px and add `--shadow-md`. Never opacity‑dim — too soft.

**Press / active.** Buttons shift one tone darker again; no shrink. Links underline thickens.

**Borders.** 1‑px `#e5e5e5` is default. 1‑px `#d4d4d4` for emphasised containers. 2‑px `#0a0a0a` for "hard" cards (editorial pull‑quotes, ANCIR investigation callouts).

**Shadows.** Minimal. Most of the system uses *borders, not shadows*. Shadows are reserved for modals, dropdowns, toasts, and hover‑lift states. Never drop a shadow on a flat page card.

**Radii.** Small. Buttons `8px`, inputs `8px`, cards `12px`, modals `16px`, pills `full`. Nothing larger than `20px` except avatars.

**Cards.** Flat white, 1‑px `--border`, 12‑px radius. No shadow at rest. On hover, `--shadow-md` + 2‑px translate up. Image‑led editorial cards lose the border and use a bottom caption strip instead.

**Protection gradients.** Used only over full‑bleed hero photos — a black 0→60% bottom gradient so white text remains legible. Never use a blur backdrop over images on desktop.

**Transparency & blur.** Sparingly. Sticky nav on editorial pages uses `backdrop-filter: blur(12px)` with a translucent white. Dashboards never use blur.

**Imagery vibe.** Warm, documentary, human, high‑contrast. Photos are rarely desaturated; colour is preserved. Subjects are named. Data visualisations use CfA's palette, never Excel defaults. No illustrations drawn from AI generators; if illustration is needed, commission from African artists — placeholders live in `assets/illustrations/`.

**Layout rules.** Marketing pages: 1200‑px content max‑width, 80‑px section padding, 12‑col grid. Dashboards: full‑bleed with 24‑px gutters. A single accent column (gold or red) occasionally runs flush‑left as a section marker — a nod to African newspaper layouts.

**Fixed chrome.** Site header is sticky with backdrop blur. Mobile nav is a full‑screen overlay (not a drawer). No floating back‑to‑top button.

---

## ICONOGRAPHY

CfA does **not** ship a custom icon font. Across CfA properties the iconography approach is pragmatic — simple line icons drawn in a 1.5‑px stroke, matching the minimalism of the brand.

- **Preferred set:** [Lucide](https://lucide.dev) (Feather's successor). 1.5‑px stroke, round joins. Loaded from CDN in prototypes. Flag in this system: this is a **substitution** — CfA's sites currently use a mix of Feather, Material Symbols, and hand‑drawn SVGs; we've standardised on Lucide for consistency. *Ask the designer to confirm before shipping.*
- **Logos & product marks:** live in `assets/logos/` as SVG.
- **Illustrations:** `assets/illustrations/` (when available). Currently empty — flag the user to provide CfA's illustration library.
- **Emoji:** never in UI. Rare in social.
- **Unicode glyphs:** avoided; prefer real SVG icons.

For AI‑generated prototypes, icons must be copied SVG from Lucide or the system's `assets/icons/` — never hand‑drawn with `<path>`.

---

## Index (files in this system)

- `README.md` — this file. Start here.
- `SKILL.md` — agent skill entry‑point (cross‑compatible with Claude Code skills).
- `colors_and_type.css` — every token (colors, type, spacing, radius, shadow, motion) as CSS custom properties. Include this file first.
- `fonts/` — Inter TTFs (18pt, 24pt, 28pt optical variants).
- `assets/logos/` — CfA and sub‑product wordmarks (SVG).
- `assets/icons/` — selection of Lucide SVGs used in the kit.
- `preview/` — small HTML cards that populate the Design System tab.
- `ui_kits/marketing-site/` — high‑fidelity recreation of the CfA marketing site, with JSX components and an interactive `index.html`.

## Caveats & open asks

1. **Sub‑product logos** (PesaCheck, ANCIR, CivicSignal, HURUmap, sensors.AFRICA, sourceAFRICA, openAFRICA) are **placeholder slots** pending official SVGs. Drop real files into `assets/logos/` with the filenames listed there.
2. Iconography is a **flagged substitution** to Lucide; confirm CfA's preferred icon set.
3. No official African illustration assets were provided — placeholder patterns only.
4. Untitled UI's default brand colour (violet `#7F56D9`) has been overridden with CfA Blue `#0B2AEA` throughout. If you consume components directly from the Figma file, remap the brand colour variable.
