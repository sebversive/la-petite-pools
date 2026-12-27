// Puts live water over a still painting of the same water. Shared by the hero and the size plan.
// The GPU work happens in water-worker.ts. This side only keeps time, watches the box and says what to draw.
import { T0 } from './pool.js';
import { night } from './night';

type Bed = [number, number, number, number];
interface Options { mask?: string; units?: (w: number, h: number) => [number, number]; bed?: (s: number) => Bed | undefined }
interface Lean { connection?: { saveData?: boolean }; deviceMemory?: number }

// The still painting is the whole picture; moving water is a treat. Skip it to save data, on small-memory phones,
// for reduced motion, and where the browser cannot draw WebGL off the main thread.
const lean = () => { const n = navigator as Navigator & Lean; return !!n.connection?.saveData || (n.deviceMemory ?? 8) < 4; };
const able = () => typeof OffscreenCanvas !== 'undefined' && 'transferControlToOffscreen' in HTMLCanvasElement.prototype;
// The Biscuit story asks the water to rest while it draws (lp:hush), so two WebGL scenes never run at once.
let hushed = false;
const hushers = new Set<() => void>();
addEventListener('lp:hush', (e) => { hushed = (e as CustomEvent<boolean>).detail; hushers.forEach((f) => f()); });
const idle = () => new Promise<void>((r) => ('requestIdleCallback' in window ? requestIdleCallback(() => r(), { timeout: 1000 }) : setTimeout(r, 30)));

export function live(box: HTMLElement, spec: object, opt: Options = {}) {
  if (lean() || !able()) return () => {};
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
  let worker: Worker | undefined, time = T0, last = 0, raf = 0, seen = false, ready = false, over = false, dark = night.want;
  // The box's size comes from the observer, after layout, so nothing here makes the page lay itself out again.
  let bw = 0, bh = 0, sized: () => void;
  const measured = new Promise<void>((r) => (sized = r));

  const px = () => {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    return { w: Math.max(1, Math.round(bw * d)), h: Math.max(1, Math.round(bh * d)), units: opt.units?.(bw, bh) };
  };
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    if (now - last < 32) return; // 30 frames a second is plenty for water this calm
    const dt = Math.min(now - last, 100) / 1000;
    last = now;
    time += dt;
    dark += Math.max(-dt / 1.2, Math.min(dt / 1.2, night.want - dark));
    worker!.postMessage({ type: 'frame', t: time, dark, bed: opt.bed?.(time - T0) });
  };
  const play = () => {
    const go = ready && seen && !document.hidden && !hushed;
    if (go && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    if (!go && raf) { cancelAnimationFrame(raf); raf = 0; dark = night.want; }
  };
  const resize = new ResizeObserver(([e]) => { bw = e.contentRect.width; bh = e.contentRect.height; sized(); worker?.postMessage({ type: 'size', ...px() }); });
  resize.observe(box);
  const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; play(); });
  const stop = () => {
    over = true; ready = false; play();
    resize.disconnect(); view.disconnect();
    document.removeEventListener('visibilitychange', play);
    hushers.delete(play);
    worker?.terminate();
    canvas.remove();
  };
  night.on(() => { if (!raf) dark = night.want; });
  hushers.add(play);

  void (async () => {
    await idle();
    await measured;
    if (over) return;
    worker = new Worker(new URL('./water-worker.ts', import.meta.url), { type: 'module' });
    worker.onerror = stop;
    worker.onmessage = ({ data }) => {
      if (over) return;
      if (data !== 'ready') { stop(); return; }
      // The first frame is already drawn and matches the still painting, so the water fades in without a jump.
      box.append(canvas);
      void getComputedStyle(canvas).opacity; // starts the fade from 0; resolves style only, no layout
      canvas.style.opacity = '1';
      ready = true;
      view.observe(box);
      document.addEventListener('visibilitychange', play);
    };
    const off = canvas.transferControlToOffscreen();
    const mask = opt.mask && new URL(opt.mask, location.href).href;
    worker.postMessage({ type: 'start', canvas: off, spec, mask, ...px(), t: time, dark, bed: opt.bed?.(0) }, [off]);
  })();
  return stop;
}
