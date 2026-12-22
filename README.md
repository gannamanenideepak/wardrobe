# Almirah

A wardrobe you can actually see, and a week of outfits planned from what you already own.

Almirah is a local-first wardrobe and outfit planner. Your clothes live in a warm walnut cabinet on screen — knits folded on shelves, trousers on clip hangers, shoes on a rack with their names on the front. From there you get a seven-day plan you can swap, shuffle, mark worn and dress from in the morning.

No account, no subscription, no shopping links, no uploads. Everything stays in your browser's own database (IndexedDB) on the device you open it on.

---

## What it does

| Screen | What you get |
|---|---|
| **Landing** | A cabinet that opens when you turn its brass handle, then three short chapters about what the app does and does not do. "Try with a demo wardrobe" fills it with 36 made-for-this-app garments so you can look around before adding your own. |
| **Wardrobe** | The whole wardrobe as a room: hanging rail with wooden hangers that sway as you scroll, a clip-hanger rail for trousers and skirts, folded shelves, a drawer stack for accessories, a labelled shoe rack. Search dims what doesn't match, list view gives you the spreadsheet, tapping a piece opens its card (fabric, colours, formality, warmth, wear count, favourite, laundry). |
| **Add clothes** | Drag and drop, file picker or camera, up to 30 at a time. Photos are resized and compressed in the browser, dominant colours are read from them, and an optional offline edge cut-out removes a plain background without any model download. Then confirm the details once for a whole batch. |
| **Week** | Seven day cards with an occasion and the local weather. "Plan my week" scores combinations of your own pieces; every card explains itself in one honest line. Lock a day, shuffle one piece, swap any slot for an alternative, mark a day worn, save it as a favourite look. |
| **Mirror** | The day's pieces laid out as a flat lay with the colour story and the "why" beside it. It says plainly that it is not a virtual try-on. |
| **Insights** | Wear frequency, what has not been worn, the colour spread of your wardrobe, the basics you are missing, and your saved looks. No shopping links anywhere. |
| **You** | An eight-step dressing-table wizard (skippable, editable later), an optional portrait that becomes a soft particle drawing, day/night theme, the weights behind the outfit engine, JSON backup export/import and data reset. |

Keyboard: `Enter`/`Space` on cards, `Escape` closes every dialog, focus is visible throughout, and every screen works at 390 px wide.

---

## Run it on your own laptop

You need **Node.js 20 or newer** (22 LTS recommended) and npm. Check with `node -v`.

### 1. Get the code and install

```bash
cd almirah            # the folder containing package.json
npm ci                # exact versions from package-lock.json
```

`npm ci` is deliberate: every dependency is pinned, so this installs the same tree that was tested. If you only have `npm install` habits, use `npm ci` anyway — it is faster and reproducible.

### 2. Development server

```bash
npm run dev
```

Open <http://localhost:3000>. The dev server binds to `0.0.0.0` so you can also open it from your phone on the same Wi-Fi (`http://<your-laptop-ip>:3000`).

### 3. Production build (the real test)

```bash
npm run build         # compiles and optimises; expect ~40–60 s on a normal laptop
npm start             # serves the production build on http://localhost:3000
```

`npm start` is a production server: pages are pre-rendered, the JS is minified, and it is noticeably faster than `npm run dev`. Use `PORT=4000 npm start` if 3000 is busy.

> **Note on this project's history:** the build was never run inside the development sandbox this app was written in — that machine has about 2 GB of RAM and Turbopack's workers get OOM-killed there. Type checking, linting, the unit tests and all browser tests were run there; the production build is the step you run on your own machine. If `npm run build` ever complains about memory on a small laptop, `NODE_OPTIONS=--max-old-space-size=4096 npm run build` usually settles it.

### 4. Checks

```bash
npm run typecheck     # tsc --noEmit
npm run lint          # eslint
npm test              # vitest run — 22 unit tests on the outfit engine
```

Run them one at a time on a small machine; each is comfortable on its own.

---

## Where your data lives

