// The concept renders and the past-work photographs, at build time only.
// Real files go in src/assets/renders/ (named trempette, riviera, grande-petite, sun-deck and bench, as JPEG, PNG, WebP
// or AVIF) and src/assets/past-work/ (any names, shown in name order). Until a render is there, a drawn PLACEHOLDER from
// src/assets/placeholders/renders/ stands in for it. Until at least three past-work photographs are there, the drawn
// PLACEHOLDERS from src/assets/placeholders/past-work/ stand in for all of them. src/site.ts refuses site.live while any
// placeholder shows.
import { sizes, addOns, renderFiles } from './site';

type Set = Record<string, ImageMetadata>;
const real: Set = import.meta.glob('./assets/renders/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}', { eager: true, import: 'default' });
const held: Set = import.meta.glob('./assets/placeholders/renders/*.webp', { eager: true, import: 'default' });
const photos: Set = import.meta.glob('./assets/past-work/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}', { eager: true, import: 'default' });
const heldPast: Set = import.meta.glob('./assets/placeholders/past-work/*.webp', { eager: true, import: 'default' });
const base = (path: string) => path.split('/').pop()!.replace(/\.\w+$/, '');
const find = (set: Set, name: string) => Object.entries(set).find(([p]) => base(p) === name)?.[1];
const byName = (set: Set) => Object.entries(set).sort(([a], [b]) => a.localeCompare(b));

const size = (id: string) => sizes.find((s) => s.id === id)!;
const pool = (id: string) => { const s = size(id); return { name: s.name, dims: `${s.h} × ${s.w} ft`, say: `${s.name}, ${s.h} by ${s.w} feet of water` }; };
const extra = (id: string) => `${addOns.find((a) => a.id === id)!.name}`;
// What each picture is, and what its placeholder drawing shows, for honest alt text either way.
const about: Record<(typeof renderFiles)[number], { name: string; dims: string; say: string; drawn: string }> = {
  trempette: { ...pool('trempette'), drawn: 'a dachshund, a lounger and a potted agave on the lawn beside it' },
  riviera: { ...pool('riviera'), drawn: 'a striped parasol over a lounger on the lawn beside it' },
  'grande-petite': { ...pool('grande'), drawn: 'a lounger on the lawn beside it' },
  'sun-deck': { name: extra('deck'), dims: 'Add-on', say: `The Riviera with the ${extra('deck').toLowerCase()} add-on, a cedar deck level with the coping along one side`, drawn: 'two loungers and a parasol on the deck' },
  bench: { name: extra('bench'), dims: 'Add-on', say: `The Riviera with the ${extra('bench').toLowerCase()} add-on, a bench along the inside of the wall`, drawn: 'the bench a pale ledge under the water along the back wall, a straw hat on the coping' },
};

export const renders = renderFiles.map((file) => {
  const a = about[file], src = find(real, file);
  return {
    id: `see-${file}`, name: a.name, dims: a.dims, placeholder: !src,
    src: src ?? find(held, file)!,
    alt: src
      ? `Concept render, not a built pool: ${a.say}, drawn to scale in a back yard.`
      : `Placeholder drawing in place of a concept render: ${a.say}, seen from above and drawn to scale, with ${a.drawn}.`,
  };
});

// One line of alt text per past-work photograph, by file name, when they arrive. Without one, a photo gets the plain line.
export const pastAlt: Record<string, string> = {};
const heldAlt: Record<string, string> = {
  'past-1': 'an 18 by 36 foot pool with steps at one end, a stone terrace and three loungers',
  'past-2': 'a 20 by 40 foot pool with a spa at one end and a stone terrace',
  'past-3': 'a 16 by 40 foot pool set in a lawn, with a sun shelf at one end',
  'past-4': 'a 24 by 44 foot pool with a wide stone terrace, two parasols and loungers',
};
const shots = byName(photos);
export const pastHeld = shots.length < 3;
export const past = (pastHeld ? byName(heldPast) : shots).map(([path, src]) => ({
  id: `pw-${base(path).replace(/[^\w-]/g, '-')}`, src, placeholder: pastHeld,
  name: pastHeld ? 'Placeholder' : 'Past work', dims: pastHeld ? 'Photograph to come' : 'Before La Petite',
  alt: pastHeld
    ? `Placeholder drawing in place of a photograph of our past work: ${heldAlt[base(path)]}, seen from above.`
    : pastAlt[base(path)] ?? 'A full-size custom pool our crew built before La Petite.',
}));
