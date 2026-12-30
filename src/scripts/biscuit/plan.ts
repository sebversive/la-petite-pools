// The Biscuit story: seven scenes on one pinned scroll. from and to are shares of that scroll, 0 to 1.
// still is the moment each fallback picture is taken from. alt describes the scene for anyone not seeing it.
// tall: the scene is framed differently for a phone held upright, so it has a tall still for small screens too.
export const scenes = [
  { id: 'attend', from: 0, to: 0.12, still: 0.07, tall: true, cap: 'Biscuit, attending.',
    alt: 'Biscuit the dachshund sits on the raised edge of a small back yard pool while a woman in a straw hat drifts past on a striped air bed.' },
  { id: 'jump', from: 0.12, to: 0.26, still: 0.235, cap: 'At ten past four, policy changes.',
    alt: 'Biscuit springs off the edge and sails out over the water toward the air bed, ears streaming.' },
  { id: 'under', from: 0.26, to: 0.45, still: 0.4, cap: 'Unplanned, for everyone.',
    alt: 'Under the water Biscuit paddles with his eyes wide. Above him the air bed has tipped, and the woman who was on it drops in beside him, arms flung out, surprised and laughing, her hat left floating on top.' },
  { id: 'steps', from: 0.45, to: 0.59, still: 0.509, cap: 'He takes the steps, like a guest.',
    alt: 'Biscuit paddles off toward the steps while the woman, up behind him and laughing, puts her hat back on.' },
  { id: 'shake', from: 0.59, to: 0.71, still: 0.66, cap: 'He shares.',
    alt: 'On the wooden deck by the parasol Biscuit shakes himself off in a spray of droplets.' },
  { id: 'fans', from: 0.71, to: 0.86, still: 0.81, cap: 'Word gets around.',
    alt: 'The woman\'s two children, in sun hats, run out of her back door and straight up the sun deck, and crouch either side of Biscuit to hug him.' },
  { id: 'seat', from: 0.86, to: 1, still: 0.95, tall: true, cap: 'She stays in. Best seat there is.',
    alt: 'Still in the water, the woman rests her arms on the near edge of the pool with her chin on her hands, smiling, while across the pool behind her two children hug Biscuit.' },
];
// The moment he meets the water; the camera follows him through the surface just after.
export const ENTRY = 0.255;
// The moment his nose meets the water and the splash goes up.
export const SPLASH = 0.247;
// The moment the camera comes back up.
export const SURFACE = 0.445;