- **IndexedDB**, database `almirah`, in the browser you use. Photos are stored as compressed blobs inside it — they never leave the device.
- **Export**: *You → Backup → Export* writes one `almirah-backup-YYYY-MM-DD.json` file (photos included as data URLs). Keep it somewhere you trust; it is the only copy that survives clearing browser data.
- **Import**: the same panel restores a backup, merging pieces by id.
- **Reset**: wipes the local database after a confirmation.
- No analytics, no cookies beyond what Next.js itself needs, no third-party scripts at runtime. Weather is the one network call — Open-Meteo, by city name only, and the app works fine if you leave it blank.
- Other browsers or a private window are separate wardrobes. That is a feature, not a bug, but it is worth knowing before you clear site data.

---

## How the outfit engine decides

`lib/outfit-engine.ts` is plain TypeScript with no React in it, which is why it is the part with unit tests. It scores top/bottom/shoe combinations on nine weighted signals:

| Signal | Weight | What it means |
|---|---|---|
| colour | 1.5 | Do the pieces read as one outfit (shared family, complementary, neutral anchor)? |
| formality | 1.4 | Distance from the day's target formality (occasion + weather adjusted) |
| comfort | 1.2 | Fabric weight and warmth against the day's temperature |
| novelty | 0.9 | Recently worn pieces lose points, so the week varies |
| pattern | 0.9 | One pattern per outfit unless the pieces are quiet |
| favourite | 0.8 | A light nudge towards pieces you marked as favourites |
| personality | 0.7 | Your dressing-style answers from onboarding |
| fit | 0.6 | Fit tags that suit the occasion |
| undertone | 0.4 | Warm/cool harmony between adjacent pieces |

Score is the weighted total divided by the ceiling for that occasion, multiplied by a completeness factor, then scaled to 100. Trousers are capped at twice a week and shoes are kept varied, so a plan doesn't collapse into the same three pieces. `learnFromFeedback()` clamps your feedback weights between 0.2 and 3.0 so one bad Tuesday cannot wreck the model. The engine shortlists the best five tops, four bottoms, four shoes and three layers before combining — that is what keeps a seven-day plan under a second on a 36-piece wardrobe.

---

## Project shape

```
app/                 seven routes: /, /wardrobe, /planner, /mirror, /insights, /add, /profile
components/          landing, wardrobe, planner, mirror, insights, add, profile + shared UI
lib/                 types, db (Dexie), store (Zustand), outfit-engine, planner, weather, image, backup, demo
scripts/             generate-demo.mjs — draws the 36 SVG demo garments into public/demo/
tests/               outfit-engine.test.ts (22 tests)
tools/               Playwright harnesses: tour.py, journey.py (25 checks), mobile.py, wardrobe_cycles.py
shots/               screenshots from the review passes
DESIGN.md            design system, motion, component rules, approved direction
ISSUES.md            tester → designer → developer issue log with severities and status
TASKS.md             build board and progress log
role-reports/        what each role did and handed on
```

The demo wardrobe is generated, not photographed: `node scripts/generate-demo.mjs` redraws every garment SVG from a palette table. Nothing is licensed from anywhere, and you can edit a garment by editing its numbers.

---

## Stack

Next.js 16 (App Router) · React 19 · TypeScript 5.9 · Tailwind CSS 4 · GSAP 3.15 (door timeline, parallax, gooey button) · Lenis (smooth scroll on the landing page only) · Zustand 5 (UI state, mirrored into Dexie) · Dexie 4 (IndexedDB) · Vitest 3.

Two deliberate omissions, both recorded in `DESIGN.md`: **Vanta.js** was dropped because its WebGL fog cost more than the landing page gained, and **`@imgly/background-removal`** was not used because of its licence and its ~40 MB model download — `lib/image.ts` `softCutout()` is a small offline edge method instead, and you can always keep the original photo.

---

## Known limitations

- The Mirror is a flat lay, not a try-on. It tells you so.
- The soft cut-out works best on plain, light backgrounds; busy backgrounds keep a fringe. Keep the original if in doubt.
- Weather needs a city name and an internet connection; the planner falls back to seasonal defaults offline.
- One device, one wardrobe. Backups are how you move it.
- Verified in Chromium (desktop 1440/768/360 and mobile 390×844, touch). Safari and Firefox are expected to work — IndexedDB, canvas and CSS custom properties are all standard — but were not part of the test pass.
