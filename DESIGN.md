# Almirah — Designer / design system

## Role log
- **Designer lead:** Establish a warm, private, physical wardrobe language; no catalogue or commerce language.
- **Developer lead:** Build from these rules; practical deviations require a recorded Designer decision.
- **Tester lead:** Report screen, reproduction steps, expected/actual result and severity to this file and ISSUES.md.
- Sub-agents are played separately in this workspace because real sub-agent creation is unavailable. Reports are kept in `role-reports/`.

## Design brief
Almirah is a personal digital wardrobe, not a store. The interface should feel like entering a quiet walk-in closet: dark walnut, aged brass, cream silk light, soft fabric shadows and tactile drawers. The primary view is a spatial wardrobe with rails, shelves and drawers; it is never a product grid.

## Colour
Use CSS custom properties in both themes.

Day:
- `--room`: #eee7dc (warm plaster)
- `--surface`: #f8f3eb (cream paper)
- `--surface-raised`: #fffaf2
- `--ink`: #302820 (espresso)
- `--muted`: #786b5e
- `--walnut`: #3b241b
- `--walnut-deep`: #21140f
- `--walnut-light`: #6b4430
- `--brass`: #b58a4a
- `--brass-light`: #e0bc78
- `--sage`: #667561
- `--rose`: #a96f68
- `--line`: rgba(59,36,27,.16)

Night:
- `--room`: #171311
- `--surface`: #241b17
- `--surface-raised`: #30231d
- `--ink`: #f4e9d8
- `--muted`: #b7a795
- `--walnut`: #2c1b15
- `--walnut-deep`: #100b09
- `--walnut-light`: #51332a
- `--brass`: #c39a58
- `--brass-light`: #e7c584
- `--sage`: #9cab91
- `--rose`: #d09a8e
- `--line`: rgba(244,233,216,.15)

Text contrast must meet WCAG AA for body copy and controls. Accent colours are for small marks and swatches, never the sole carrier of meaning.

## Type
- Headings: `Cormorant Garamond`, Georgia, serif; elegant, editorial, generous line-height.
- Body/UI: `Inter`, ui-sans-serif, system-ui, sans-serif; 14–16px base, 1.55 line-height.
- Micro labels: uppercase, 11px, letter-spacing .16em.
- No external font request is required for core operation; system fallbacks keep offline use intact.

## Space and shape
- 4px spacing base; screen gutters 20px mobile / 40px desktop.
- Radii: controls 10px, cards 16px, large wardrobe 24px; avoid excessive pill shapes.
- Borders are 1px warm translucent lines, not heavy outlines.
- Buttons have a clear 44px minimum touch target.

## Texture, light and depth
- Walnut is built with layered CSS gradients and an inline SVG noise texture; no external image dependency.
- Brass rails use linear gradients, fine highlights and a soft floor shadow.
- Hangers are drawn wooden shapes with a brass hook. Garments sit below the hanger with a realistic contact shadow.
- Shelves and drawers have inset shadows, visible edges and a warm interior light.
- Motion is weighty, not bouncy: door 900ms, drawer 360ms, hanger sway 1.8s subtle.
- Sound-free feedback: colour, pressed scale, focus ring, status text and motion only.

## Motion and feedback
- Respect `prefers-reduced-motion`: replace transforms with 120–180ms opacity fades.
- Hover: garment lifts 4px and neighbours slide apart. Pressed: 0.98 scale.
- Loading: labelled progress plus an ASCII clothing-rail animation in the upload flow.
- Empty: a useful invitation and a working action, never a blank panel.
- Error: plain language, preserve entered work and offer retry.

## Screens / states
1. **Landing:** closed double-door wardrobe, mouse/tilt parallax, weighted handle opening, interior light and camera move. Three scroll chapters: add clothes, tell us about you, get your week. Primary actions: Set up my wardrobe; Try with a demo wardrobe.
2. **About me:** dressing table and mirror; one question group per step, progress/back/skip, neutral respectful language, editable later.
3. **Add clothes:** multi-file/camera input, optional local background removal with skip, compression, dominant colour detection, review and bulk edit, clean/laundry/retired status.
4. **Wardrobe:** separate hanging rail, clip-hanger trousers, folded shelves, accessory drawers and shoe rack. Search/filter dims or slides nonmatches. Horizontal touch scrolling, lazy images and an accessible list toggle. Item detail/edit/style actions.
5. **Week:** seven valet/hanger day cards, occasion/weather, lock, shuffle, manual swap, worn, favourite look and honest reason.
6. **Mirror:** mannequin-style flat lay of selected pieces; explicitly not a real virtual try-on. Saved favourite looks use an image accordion.
7. **Insights:** wear frequency, unused clothes, colour spread and missing basics; no shopping links.
8. **Profile/settings:** editable profile, photo/particle portrait when supplied, day/night, backup export/import and data controls.

