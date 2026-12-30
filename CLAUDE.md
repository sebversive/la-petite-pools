# La Petite Pools

Marketing site for a small-pool builder. Astro, static, deployed to Netlify from GitHub.
The owner's daughter set the vision: Slim Aarons, Palm Beach, Riviera. Vintage glamour with a hip edge.

- `main` is the illustrated site, described here.
- `option-photo` is the earlier photo design, frozen as Option 1. Never commit to it.

Read `docs/COPY.md` and look at `docs/reference/brand-board.jpg` before designing anything.

## No locations

No city, state or region names anywhere on the site: headline, copy, alt text, titles, descriptions, page addresses, file names or structured data.
- The headline is one of four in `src/site.ts` (`headline`): "Small pools for long afternoons" (the default), "Honey, we shrunk the pool", "We shrank the pool. Kept the party." or "Less pool. Same summer." Each has its two-line break in `Hero.astro` (`heads`), where a long one can also be set smaller (`fit`) to stay on the dark water behind the lettering at night, or keep its break on phones (`phone`). Check a new one against the night painting.
- The pages are `/plunge-pools/` and `/small-pool-cost/`.
- `city` and `region` in `src/site.ts` stay empty, and so does each builder's `serviceArea` until Seb confirms it.
- JSON-LD has no `address` and no `areaServed`.

The drawings may show the setting (live oaks, agave, stone). The words may not name it.

Two exceptions, Seb's choices:
- The middle size is called The Riviera. It names a pool, not where we work.
- The past-work page's intro says the crew built full-size pools "across Texas". Only there: not in its title, description or alt text, and nowhere else on the site.

## No alcohol

No wine, cocktails, bottles, stemmed glasses or drink jokes, in words or drawings. Drinks are lemonade.

One exception, Seb's choice: "cocktail pool" may be used as the name of a type of pool, never as a reference to a drink. Use it where it helps search, alongside "small pool" and "plunge pool": the Questions (the plunge pool answer) and the `/plunge-pools/` page when it is built.

## The idea

A 1960s resort poster that happens to sell pools, with real light moving in the water. The captions are dry.

## Hard no

- Cartoon. No outlines around shapes, hard offset shadows or pill-shaped sticker buttons. The first illustrated draft had all three. The no-outlines rule does not apply to the plan in the menu, which is a line drawing (see The menu).
- Recreating a real photograph or artwork.
- Wave dividers, water-drop icons, icon grids, identical rounded cards.
- Fade-up-on-scroll. Gradient text. Glass panels.
- Stats, reviews, awards, project names, years in business or prices that nobody gave us.
- Em dashes, in copy, code or comments.

## Look

**Illustration.** Flat gouache color, form from one light tone and one shade tone, long soft shadows, sun from the upper right. Figures are slim, elegant and stylish: wide hats, caftans, sunglasses, no faces or very simple ones. Every adult woman is drawn like 1960s fashion illustration but with natural, healthy anatomy, about 7.5 heads tall: thighs clearly fuller than calves and tapering to the knee, calves with a gentle curve, upper arms fuller than forearms, and modest, natural hips and seat that the swimsuit or caftan sits on, about as wide as her shoulders. Neither extreme: never stick-thin (thighs as narrow as calves, limbs like wire, no hips) and never heavy at the hips or seat. Children are slim and healthy by the same measures, for their ages. Hands are simple tapered shapes, never mittens or clubs, or are hidden in a natural pose (on a hat brim, round a tumbler, flat on the coping). A modest suburban back yard: the pool standing partly above the lawn, its white coping wide enough to sit on, a dog-eared cedar privacy fence, the neighbor's gable roof over it, live oaks (broad domes that droop, never flat umbrellas), agave.

**Color.** Navy `#1D2A38`, parasol blue `#88BCD7`, light aqua `#BEE9E8`, cream `#F6EFE0`. Lemon `#FFD23F` for the main button, and real lemons. Everything else is in `src/art/palette.js`, with day and night versions.

**Type.** Yellowtail for headlines, standing in for Milkshake, which needs a web license. Montserrat for the rest. Captions small and italic.

