# Maryland Theme — Implementation Plan

Goal: make CivicFix feel unmistakably *Maryland* — its flag, its state symbols, the
Chesapeake — without hurting readability, accessibility or performance, and without
implying that CivicFix is an official State of Maryland service.

Status: **implemented** (2026-12-16; uncommitted on `refactor/structure-and-ui`). Raster favicons and app icons are unchanged. Phase 0 decided: **Option B — Chesapeake blue accent** (recorded in DESIGN.md §1b).

---

## Where we are today

| Area | Current state | Gap |
| --- | --- | --- |
| Palette | Flag colors already: gold `#FFC72C`, red `#B61825`, black, warm white (`styles/tokens.css`) | Good base; no "place" colors (Bay, marsh) |
| Background | `GradientBackdrop`: three drifting red/gold blur blobs + `.md-flag-watermark` | The watermark is a **generic black checkerboard**, not the real Calvert/Crossland heraldry |
| Brand marks | Logo + a gold dot in the navbar | No state symbols anywhere |
| Empty / loading / success states | Generic icons, plain spinner | No personality |
| Footer | Plain light bar | No sense of place |
| Map | Pins follow DESIGN.md shapes | No state outline or county context |
| Dark mode | Exists via `data-theme="dark"` | Not themed to Maryland |

---

## Phase 0 — Decide the palette rule (needs your call)

DESIGN.md currently says: **"No purple, blue, teal, or green anywhere."** Several
Maryland favorites are blue or green (Chesapeake Bay, the blue crab, marsh grass).

| Option | What it means | Trade-off |
| --- | --- | --- |
| **A. Flag-only** | Keep red / gold / black / white. Use symbols that already fit: Calvert & Crossland heraldry, Black-eyed Susan (gold + black), Baltimore oriole (black + gold-orange shown in gold). Crab and Bay appear as **line art in black**, not blue. | Zero rule changes, strongest flag identity, simplest contrast story. |
| **B. Add one "Chesapeake" accent** ✅ chosen | Add a single restrained Bay blue (e.g. `#1F4E79`, 8.6:1 on white) used **only** for water on the map, Bay illustrations and data-viz series — never for buttons or status. Update DESIGN.md: ~60% white, 15% gold, 12% red, 10% black, 3% Bay blue. | Richer sense of place; adds a fifth hue to govern and test. |

Everything below works with either option; items marked **(B)** apply only to Option B.

---

## Phase 1 — Foundations (tokens + heraldic pattern)

1. **Tokens** — `src/styles/tokens.css`, `tailwind.config.ts`
   - `--md-motif-opacity` (light 0.04, dark 0.06), `--md-flag-band-height: 4px`.
   - Calvert / Crossland pattern colors as tokens (`--calvert-gold`, `--calvert-black`,
     `--crossland-red`, `--crossland-white`) mapped to existing primitives.
   - **(B)** `--bay-500`, `--bay-100`, plus dark-mode equivalents.
2. **Accurate heraldry as SVG** — new `src/components/maryland/heraldry.ts`
   - Calvert: six vertical gold/black pales with a counterchanged diagonal bend.
   - Crossland: red/white quartering with a counterchanged cross bottony.
   - Export as small inline-SVG data URIs (no image requests) for CSS backgrounds.
3. **Replace the checkerboard watermark** — `globals.css` `.md-flag-watermark`
   - Use the real quartered flag motif, masked to fade in from the top-left corner
     (like the canton of a flag) instead of a full-height checker strip.
   - Keep ≤ 6% opacity; `aria-hidden`; hidden under `prefers-contrast: more`.
4. **Retune the mesh backdrop** — `GradientBackdrop.tsx`
   - "Chesapeake sunrise": gold core top-right, red warmth at the edge, warm-white bay
     haze bottom-left. **(B)** the bottom-left blob becomes a very soft Bay blue.
   - Keep the existing pause-when-hidden behavior; static under reduced motion.

Deliverable: the app looks the same structurally but the background reads as Maryland.

---

## Phase 2 — Maryland symbol set

New folder `src/components/maryland/` with original, simple SVG line/solid icons
(single color via `currentColor`, 24px grid, `aria-hidden` unless meaningful):

| Symbol | State status | Where it's used |
| --- | --- | --- |
| Calvert/Crossland flag quarter | State flag | Navbar band, footer, favicon accents |
| Black-eyed Susan | State flower | Loading spinner, success state, "resolved" celebration |
| Baltimore oriole | State bird | Empty "no notifications" state, assistant avatar |
| Blue crab | State crustacean | Empty "no reports nearby" state, 404 page |
| Skipjack | State boat | Field-crew "My Jobs" empty state |
| Lighthouse (screwpile style) | Bay landmark | Map "locate me" / beacon, transparency header |
| Maryland outline | — | Landing hero, map overview, footer |

