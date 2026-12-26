// Puts live water over a still painting of the same water. Shared by the hero and the size plan.
import { build, built, setup, T0 } from './pool.js';
import { night } from './night';

type Bed = [number, number, number, number];
interface Options { mask?: string; units?: (w: number, h: number) => [number, number]; bed?: (s: number) => Bed | undefined }
interface Lean { connection?: { saveData?: boolean }; deviceMemory?: number }

// The still painting is the whole picture; moving water is a treat. Skip it to save data, on small-memory phones and for reduced motion.
const lean = () => { const n = navigator as Navigator & Lean; return !!n.connection?.saveData || (n.deviceMemory ?? 8) < 4; };

export function live(box: HTMLElement, spec: object, opt: Options = {}) {
  if (lean()) return () => {};
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let end: (() => void) | undefined;
  const choose = () => { end?.(); end = calm.matches ? undefined : start(box, spec, opt); };
  calm.addEventListener('change', choose);
  choose();
  return () => { calm.removeEventListener('change', choose); end?.(); };
}

function start(box: HTMLElement, spec: object, opt: Options) {
  const canvas = document.createElement('canvas');
  canvas.className = 'live';
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, failIfMajorPerformanceCaveat: true, powerPreference: 'low-power' });
  if (!gl) return undefined;
  const prog = build(gl);
  let water: ReturnType<typeof setup>, time = T0, last = 0, raf = 0, seen = false, ready = false, over = false, dark = night.want;
  // The box's size comes from the observer, after layout, so nothing here makes the page lay itself out again.
  let bw = 0, bh = 0, sized: () => void;
  const measured = new Promise<void>((r) => (sized = r));

  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.round(bw * d));
    canvas.height = Math.max(1, Math.round(bh * d));
    if (opt.units) water?.area(...opt.units(bw, bh));
  };
  const draw = () => water?.draw(time, dark, opt.bed?.(time - T0));
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    if (now - last < 32) return; // 30 frames a second is plenty for water this calm
    const dt = Math.min(now - last, 100) / 1000;
    last = now;
    time += dt;
    dark += Math.max(-dt / 1.2, Math.min(dt / 1.2, night.want - dark));
    draw();
  };
  const play = () => {
    const go = ready && seen && !document.hidden;
    if (go && !raf) { if (!seen) dark = night.want; last = performance.now(); raf = requestAnimationFrame(frame); }
    if (!go && raf) { cancelAnimationFrame(raf); raf = 0; dark = night.want; }
  };
  const resize = new ResizeObserver(([e]) => { bw = e.contentRect.width; bh = e.contentRect.height; sized(); if (ready) { size(); draw(); } });
  resize.observe(box);
  const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; play(); });
  const lost = (e: Event) => { e.preventDefault(); stop(); };
  const stop = () => {
    over = true; ready = false; play();
    resize.disconnect(); view.disconnect();
    document.removeEventListener('visibilitychange', play);
    canvas.removeEventListener('webglcontextlost', lost);
    canvas.remove();
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
  canvas.addEventListener('webglcontextlost', lost);
  night.on(() => { if (!raf) dark = night.want; });

  void (async () => {
    // Let the driver compile in the background; the page keeps scrolling meanwhile.
    while (!built(gl, prog)) { await new Promise((next) => setTimeout(next, 50)); if (over) return; }
    water = setup(gl, spec, prog);
    if (!water) { stop(); return; }
    let mask: TexImageSource;
    if (opt.mask) {
      const m = new Image();
      m.src = opt.mask;
      try { await m.decode(); } catch { stop(); return; }
      mask = m;
    } else {
      const c = document.createElement('canvas');
      c.width = c.height = 1;
      const x = c.getContext('2d')!;
      x.fillStyle = '#fff';
      x.fillRect(0, 0, 1, 1);
      mask = c;
    }
    await measured;
    if (over) return;
    water.mask(mask);
    size();
    draw();
    // The first draw is when the driver really compiles. Keep the canvas off the page until that is done.
    const done = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)!, began = performance.now();
    gl.flush();
    while (gl.getSyncParameter(done, gl.SYNC_STATUS) !== gl.SIGNALED) {
      // A machine this slow is better off with the still painting.
      if (performance.now() - began > 8000 || gl.isContextLost()) { stop(); return; }
      await new Promise((next) => setTimeout(next, 60));
      if (over) return;
    }
    box.append(canvas);
    size();
    draw();
    void getComputedStyle(canvas).opacity; // starts the fade from 0; resolves style only, no layout
    canvas.style.opacity = '1';
    ready = true;
    view.observe(box);
    document.addEventListener('visibilitychange', play);
  })();
  return stop;
}
