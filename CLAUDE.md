# La Petite Pools

Marketing site for a small-pool builder in Austin, Texas. Astro, static, deployed to Netlify from GitHub.
The owner's daughter set the vision: Slim Aarons, Palm Beach, Riviera. Vintage glamour with a hip edge.

Read `docs/COPY.md`, `docs/PHOTOS.md` and look at `docs/reference/brand-board.jpg` before designing anything.

## The idea

A 1970 travel magazine that happens to sell pools. Photography does the work. Type and layout stay out of its way, and the captions are dry.

An earlier draft used flat cartoon illustrations of people, pools and parasols. It was rejected. Do not bring any of it back.

## Hard no

- Illustrated people, animals, furniture or scenery. No cartoon outlines, no hard offset shadows, no pill-shaped sticker buttons.
- Scalloped awning strips, wave dividers, water-drop icons, icon grids, identical rounded cards.
- Fade-up-on-scroll on every section. Gradient text. Glass panels.
- Stats, reviews, awards, project names, years in business or prices that nobody gave us.
- Em dashes, in copy, code or comments.

## Look

**Color.** Sampled from the brand board, used like a photograph is graded, not like a UI kit.
- Navy `#1D2A38` text and the night scenes
- Cream `#F6EFE0` paper
- Parasol blue `#88BCD7` in stripes and one full-bleed band
- Light aqua `#BEE9E8` sparingly
- Lemon `#FFD23F` for the primary action only

**Type.** Montserrat variable, self-hosted. Headlines medium weight, very large, tight tracking, sentence case, allowed to run over photographs. Captions small, italic, set close to the picture like a magazine. The script lettering lives in the logo and nowhere else.

**Layout.** Editorial. Full-bleed photographs, then generous cream margins, then a picture hung off-grid with its caption beside it. Square corners on photographs. Hairline rules. Vary the scale hard: one huge thing, then something small.

**Stripe.** The cabana stripe is the one brand pattern. Use it once at full scale, and nowhere as trim.

## Signature: the photograph that moves

The hero is a still photograph whose water is alive.
- Small hand-written WebGL fragment shader, no library. It displaces only the pool area, using a black and white mask image.
- Slow and shallow, like real water in light wind. If a visitor notices an effect instead of water, it is too strong.
- The plain `<img>` is the LCP element. The canvas initialises after load and fades in over it, pixel-aligned at every size with the same object-fit and object-position.
- Pause when offscreen or when the tab is hidden. Cap device pixel ratio at 1.5. Skip it for reduced motion, no WebGL, or a missing mask.

**Night swim.** One quiet text control crossfades the hero to the same frame after dark. Use a real button with `aria-pressed`. Load the night image on first hover, focus or press. If there is no night photo, leave the control out.

These two moments carry the motion budget. Everything else moves only in response to the visitor.

## Size picker

Redraw it as an architect's site plan: fine navy linework on cream, dimension lines, a full-size pickup in outline for scale (19 ft 4 in by 6 ft 8 in). Three sizes from `src/site.ts`. Plan outline changes size to true scale when a size is picked. Must work from the keyboard and announce the change. No people in the drawing.

## Pages

- `/` home
- `/plunge-pools-austin/`
- `/small-pool-cost-austin/`
- `/thanks/` and `404`

Home order: hero, one-paragraph statement, photo spread, size picker, how it works, questions, form.

## SEO

- One `h1` per page, unique title and description, canonical, Open Graph image cut from the hero photo.
- `HomeAndConstructionBusiness` JSON-LD on the home page using only facts in `src/site.ts`.
- Sitemap through `@astrojs/sitemap`. Leave out `/thanks/`.
- `site.live` is the single switch for `noindex`. Leave it `false` until Seb changes it.

## Performance budget

- Lighthouse mobile: 95 or higher for performance, 100 for the other categories. SEO will read lower while `live` is `false`; test once with it on, then turn it back off.
- Hero image under 200 KB on mobile. AVIF and WebP through `astro:assets`, explicit dimensions, `fetchpriority="high"` on the hero only.
- Under 15 KB of JavaScript in total. No React, no animation library.

## Accessibility

WCAG AA contrast, checked against the brightest part of the photo behind any text. Visible focus, 44 px targets, reduced motion respected, real alt text.

## Form

Netlify Forms: `data-netlify="true"`, hidden `form-name`, honeypot, posts to `/thanks/`. Fields: name, email, ZIP, size, anything odd about the yard.

## Brand rules

- Never write "Tiny Pool" or "Tiny Pools" anywhere, including alt text and meta tags. A competitor owns the trademark. Say small pool, plunge pool or cocktail pool.
- Never mention Slim Aarons on the site and never use his photographs. He is a reference only.
- Never mention or link ICF Pools. Separate brand, separate site.
- Never caption a stock or generated image as a pool La Petite built.

## Working here

- Windows and PowerShell. Do not use `npx`; use `npm run` scripts or call the package through `node`.
- `npm run dev`, `npm run build`, `npm run preview`.
- For screenshots, install `playwright` as a dev dependency and launch with `channel: 'msedge'` so no browser download is needed.
- Look at screenshots at 390, 768, 1440 and 1920 wide before calling any section finished. Fix what looks generic.
- Commit after each finished section. Do not push; Seb pushes.