**Pattern.** Cabana stripes and the scalloped awning are on the brand board, so both are allowed.

**Photographs.** Only small square insets of pool details: waterline tile, a corner of coping, rippling light. Never a whole pool, never anything that could pass for a La Petite project. Free-license sources, credited in `docs/CREDITS.md`. The one exception is the builders' own photographs of their past larger pools, in see it in your yard and on `/past-work/`, always labeled as past work from before La Petite.

## How the art works

- `src/art/` holds the drawings as code. `npm run paint` renders them to `src/assets/art/` and must be run after any change there or in `src/scripts/pool.js`.
- `src/scripts/pool.js` is the water. Caustics are computed from the curvature of the waves. The still picture is one frame of the same shader, so the moving water starts from an exact match.
- `src/art/spec.js` is the one place for positions. The page and the painting both read it.
- One sun, upper right and a little behind. Every day shadow goes through `sun(h)` in `scenes.js`: left and a little toward us, as long as the thing is tall. `cast()` is a sun shadow and is painted by day only; `foot()` is the dark right under a thing and stays at night, when the light comes from the pool and the windows. The parasol's shade in the water (`shade` in `spec.js`) must sit where `sun()` throws it.
- The pool stands a seat's height above the lawn: its wall top 18 in up, its coping 12 in wide. `raised()` in `scenes.js` draws its coping, the near face of its wall and its shadow. The wall face has its own color, `face`, dark enough at night to keep the caption over it above 4.5:1. The Night swim row sits on that face (`--wt`, `--wh` from `Hero.astro`).
- Everything stands on something: parasols on a base, chairs on the patio or lawn and clear of the pool wall, the air bed on the water, the woman on the wall with her sandals on the grass, her hand flat on the coping, the tumbler in her fingers. Nothing floats and nothing passes through anything.
- True scale. Every painting and the story are drawn to real sizes, kept in `src/art/scale.js` (read at build time only): `real` is the size of each thing in feet, `drawn` what its drawing measures, `ft` how many units make a foot in each painting, and `fit()` the scale to draw it at. The hero, the table and the dog show The Riviera, 10 by 16 ft of water, 48 in deep, the water at a standing woman's chest. A woman is 5 ft 5 in (seated on the wall her hips are level with its top), the children 3 ft 9 in and 4 ft 4 in, Biscuit 9 in at the shoulder and 2 ft 6 in nose to tail, the air bed 6 ft by 2 ft 6 in, a round float (if one is ever drawn) 3 ft 6 in across, the parasol 8 ft across, the lounger 6 ft 6 in, the fence 6 ft, a woman's wide sun hat about 20 in across the brim (1.5 times her shoulders), its crown just over her head. One float per pool at most. New things get a real size in `scale.js` first.
- Figures and furniture in one painting share one scale. The one exception, Seb's choice: the back fence and the house over it stand about 15 ft further off and are drawn as the eye sees them there, smaller (about 2 ft 7 in of fence by the woman's ruler). Nothing else shrinks with distance.
- `tilt` in `spec.js` is how far the pool tips toward us: a depth on the ground is drawn 1/tilt as long as the same width across. The air bed and its shadow are foreshortened by it, on the page and in the water. Measure a depth by multiplying by tilt.
- The side-yard painting is seen from straight above (`tilt: 1`), like the plan, using `crown`, `rosette` and flat `lawn`.
- The water is drawn in a worker (`src/scripts/water-worker.ts`) on an OffscreenCanvas, so its GPU work never blocks the page; `src/scripts/water.ts` only keeps time and sends frames. It starts in idle time after load (the plan's water only once the plan is on screen), runs at 30 frames a second, caps device pixel ratio at 1.5, and stops offscreen or in a hidden tab. Reduced motion, save-data, under 4 GB of device memory, no OffscreenCanvas WebGL or a missing mask shows the still painting.
- Night swim is a real button with `aria-pressed`. Night files load on first hover, focus or press. The night painting goes under the live water, never over it, or the water stops moving after dark.
- At night the water behind the lettering stays dark (`words` in `spec.js`). Re-measure contrast over moving water if the text moves.

## Biscuit story

A scroll-driven three.js sequence after the spread: Biscuit goes in, in seven scenes with captions. `src/components/Biscuit.astro` is the section and its loader; `src/scripts/biscuit/` is the scene. `story.on` in `src/site.ts` switches it off. The camera follows him down through the surface and back up, one continuous move.
- Seb asked for dark outlines on Biscuit, and only on Biscuit. Nothing else in the story gets one.
- Unlit paint with light and shadows baked in, one sun matching `sun(h)`, daylight even on the night page. Under 150 draw calls (it uses at most 66, in the last scene), pixel ratio 1, stops offscreen, pauses the hero water (`lp:hush`) while it draws.
- three.js arrives as one bundle by address, only as the section comes near, so it stays outside the 20 KB budget. The loader in the page is about 350 bytes.
- Reduced motion, save-data or no WebGL get a still of each scene with its caption. The stills are rendered from the 3D scene: run `node scripts/stills.mjs <dev or preview url>` after any change to the story. A scene marked `tall` in `plan.ts` (the first and the last) is framed differently for a phone held upright, so it also gets a tall still that screens under 700 px show instead.
- On a phone held upright the float is seen from higher and further round to the west (`FLOAT_TALL` in `story.ts`), so Biscuit, the whole air bed and her face under the hat stay in frame at 360 to 430 wide until he gets up, as on a wide screen. A key marked `phone` in the camera track is used only by tall screens, so the wide camera path never changes with it. A key marked `wide` is the reverse, used only by wider screens, so the tall framing never changes with it: one keeps the children's heads and hats in frame on the way down to the hug. A phone held sideways uses the wide framing.
- Story units are feet. The pool is 16 by 10 by 4 (`POOL`). The woman, the children and Biscuit are modeled small and drawn at their real heights by a root scale (`SIZE` in `swimmer.ts` and `dog.ts`, `TALL` in `child.ts`); the story converts between their own space and the world through it, so change one and check the hat, the hug and scene 7.
- Asleep on the air bed, her hat rests on her face: it is fixed to her head at `HAT_FACE` in `swimmer.ts`, touching her face and slightly tilted, so it rises and falls with her and the bed. The soft shade under the brim is drawn by the paint itself (`hatShade` in `paint.ts`, fed `uHat` and `uHatN` from `run.ts`), only while the hat is on her face. When she slides off it rides her face to the water, comes off where her face meets the surface (`hatOff` in `story.ts`) and stays on the surface, drifting to `TAKE`, where she takes it by the brim from underneath in scene 4 (`fingertip()` aims her real fingertip) and puts it back on.
- Contacts are fitted, not eyeballed: Biscuit's `sit` pose puts his rump and all four paws on what he sits on (the coping and the deck); the child in the dress crouches higher (`hipY`) so her hem rests on the deck; the children's hands touch him; the chin rests on her hands in scene 7. The bed drifts west, then north, so it is clear of her when she surfaces. Check any change with close views through `window.__story.view`.
- The garden matches the paintings: the lawn at `LAWN`, a seat's height under the coping; a cedar sun deck along the east side at `DECK`, from the north fence to her house; the privacy fence on the north, west and east sides, with no gate; her house across the south side, out of sight behind the lens until scene 6, its back door at `DOOR`, at the end of the deck, where her children run out. They are hers: her skin and her navy hair. They run straight up the deck, never closer than 4 ft to the coping, between the parasol and the empty lounger, which stands along the east fence (`LOUNGER` in `world.ts`) to leave them the way clear; their run takes about as long as Biscuit's trot ahead of them and his spin. The parasol's shade falls west, on the coping and the water, as `sun()` throws it; the lounger is in the east fence's shade. The paint treats only what is inside the pool and below the waterline as under water.
- `?story-p=0.3` holds a moment; `window.__story` is for the test scripts: `hold(p, t)` holds a moment and a time of the idle bob, `view({ pos, tgt, fov })` looks from anywhere in feet (`null` goes back to the story's camera).

## The menu

The size picker. A top-down plan of the yard, drawn in fine navy line on cream like an architect's site plan, with dimension lines: the chosen pool to true scale, filled with the same moving water, beside a full-size pickup in outline (19 ft 4 in by 6 ft 8 in). No people in the drawing. Three sizes from `src/site.ts`, measured as water, not to the outside walls. Each shows its "from" price, with the service area note under them; the chosen one shows its depth (48 inches), gallons and how many people. Then the add-ons and the financing line with its "See your monthly payment" button (outlined, not lemon). Must work from the keyboard and announce the change, price included.

## See it in your yard

Directly under the menu (`SeeIt.astro`). Five postcards in this order: The Trempette, The Riviera, The Grande Petite, the sun deck, the bench seating. Each names its size; one line under the row says they are concept renders drawn to scale and that no La Petite pools are built yet. Then up to four photographs of the builders' past larger pools, each a link to `/past-work/` (no larger view on the home page), the trust line ("We used to build really big pools. We went on a diet.") and the link to `/past-work/`. The trust line appears only here.
- Files: `src/assets/renders/` holds `trempette`, `riviera`, `grande-petite`, `sun-deck` and `bench` (jpg, png, webp or avif); `src/assets/past-work/` holds the photographs, shown in name order. `src/gallery.ts` picks each file up, or its PLACEHOLDER drawing from `src/assets/placeholders/` until it arrives. The placeholders are top-down drawings at true scale, from `src/art/placeholders.js`, painted by `node scripts/paint.mjs stand`.
- Alt text is in `gallery.ts`. When a real render arrives, check its alt says what the render shows and that it is a concept. When the photographs arrive, write one honest line for each in `pastAlt`, without naming a place or the builders' earlier company.
- `Postcard.astro` is one picture: a plain link to its largest image file (the last WebP in the dialog's set). Where dialogs work, a 199-byte script opens a native `<dialog>` with the whole picture and its caption instead; with no script, or in a browser without dialogs, the link opens the file. Ctrl, Cmd or Shift with a click still opens the file. Escape, the Close button and a tap outside close the dialog; focus stays inside and returns to the picture after. The large picture loads only when opened. `card` frames it as a postcard (the renders); past work is unframed. `href` makes the picture a link there with no dialog (the home page's past-work row).
- Why a script and not `commandfor`: a no-script button cannot fall back to a link. Chromium does nothing for a `commandfor` button inside a form unless it is `type="button"`, which never submits, and a button inside a link is invalid.
- Wide screens: an even row of five. At 900 px and under, a row that scrolls and snaps one postcard at a time, with Previous and Next (a 177-byte script) and arrow keys.

## Placeholders

Facts from the call that nobody has confirmed yet stay visible as placeholders, all set in `src/site.ts`: prices (`from: null` shows From $XX,XXX), add-ons (`addOnsConfirmed`) and the financing link (`null` links to `#placeholder-...`). The pictures count too: any of the five renders missing from `src/assets/renders/`, or fewer than three photographs in `src/assets/past-work/`. The build throws if `site.live` is true while any is left, and names each one. Builder name, phone and service area live in `builders`, so a second builder can be added later; build only the first.

## Pages

- `/` home
- `/plunge-pools/`
- `/small-pool-cost/`
- `/past-work/`: every photograph in `src/assets/past-work/`, two across while there are four or fewer
- `/thanks/` and `404`

Home order: hero, the menu, see it in your yard, the speed band, the spread of paintings with captions, the Biscuit story, how it works (four steps), questions, form.

Below 700 px the header nav becomes a panel behind a menu button: a real button with `aria-expanded`, focus kept inside while open, closed by Escape, a link tap or a tap outside.

## SEO

- One `h1` per page, unique title and description, canonical, Open Graph image cut from the hero painting.
- `HomeAndConstructionBusiness` JSON-LD on the home page using only facts in `src/site.ts`.
- Sitemap through `@astrojs/sitemap`. Leave out `/thanks/`.
- `site.live` is the single switch for `noindex`. Leave it `false` until Seb changes it. While it is false:
  - every page has `<meta name="robots" content="noindex, nofollow">` (`Base.astro`; `/thanks/` and 404 keep it after launch too);
  - the build adds `X-Robots-Tag: noindex, nofollow` on `/*` to `_headers`, and drops it once `live` is true;
  - `robots.txt` allows everything (crawlers must reach a page to read its noindex) and names the sitemap only once `live` is true.
- `robots.txt` and the built `_headers` are written by `src/integrations/search.ts`. Do not add a robots file to `public/` or a robots header to `public/_headers`.

## Performance budget

- Lighthouse mobile: 95 or higher for performance, 100 for the other categories. SEO will read lower while `live` is `false`; test once with it on, then turn it back off.
- Hero image under 200 KB on mobile. AVIF and WebP through `astro:assets`, explicit dimensions, `fetchpriority="high"` on the hero only.
- Under 20 KB of JavaScript in total (Seb raised it from 15 KB). No React, no animation library. The home page is at 15,174 bytes, counting the water and its worker. Lighthouse mobile performance at 95 or above is the hard requirement, not the byte count: do not shorten working code just to save bytes.
- LCP under 2.5 s, TBT under 200 ms, CLS exactly 0. Measure with three Lighthouse mobile runs on the production build and report the median; this machine is noisy, so one run proves nothing.

## Speed, as built

- The still hero painting is the LCP element, preloaded from the head of the home page (`HeroPreload.astro`) from the same image sets as the picture (`src/scripts/scene-sets.ts`). Change one, the other follows.
- Nothing reads layout in JavaScript at load. The hero lettering and the plan are sized in viewport units, not container queries.
- Sections below the hero use `content-visibility: auto`, each with its own size estimate at the end of its component. The estimate is the content height without padding. If a section's layout changes, re-measure and refit it.
- In-page links glide through `src/scripts/glide.ts`, which re-aims every frame because sections settle their heights on the way.
- The hero headline's letters are cut from Yellowtail by `npm run fonts` into `src/assets/fonts/` and ride inside the CSS. It cuts the letters of every headline in `src/site.ts`, so switching needs nothing else; run it again whenever one changes.
- The hero lettering is sized from the window's width, and shrinks (by a third at most) in a window short for its width, so the headline, the line under it and the button show without scrolling on a laptop. Check 1366 by 768 and 1440 by 900 screens with the browser's own bars counted: windows of about 1366 by 610 to 660 and 1440 by 720 to 790.
- Every other font swaps in over Arial stretched to its width (fallback faces at the top of `src/styles.css`). Anything right-aligned or centered that holds text above the fold needs a fixed width, or it moves at the swap.

## Accessibility

WCAG AA contrast, checked against the brightest part of the picture behind any text. Visible focus, 44 px targets, reduced motion respected, real alt text.

## Form

Netlify Forms: `data-netlify="true"`, hidden `form-name`, honeypot, posts to `/thanks/`. Fields: name, email, phone (required, ten digits; a message under it when it is missing or wrong, shown by `:user-invalid` with no script), ZIP, size, financing interest (yes or no), add-ons of interest (`addons[]`).

## Brand rules

- Never write "Tiny Pool" or "Tiny Pools" anywhere, including alt text and meta tags. A competitor owns the trademark. Say small pool, plunge pool or cocktail pool (the pool, never the drink: see No alcohol).
- Never mention Slim Aarons on the site and never use his photographs. He is a reference only.
- Past work: the page may show the builders' past larger pools as proof of experience. Never name ICF Pools and never link icf-pools.com, on that page or anywhere.
- Every pool is 48 inches deep (`DEPTH`) and stands partly above ground. Never call one in-ground, and never promise a deeper end.
- Never caption a stock photograph or an illustration as a pool La Petite built.

## Working here

- Windows and PowerShell. Do not use `npx`; use `npm run` scripts or call the package through `node`.
- `npm run dev`, `npm run build`, `npm run preview`.
- For screenshots, install `playwright` as a dev dependency and launch with `channel: 'msedge'` so no browser download is needed.
- Look at screenshots at 390, 768, 1440 and 1920 wide before calling any section finished. Fix what looks generic.
- Commit after each finished section. Do not push; Seb pushes.
