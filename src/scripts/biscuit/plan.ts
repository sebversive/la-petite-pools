// The Biscuit story: seven scenes on one pinned scroll. from and to are shares of that scroll, 0 to 1.
// still is the moment each fallback picture is taken from. alt describes the scene for anyone not seeing it.
export const scenes = [
  { id: 'attend', from: 0, to: 0.12, still: 0.07, cap: 'Biscuit, attending.',
    alt: 'Biscuit the dachshund sits at the edge of a small pool while a woman in a straw hat drifts past on a striped air bed.' },
  { id: 'jump', from: 0.12, to: 0.26, still: 0.235, cap: 'At ten past four, policy changes.',
    alt: 'Biscuit springs off the edge and sails out over the water toward the air bed, ears streaming.' },
  { id: 'under', from: 0.26, to: 0.45, still: 0.4, cap: 'Unplanned, for everyone.',
    alt: 'Under the water Biscuit paddles with his eyes wide. Above him the air bed has tipped, and the woman who was on it drops in beside him, arms flung out, mouth a surprised o, her hat left floating on top.' },
  { id: 'steps', from: 0.45, to: 0.59, still: 0.54, cap: 'He takes the steps, like a guest.',
    alt: 'Biscuit paddles to the steps and climbs out, dripping, while the woman surfaces behind him, laughing, and fishes out her hat.' },
  { id: 'shake', from: 0.59, to: 0.71, still: 0.66, cap: 'He shares.',
    alt: 'On the deck by the parasol Biscuit shakes himself off in a spray of droplets.' },
  { id: 'fans', from: 0.71, to: 0.86, still: 0.81, cap: 'Word gets around.',
    alt: 'Two children in sun hats run down the lawn and through a gap in the wall to hug him.' },
  { id: 'seat', from: 0.86, to: 1, still: 0.95, cap: 'She stays in. Best seat there is.',
    alt: 'The woman rests at the edge of the pool, still in the water, hands folded under her chin, smiling at the children and Biscuit.' },
];
// The moment he meets the water. The cut happens here; the pan goes through the surface just after.
export const ENTRY = 0.255;
// The moment his nose meets the water and the splash goes up, a little before the cut.
export const SPLASH = 0.247;
// The moment the camera comes back up.
export const SURFACE = 0.445;