## Component rules
- Local `Button`, `Icon`, `Modal`, `EmptyState`, `Field` primitives are the accessible restyled interface pieces. React Bits, Kokonut UI and Watermelon UI are component collections rather than a single drop-in dependency; after documentation review, local primitives avoid an unresolved integration and are recorded as a deliberate replacement.
- No prices, cart, buy buttons, shopping links or product-grid main view.
- All photography and profile data remain in IndexedDB; optional background removal never uploads the photo.

## Approved visual direction
Warm walnut + cream + brass, editorial serif, tactile spatial composition. Avoid generic dashboard cards, purple gradients, shop badges and stock-ecommerce layouts.

## Effects: kept, and dropped

| Effect | Verdict | Why |
|---|---|---|
| GSAP door timeline on the landing hero | Kept | It is the brand: a real cabinet with two doors that swing on their hinges, an interior light that comes up, and pieces that rise into place. `power3.inOut`, 1.6 s, hinges on the outer edges. |
| Pointer parallax on the scene | Kept, damped | ±4° rotation, ease `power2.out`, disabled for touch and `prefers-reduced-motion`. Enough to feel like an object in a room, not enough to make the marks move while you aim at them. |
| Hanger sway on scroll (`--sway`) | Kept | The rail pieces rotate with scroll through a custom property, which leaves `transform` free for the hover lift (`rotate(var(--sway)) translateY(-3px)`). Writing the transform inline was the bug that killed the lift. |
| Lenis smooth scroll | Kept on the landing page only | Wire it to the landing chapters; keep native scrolling in the app, where it interferes with rail swipe and dialogs. |
| Gooey "Plan my week" button | Kept | Blur + contrast on a pseudo-element, released on click. One flourish on the screen where waiting is the point. |
| Vanta.js WebGL fog | **Dropped** | A full WebGL loop for a hint of depth; it cost frames on integrated graphics and fought the door timeline for the main thread. A CSS radial gradient plus the interior light does the same job for nothing. |
| Chasing "React Bits" effects | **Dropped** | Decorative motion that does not serve any of the eight screens; the door timeline already carries the brand moment. |
| Background removal model (`@imgly/background-removal`) | **Replaced** | Licence and a ~40 MB model download for an optional nicety. `lib/image.ts` `softCutout()` is a small offline edge method; the original photo is always kept. |

## Cycle 2 design notes

- **Hit targets are design, not testing.** The door handle looked fine and was unclickable: a decorative knob sat above it and a fixed header covered the rest. Every decorative layer now carries `pointer-events: none`, and the handle is a 14 px brass bar with `z-index: 3`.
- **The cabinet interior is composed, not stacked.** Three rows anchored at 12 %, 43 % and 71 % of the interior, each drawing its own rail line and hanging pieces beneath it, so nothing floats between shelves.
- **Copy never sits on the object.** The hero is a flex column — scene, copy, cue — with the scene capped so the CTAs stay above the fold once the doors open.
- **Reasons are written, not generated.** One colour line, one occasion note, at most one extra note. A planner that says the same thing seven times is a planner nobody reads.
- **Light garments need a halo.** Ivory on cream is invisible; every flat-lay piece gets a soft ivory shadow behind it, and an empty slot gets a chip instead of a hole.
- **A flat lay reads as an outfit when it is balanced.** Two columns, top over bottom and extra over shoes, each piece labelled beneath it, the person reduced to a 10 % ghost behind. Captions never sit on garments.
- **Empty states belong to their screen.** An empty Mirror is an empty frame — an arched mirror with the invitation inside it — not a notification card pinned to the top of the page.
- **Shared UI lives in globals.** `.view-toggle` was stuck in `wardrobe.css`, so the profile tabs rendered as run-together text. Any primitive used on more than one route belongs in `globals.css`.