Components: `FlagBand`, `SusanSpinner`, `SusanBloom` (success burst, reduced-motion
safe), `MarylandOutline`, and an `MdIllustration` wrapper for empty states.

---

## Phase 3 — Apply across the UI

1. **Navbar** (`components/Navbar.tsx`) — 4px `FlagBand` along the top edge
   (Calvert ↔ Crossland repeating). Gold dot after the wordmark becomes a tiny Susan.
2. **Landing page** (`app/page.tsx`)
   - Hero: subtle Maryland outline behind the live map card; "From Garrett to
     Worcester" line covering all 24 jurisdictions (23 counties + Baltimore City).
   - Stat tiles get a gold Calvert-stripe top border instead of plain borders.
3. **Loading / empty / success states**
   - `Skeleton`, municipal `Loader2` spinners → `SusanSpinner`.
   - `EmptyState` gets an `illustration` prop (crab, oriole, skipjack…); replace its
     red/black checker watermark with the real heraldry at ≤ 4%.
   - After a report submits (`(citizen)/report`) → `SusanBloom` + "Thanks, neighbor."
4. **Footer** (`components/Footer.tsx`) — switch to a black band with a gold Calvert
   stripe on top, Maryland outline, "Serving Maryland's 24 jurisdictions", and a clear
   **"Independent platform — not an official State of Maryland website"** line.
5. **Map** (`map/page.tsx`, `components/map/*`)
   - Default viewport fits Maryland; faint state outline layer; optional county filter.
   - **(B)** Bay / water tint in the custom map style.
6. **Transparency page** — "By jurisdiction" breakdown using the 24 jurisdictions,
   with a small-multiples Maryland county grid.
7. **Staff workspace** — sidebar header gets the flag quarter; active item keeps the
   gold rail (already Calvert gold). Keep it restrained: staff screens are dense.
8. **Dark mode "Bay at night"** — black canvas, gold accents, heraldry at 6%,
   **(B)** deep-navy instead of pure black surfaces.
9. **Voice & copy** — light, friendly local touches in empty states and toasts
   ("All clear on the Bay", "Crew's on it, hon") — never in error messages or legal text.

---

## Phase 4 — Assets & metadata

- Favicon / app icons: add a flag-quarter corner to the existing logo
  (`public/`, `src/app/icon.png`, `src/app/apple-icon.png`).
- Open Graph image (`src/app/opengraph-image.tsx`) with flag band + outline.
- `manifest.webmanifest` with `theme_color` gold, `background_color` warm white.

---

## Guardrails

- **Not an official state site.** Do **not** use the Great Seal of Maryland, the
  `maryland.gov` look, or state agency logos. The flag and state symbols are fine as
  civic decoration; keep the "independent platform" disclaimer visible in the footer.
- **DESIGN.md rules stay in force:** no gold text on white, red only for urgent items
  and primary actions, status never by color alone.
- **Accessibility:** all motifs decorative (`aria-hidden`), ≤ 6% opacity behind text,
  removed under `prefers-contrast: more` and `prefers-reduced-transparency`; all
  animation off under `prefers-reduced-motion`. 44px touch targets unchanged.
- **Performance:** inline SVG / data URIs only (no raster backgrounds), no new
  `backdrop-filter` layers, symbol set < 15 KB total.

---

## Files touched (estimate)

| New | Changed |
| --- | --- |
| `src/components/maryland/` (heraldry, FlagBand, SusanSpinner, SusanBloom, MarylandOutline, illustrations) | `styles/tokens.css`, `app/globals.css`, `tailwind.config.ts` |
| `src/app/opengraph-image.tsx`, `public/manifest.webmanifest` | `GradientBackdrop.tsx`, `Navbar.tsx`, `Footer.tsx`, `EmptyState.tsx`, `Skeleton.tsx` |
| | `app/page.tsx`, `map/page.tsx`, `transparency/page.tsx`, `(citizen)/report/page.tsx`, `(municipal)/layout.tsx` |
| | `DESIGN.md` (new §: Maryland motifs; palette update if Option B) |

---

## Verification

- `npm run typecheck` and `npm run build` pass (CI frontend job).
- Visual check of every route at 375px, 768px and 1440px, light and dark.
- Contrast check of every new text/surface pair (≥ 4.5:1 body, ≥ 3:1 large/UI).
- Toggle reduced motion, reduced transparency and increased contrast in the browser
  and confirm motifs/animations fall back.
- Lighthouse: no regression in performance or accessibility scores on `/` and `/report`.

## Suggested order & size

| Phase | Size | Visible result |
| --- | --- | --- |
| 0 Decision | — | Palette rule settled |
| 1 Foundations | S | Real flag heraldry in the background |
| 2 Symbol set | M | Reusable Maryland icons |
| 3 Apply | M–L | Navbar band, footer, landing, empty/loading/success states, map |
| 4 Assets | S | Icons, social preview, manifest |
