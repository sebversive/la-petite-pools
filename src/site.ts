// One place for every fact that changes after the first call.
export const site = {
  name: 'La Petite Pools',
  // Placeholder. Swap in the real domain before launch.
  url: 'https://www.lapetitepools.com',
  // Left empty on purpose: the site names no city, state or region.
  city: '',
  region: '',
  // Flip to true at launch. While false, every page is noindex.
  live: false,
};

// Placeholder sizes. Gallons = length x width x 4.5 ft average depth x 7.48.
export const sizes = [
  { id: 'trempette', name: 'The Trempette', w: 12, h: 8, seats: 'Two to four', gallons: '3,200',
    line: 'French for a quick dip. For the side yard, the courtyard, or the strip behind the garage you gave up on.' },
  { id: 'riviera', name: 'The Riviera', w: 16, h: 10, seats: 'Four to six', gallons: '5,400',
    line: 'Room for a bench along one side and everyone you actually like. Still shorter than the truck.' },
  { id: 'grande', name: 'The Grande Petite', w: 20, h: 12, seats: 'Six to eight', gallons: '8,100',
    line: 'As big as petite gets. Long enough to float on your back and forget which end you started from.' },
];

// The Biscuit story after the spread: a scroll-driven 3D sequence. Off renders nothing.
// dive is how the camera goes under: 'cut' jumps to the underwater view, 'pan' follows him down through the surface.
export const story = { on: true, dive: 'pan' as 'cut' | 'pan' };
