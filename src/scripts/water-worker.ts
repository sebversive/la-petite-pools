// The water's GPU work, kept off the page's main thread: making the context, compiling, decoding the mask and every frame.
// water.ts sends the canvas once, then sizes and frames; this draws them and says when the first frame is ready.
import { build, built, setup } from './pool.js';

type Bed = [number, number, number, number];
type Message =
  | { type: 'start'; canvas: OffscreenCanvas; spec: object; mask?: string; w: number; h: number; units?: [number, number]; t: number; dark: number; bed?: Bed }
  | { type: 'size'; w: number; h: number; units?: [number, number] }
  | { type: 'frame'; t: number; dark: number; bed?: Bed };

let canvas: OffscreenCanvas | undefined, water: ReturnType<typeof setup> | null = null;
let units: [number, number] | undefined, frame: [number, number, Bed | undefined] = [0, 0, undefined];
const wait = (ms: number) => new Promise((next) => setTimeout(next, ms));
const fail = () => { postMessage('fail'); close(); };
const draw = () => water?.draw(...frame);

// The mask is decoded here, then handed to the GPU as is. Without one, the whole pool is water.
async function maskFrom(src?: string): Promise<TexImageSource> {
  if (src) return createImageBitmap(await (await fetch(src)).blob(), { premultiplyAlpha: 'none' });
  const c = new OffscreenCanvas(1, 1), x = c.getContext('2d')!;
  x.fillStyle = '#fff';
  x.fillRect(0, 0, 1, 1);
  return c.transferToImageBitmap();
}

async function start(m: Extract<Message, { type: 'start' }>) {
  canvas = m.canvas;
  canvas.width = m.w;
  canvas.height = m.h;
  units = m.units;
  frame = [m.t, m.dark, m.bed];
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); fail(); });
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, failIfMajorPerformanceCaveat: true, powerPreference: 'low-power' }) as WebGL2RenderingContext | null;
  if (!gl) return fail();
  const prog = build(gl);
  while (!built(gl, prog)) await wait(50);
  water = setup(gl, m.spec, prog);
  if (!water) return fail();
  try { water.mask(await maskFrom(m.mask)); } catch { return fail(); }
  if (units) water.area(...units);
  draw();
  // The first draw is when the driver really compiles. Only say ready once it has finished.
  const done = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)!, began = performance.now();
  gl.flush();
  while (gl.getSyncParameter(done, gl.SYNC_STATUS) !== gl.SIGNALED) {
    // A machine this slow is better off with the still painting.
    if (performance.now() - began > 8000 || gl.isContextLost()) return fail();
    await wait(60);
  }
  draw();
  postMessage('ready');
}

onmessage = ({ data: m }: MessageEvent<Message>) => {
  if (m.type === 'start') void start(m);
  else if (m.type === 'size' && canvas) {
    canvas.width = m.w;
    canvas.height = m.h;
    units = m.units;
    if (units) water?.area(...units);
    draw();
  } else if (m.type === 'frame') {
    frame = [m.t, m.dark, m.bed];
    draw();
  }
};
