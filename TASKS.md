# Almirah — task board

_Last updated: cycle 1, after the sandbox recovery._

## How this file is used

Roles are played sequentially (no real sub-agents available). Designer writes rules in `DESIGN.md`, Developer builds, Tester reports to the Designer first and logs issues in `ISSUES.md`. This file is the shared hand-off board. Update it after every finished step so the work survives a sandbox failure.

## Build status

| # | Step | State | Notes |
|---|---|---|---|
| 1 | Project setup, design system, data models | ✅ done | Next 16.5.3 + React 19.2 + Tailwind 4, TypeScript, Zustand 5, Dexie 4, GSAP 3.15, Lenis 1.3. Dependencies pinned; install reproducible from `package-lock.json`. |
| 2 | Wardrobe screen with demo data | ✅ built, 🔎 cycle 1 review | 36 original SVG garments + demo profile. Rail sway, clip rail, folded shelves, drawers, shoe rack, search dimming, list view, detail card. |
| 3 | Add clothes flow | ✅ built, ⏳ tester pending | Multi-file upload, canvas compression, palette detection, offline soft cut-out, bulk edit, ASCII processing state. |
| 4 | Onboarding | ✅ built, ⏳ tester pending | Eight-step dressing-table wizard, skippable, editable later, particle portrait from an optional photo. |
| 5 | Outfit engine + tests | ✅ done | Pure TS module, clean `OutfitSuggester` interface, 22 unit tests passing. |
| 6 | Week planner + Mirror | ✅ built, ⏳ tester pending | Seven day cards, occasion picker, weather (Open-Meteo), lock/shuffle/swap/worn/save-look, gooey Plan button, mannequin flat lay. |
| 7 | Landing page + effects | ✅ built, ⏳ tester pending | Door open timeline, parallax, Lenis, three chapters. Vanta dropped (perf); documented in README. |
| 8 | Insights, backup, polish | ✅ built, ⏳ tester pending | Colour spread, most/least worn, missing basics, saved-look accordion, export/import, theme, weights. |
| 9 | README + final checks | ✅ done (build left to the user's laptop) | Production build must be run on the user's own machine (sandbox has ~2 GB RAM). |

## Ground rules for this environment (learned the hard way)

- The sandbox has ~2 GB RAM. **Do not run `next build` here** — Turbopack's worker is OOM-killed. Type check, lint and tests are fine.
- Run heavy jobs **one at a time**. Stop the dev server before running checks.
- Playwright needs the dev server stopped and a warm page before screenshots; Chromium needs ~350 MB.
- Screenshots go in `shots/`. Test harnesses live in `tools/`.

## Progress log

- **Recovery check:** all files from the previous session survived. Type check, lint, 22 unit tests re-run and passing.
- **Blocking bug found:** Next 16 blocked dev assets from the preview origin, so nothing hydrated. Fixed with `allowedDevOrigins`; every route now opens clean.
- **Full journey passes 25/25** (`tools/journey.py`): setup, upload, plan, shuffle, swap, mark worn, mirror, save look, onboarding, reload, persistence.
- **Engine speed:** shortlisted candidate pieces, cutting planning work ~4×; diversity penalties added for repeated bottoms and shoes.
- **UX bug:** swapping a piece cleared the "worn" mark. Now preserved.
- **Landing UX:** CTAs were hidden behind the closed doors. Now always visible.
- Issue log in `ISSUES.md` (5 fixed, 5 open for cycle 2).

### Cycle 2 (design → build → test on wardrobe, then the rest)

- **Mobile pass (390×844, touch):** no horizontal overflow on any of the 7 routes; rail swipe scrolls; drawers expand; tab bar navigates; detail sheet opens; 0 console errors. `tools/mobile.py`.
- **Wardrobe:** shoe rack enlarged to 132×96 with visible names; folded shelf centred; sandal illustration redrawn; typographic apostrophe; rail sway moved to a `--sway` custom property so the hover lift works again.
- **Planner:** `describeReason()` rewritten — one colour line, one occasion note, at most one extra note; `.look-slot` contrast raised with a radial wash plus a label chip in both themes.
- **Mirror:** two-column layout ≥980 px (flat lay left, why/colour notes right); ivory halo behind every piece; "No extra chosen" chip for the empty extra slot.
- **Landing (real defect, not a test quirk):** the door handle was unclickable — a decorative knob sat on top of it and the sticky nav swallowed the rest. Nav and knob are `pointer-events: none` now, the handle is 14 px with `z-index: 3`; a hit test at the handle centre returns the button. The hero was rebuilt as a flex column so the copy can no longer collide with the cabinet once the doors open, and the interior rows are anchored to their rails.
- **Profile:** the About me / Settings / Backup tabs were unstyled because `.view-toggle` lived in `wardrobe.css` — moved to `globals.css`. Portrait button contrast fixed.
- **Add:** "Drop photos here" had no drop handlers. Now wired, with a drag highlight; verified by dropping a file (one draft card).
- **Mirror, last pass:** flat lay recomposed into two balanced columns with captions in flow (labels no longer sit on the garments), and the empty state is now an arched mirror frame rather than a card at the top of the page.
- `ISSUES.md`: 21 issues, all closed (ISS-01 … ISS-21).
- `README.md` written, including the production build steps for a real laptop.

## Status

Cycle 1 and cycle 2 are both closed. Every acceptance criterion is met except the production build, which by instruction runs on the user's own laptop (see `README.md`).

1. ✅ Seven routes open and work: `/`, `/wardrobe`, `/planner`, `/mirror`, `/insights`, `/add`, `/profile`.
2. ✅ Journey end to end, 25/25: setup → upload → plan week → swap → mark worn → reload → data persists.
3. ✅ Mobile 390×844: no overflow, touch rail swipe, drawers, tab bar, detail sheet.
4. ✅ Cycle 2 fixes on wardrobe, planner, mirror, landing, profile and add (see the progress log).
5. ✅ `README.md` with local production-build instructions.
6. ⏳ Left to the user: run `npm run build` on their laptop (~2 GB sandbox RAM cannot).

## If work resumes

- Dev server: `npx next dev --hostname 0.0.0.0 --port 3000`.
- Re-verify: `npx tsc --noEmit`, `npm run lint`, `npx vitest run` (22), then
  `PLAYWRIGHT_BROWSERS_PATH=/opt/playwright/browsers python3 tools/journey.py` (25 checks),
  `tools/tour.py 1440 900 desktop` (route health), `tools/mobile.py` (390×844).
- Read `ISSUES.md` before changing anything that looks like a style bug — several were real hit-target defects.

## Hand-offs

- **Designer → Developer:** design system approved in `DESIGN.md`; wardrobe room approved with notes on shoe-rack scale and drawer sliver (fixed in cycle 1).
- **Tester → Designer:** first visual report pending; see `shots/` for raw captures.
