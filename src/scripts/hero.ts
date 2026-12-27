// The hero's two moments: water that moves, and the Night swim control.
import { scenes } from '../art/spec.js';
import { live } from './water';
import { night, idle } from './night';

export function hero(stage: HTMLElement) {
  const pool = stage.querySelector<HTMLElement>('.water')!, float = stage.querySelector<HTMLElement>('.float')!;
  const button = stage.querySelector<HTMLButtonElement>('.swim')!;
  const phone = matchMedia('(max-width: 700px)');

  for (const e of ['pointerenter', 'focus']) button.addEventListener(e, () => night.prime(), { once: true });
  button.addEventListener('click', () => {
    const on = !night.want;
    button.setAttribute('aria-pressed', String(on));
    stage.querySelector('.d')!.toggleAttribute('aria-hidden', on);
    stage.querySelector('.n')!.toggleAttribute('aria-hidden', !on);
    void night.set(on ? 1 : 0);
  });

  let stop: (() => void) | undefined;
  const start = () => {
    stop?.();
    float.style.transform = '';
    const kind = phone.matches ? 'tall' : 'wide', spec = scenes[kind], [fx, fy, fs, turn] = spec.float, k = (1 / spec.tilt).toFixed(4);
    stop = live(pool, spec, {
      mask: stage.dataset[kind],
      // The air bed wanders a hand's width. Its shadow is in the water, so both take the same numbers.
      bed: (s) => {
        const dx = Math.sin(s * 0.11) * 20 + Math.sin(s * 0.047) * 14, dy = Math.sin(s * 0.083) * 13, r = Math.sin(s * 0.071) * 4.5, pc = 100 / (420 * fs);
        // In shares of the air bed's own size, so nothing on the page has to be measured. Lying on the water, it tips with the pool.
        float.style.transform = `translate(-50%, -50%) translate(${(dx * pc).toFixed(3)}%, ${(dy * pc).toFixed(3)}%) scale(1, ${k}) rotate(${(turn + r).toFixed(2)}deg)`;
        return [fx + dx, fy + dy, fs, turn + r];
      },
    });
  };
  phone.addEventListener('change', start);
  idle(start);
}
