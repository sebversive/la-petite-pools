import { readdirSync } from 'node:fs';

// One place for every fact that changes after the first call.
// Anything the client has not confirmed is null (or listed under CONFIRM) and shows on the page plainly as a
// placeholder. The build refuses to go live while any placeholder is left (see the end of this file).
export const site = {
  name: 'La Petite Pools',
  // Placeholder. Swap in the real domain before launch.
  url: 'https://www.lapetitepools.com',
  // Left empty on purpose: the site names no city, state or region.
  city: '',
  region: '',
  // Flip to true at launch. While false, every page is noindex twice over (a robots meta tag and an X-Robots-Tag
  // header on every path) and robots.txt does not name the sitemap.
  live: false,
};

// The hero headline: pick one by its key. All four are cut into the hero font (npm run fonts), and each has its
// two-line break in Hero.astro, so switching needs no other change.
export const headlines = {
  afternoons: 'Small pools for long afternoons',
  shrunk: 'Honey, we shrunk the pool',
  party: 'We shrank the pool. Kept the party.',
  summer: 'Less pool. Same summer.',
} as const;
export const headline: keyof typeof headlines = 'afternoons';

// The builder behind the site. One for now, shaped so a second builder with its own name, phone and service
// area could be added later as another entry. Not built yet.
export const builders = [
  {
    id: 'main',
    name: 'La Petite Pools',
    phone: null as string | null,       // PLACEHOLDER: shown nowhere until it is filled in
    serviceArea: null as string | null, // PLACEHOLDER: never shown while the no-locations rule stands
  },
];
export const builder = builders[0];

// The pool, from the call: partly above grade, with a raised wall all round that doubles as seating, like a
// backyard water feature. Sizes are the water you swim in, not the outside of the walls.
export const DEPTH = 48; // inches, every size
const gallons = (w: number, h: number) => (Math.round((w * h * (DEPTH / 12) * 7.48) / 100) * 100).toLocaleString('en-US');

// from: the starting price in dollars. PLACEHOLDER until the client gives figures; the page shows "From $XX,XXX".
// seats: CONFIRM, drafted by us.
export const sizes = [
  { id: 'trempette', name: 'The Trempette', w: 12, h: 8, seats: 'Two to four', gallons: gallons(12, 8), from: null as number | null,
    line: 'French for a quick dip. For the side yard, the courtyard, or the strip behind the garage you gave up on.' },
  { id: 'riviera', name: 'The Riviera', w: 16, h: 10, seats: 'Four to six', gallons: gallons(16, 10), from: null as number | null,
    line: 'Room for a bench along one side and everyone you actually like. Still shorter than the truck.' },
  { id: 'grande', name: 'The Grande Petite', w: 20, h: 12, seats: 'Six to eight', gallons: gallons(20, 12), from: null as number | null,
    line: 'As big as petite gets. Long enough to float on your back and forget which end you started from.' },
];
export const priceNote = 'Intro pricing applies within our service area.';

// CONFIRM: named on the call, not yet confirmed.
export const addOns = [
  { id: 'deck', name: 'Sun deck' },
  { id: 'steps', name: 'Steps' },
  { id: 'bench', name: 'Bench seating' },
  { id: 'umbrella', name: 'Striped umbrella' },
];
export const addOnsConfirmed = false;

// How fast, and how many: about ten working days from dig to water, about two pools a month.
export const pace = { water: 'Water in about ten working days.', slots: 'We build two a month. 2027 slots are limited.' };

// Financing through a lender with soft credit checks. PLACEHOLDER link until the lender gives one.
export const financing = { url: null as string | null };
// The past-work page the trust line links to.
export const pastWork = { url: '/past-work/' as string | null };
// The concept renders, by file name in src/assets/renders/, in the order they show. The past-work photographs are
// whatever is in src/assets/past-work/. Until they arrive, drawn PLACEHOLDERS stand in (see src/gallery.ts).
export const renderFiles = ['trempette', 'riviera', 'grande-petite', 'sun-deck', 'bench'] as const;
const PHOTO = /\.(jpe?g|png|webp|avif)$/i;
// Read from the project folder, which is where every build runs. A folder it cannot read counts as empty.
const dropped = (dir: string) => { try { return readdirSync(`src/assets/${dir}`).filter((f) => PHOTO.test(f)).map((f) => f.replace(PHOTO, '')); } catch { return []; } };
// Where a placeholder link points meanwhile: nowhere real, and obviously so.
export const placeholderHref = (what: string) => `#placeholder-${what}`;

// The Biscuit story after the spread: a scroll-driven 3D sequence. Off renders nothing.
export const story = { on: true };

// No going live with a placeholder still showing.
const open = [
  ...sizes.filter((s) => s.from === null).map((s) => `${s.name} price`),
  ...(addOnsConfirmed ? [] : ['add-ons']),
  ...(financing.url ? [] : ['financing link']),
  ...(pastWork.url ? [] : ['past-work link']),
  ...renderFiles.filter((f) => !dropped('renders').includes(f)).map((f) => `${f} render`),
  ...(dropped('past-work').length >= 3 ? [] : ['past-work photos (at least three)']),
];
if (site.live && open.length) throw new Error(`site.live is true, but these are still placeholders: ${open.join(', ')}.`);
