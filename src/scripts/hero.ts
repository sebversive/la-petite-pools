// The hero's two moments: water that moves, and Night swim.
import { scenes } from '../art/spec.js';
import { setup, T0 } from './pool.js';

export function hero(stage: HTMLElement) {
  const root = document.documentElement, pool = stage.querySelector<HTMLElement>('.water')!, float = stage.querySelector<HTMLElement>('.float')!;
  const button = stage.querySelector<HTMLButtonElement>('.swim')!;
  const phone = matchMedia('(max-width: 700px)'), still = matchMedia('(prefers-reduced-motion: reduce)');
  let dark = 0, want = 0, wake: (() => void) | undefined, stop: (() => void) | undefined;

  // Night. The painting is fetched the first time someone shows interest.
  let night: Promise<unknown> | undefined;
  const fetchNight = () => (night ??= (() => {
    const t = stage.querySelector('template')!.content;
    const [scene, bed] = [t.firstElementChild!, t.lastElementChild!];
    stage.querySelector('picture')!.after(scene);
    float.firstElementChild!.append(bed);
    const logo = document.querySelector<HTMLImageElement>('[data-src]');
    if (logo) logo.src = logo.dataset.src!;
    return Promise.all([...stage.querySelectorAll<HTMLImageElement>('.after img, img.after')].map((i) => i.decode().catch(() => {})));
  })());
  for (const e of ['pointerenter', 'focus']) button.addEventListener(e, fetchNight, { once: true });
  button.addEventListener('click', async () => {
    want = 1 - want;
    button.setAttribute('aria-pressed', String(!!want));
    await fetchNight();
    void stage.offsetWidth;
    root.classList.toggle('night', !!want);
    stage.querySelector('.d')!.toggleAttribute('aria-hidden', !!want);
    stage.querySelector('.n')!.toggleAttribute('aria-hidden', !want);
    if (wake) wake(); else dark = want;
  });

  const start = () => {
    const spec = scenes[phone.matches ? 'tall' : 'wide'], [fx, fy, fs, turn] = spec.float;
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, failIfMajorPerformanceCaveat: true, powerPreference: 'low-power' });
    const water = gl && setup(gl, spec);
    if (!gl || !water) return;
    let time = T0, last = 0, raf = 0, seen = false, ready = false, over = false;

    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(pool.clientWidth * d);
      canvas.height = Math.round(pool.clientHeight * d);
    };
    const draw = () => {
      // The air bed wanders a hand's width. Its shadow is in the water, so both take the same numbers.
      const s = time - T0, dx = Math.sin(s * 0.11) * 20 + Math.sin(s * 0.047) * 14, dy = Math.sin(s * 0.083) * 13, r = Math.sin(s * 0.071) * 4.5;
      water.draw(time, dark, [fx + dx, fy + dy, fs, turn + r]);
      const u = stage.clientWidth / spec.w;
      float.style.transform = `translate(-50%, -50%) translate(${(dx * u).toFixed(2)}px, ${(dy * u).toFixed(2)}px) rotate(${(turn + r).toFixed(2)}deg)`;
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now - last < 32) return; // 30 frames a second is plenty for water this calm
      const dt = Math.min(now - last, 100) / 1000;
      last = now;
      time += dt;
      dark += Math.max(-dt / 1.2, Math.min(dt / 1.2, want - dark));
      draw();
    };
    const play = () => {
      const go = ready && seen && !document.hidden;
      if (go && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
      if (!go && raf) { cancelAnimationFrame(raf); raf = 0; }
    };
    const resize = new ResizeObserver(() => { if (ready) { size(); draw(); } });
    const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; play(); });
    const lost = (e: Event) => { e.preventDefault(); stop?.(); };
    stop = () => {
      over = true; ready = false; play();
      resize.disconnect(); view.disconnect();
      document.removeEventListener('visibilitychange', play);
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.remove();
      float.style.transform = '';
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      stop = wake = undefined;
      dark = want;
    };
    canvas.addEventListener('webglcontextlost', lost);

    void (async () => {
      const mask = new Image();
      mask.src = (phone.matches ? stage.dataset.tall : stage.dataset.wide)!;
      try { await mask.decode(); } catch { stop?.(); return; }
      if (over) return;
      water.mask(mask);
      size();
      draw();
      // The first draw is when the driver really compiles. Keep the canvas off the page until that is done.
      const done = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)!, began = performance.now();
      gl.flush();
      while (gl.getSyncParameter(done, gl.SYNC_STATUS) !== gl.SIGNALED) {
        // A machine this slow is better off with the still painting.
        if (performance.now() - began > 8000 || gl.isContextLost()) { stop?.(); return; }
        await new Promise((next) => setTimeout(next, 60));
        if (over) return;
      }
      pool.append(canvas);
      size(); draw();
      canvas.getBoundingClientRect();
      canvas.style.opacity = '1';
      ready = true;
      resize.observe(pool); view.observe(pool);
      document.addEventListener('visibilitychange', play);
      wake = play;
      play();
    })();
  };
  const choose = () => { stop?.(); if (!still.matches) start(); };
  still.addEventListener('change', choose);
  phone.addEventListener('change', choose);
  // The painting comes first. Water starts once everything else has loaded.
  const begin = () => ('requestIdleCallback' in window ? requestIdleCallback(choose, { timeout: 1500 }) : setTimeout(choose, 200));
  if (document.readyState === 'complete') begin(); else addEventListener('load', begin, { once: true });
}
