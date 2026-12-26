# La Petite Pools

Marketing site for a small-pool builder. Astro, static, deployed to Netlify from GitHub.
The owner's daughter set the vision: Slim Aarons, Palm Beach, Riviera. Vintage glamour with a hip edge.

- `main` is the illustrated site, described here.
- `option-photo` is the earlier photo design, frozen as Option 1. Never commit to it.

Read `docs/COPY.md` and look at `docs/reference/brand-board.jpg` before designing anything.

## No locations

No city, state or region names anywhere on the site: headline, copy, alt text, titles, descriptions, page addresses, file names or structured data.
- The headline is "Small pools for long afternoons".
- The pages are `/plunge-pools/` and `/small-pool-cost/`.
- `city` and `region` in `src/site.ts` stay empty.
- JSON-LD has no `address` and no `areaServed`.

The drawings may show the setting (limestone, live oaks, agave). The words may not name it.

## The idea

A 1960s resort poster that happens to sell pools, with real light moving in the water. The captions are dry.

## Hard no

- Cartoon. No outlines around shapes, hard offset shadows or pill-shaped sticker buttons. The first illustrated draft had all three.
- Recreating a real photograph or artwork.
- Wave dividers, water-drop icons, icon grids, identical rounded cards.
- Fade-up-on-scroll. Gradient text. Glass panels.
- Stats, reviews, awards, project names, years in business or prices that nobody gave us.
- Em dashes, in copy, code or comments.

## Look

**Illustration.** Flat gouache color, form from one light tone and one shade tone, long soft shadows, sun from the upper right. Figures are tall, slim and stylish: wide hats, caftans, sunglasses, no faces or very simple ones. Low white modernist house, limestone, live oaks (broad domes that droop, never flat umbrellas), agave.

**Color.** Navy `#1D2A38`, parasol blue `#88BCD7`, light aqua `#BEE9E8`, cream `#F6EFE0`. Lemon `#FFD23F` for the main button, and real lemons. Everything else is in `src/art/palette.js`, with day and night versions.

**Type.** Yellowtail for headlines, standing in for Milkshake, which needs a web license. Montserrat for the rest. Captions small and italic.

**Pattern.** Cabana stripes and the scalloped awning are on the brand board, so both are allowed.

**Photographs.** Only small square insets of pool details: waterline tile, a corner of coping, rippling light. Never a whole pool, never anything that could pass for a La Petite project. Free-license sources, credited in `docs/CREDITS.md`.

## How the art works

- `src/art/` holds the drawings as code. `npm run paint` renders them to `src/assets/art/` and must be run after any change there or in `src/scripts/pool.js`.
- `src/scripts/pool.js` is the water. Caustics are computed from the curvature of the waves. The still picture is one frame of the same shader, so the moving water starts from an exact match.
- `src/art/spec.js` is the one place for positions. The page and the painting both read it.
- The water starts after load, runs at 30 frames a second, caps device pixel ratio at 1.5, and stops offscreen or in a hidden tab. Reduced motion, no WebGL or a missing mask shows the still painting.
- Night swim is a real button with `aria-pressed`. Night files load on first hover, focus or press.
- At night the water behind the lettering stays dark (`words` in `spec.js`). Re-measure contrast over moving water if the text moves.

## Size picker

A plan of the yard with the chosen pool drawn to true scale beside a full-size pickup (19 ft 4 in by 6 ft 8 in), in the same style as the hero. Three sizes from `src/site.ts`. Must work from the keyboard and announce the change.

## Pages

- `/` home
- `/plunge-pools/`
- `/small-pool-cost/`
- `/thanks/` and `404`

Home order: hero, size picker, scenes with captions, how it works, questions, form.

## SEO

- One `h1` per page, unique title and description, canonical, Open Graph image cut from the hero painting.
- `HomeAndConstructionBusiness` JSON-LD on the home page using only facts in `src/site.ts`.
- Sitemap through `@astrojs/sitemap`. Leave out `/thanks/`.
- `site.live` is the single switch for `noindex`. Leave it `false` until Seb changes it.

## Performance budget

- Lighthouse mobile: 95 or higher for performance, 100 for the other categories. SEO will read lower while `live` is `false`; test once with it on, then turn it back off.
- Hero image under 200 KB on mobile. AVIF and WebP through `astro:assets`, explicit dimensions, `fetchpriority="high"` on the hero only.
- Under 15 KB of JavaScript in total. No React, no animation library.

## Accessibility

WCAG AA contrast, checked against the brightest part of the picture behind any text. Visible focus, 44 px targets, reduced motion respected, real alt text.

## Form

Netlify Forms: `data-netlify="true"`, hidden `form-name`, honeypot, posts to `/thanks/`. Fields: name, email, ZIP, size, anything odd about the yard.

## Brand rules

- Never write "Tiny Pool" or "Tiny Pools" anywhere, including alt text and meta tags. A competitor owns the trademark. Say small pool, plunge pool or cocktail pool.
- Never mention Slim Aarons on the site and never use his photographs. He is a reference only.
- Never mention or link ICF Pools. Separate brand, separate site.
- Never caption a stock photograph or an illustration as a pool La Petite built.

## Working here

- Windows and PowerShell. Do not use `npx`; use `npm run` scripts or call the package through `node`.
- `npm run dev`, `npm run build`, `npm run preview`.
- For screenshots, install `playwright` as a dev dependency and launch with `channel: 'msedge'` so no browser download is needed.
- Look at screenshots at 390, 768, 1440 and 1920 wide before calling any section finished. Fix what looks generic.
- Commit after each finished section. Do not push; Seb pushes.
