// Moves the water in the hero photograph. The canvas is transparent everywhere except inside the
// mask, so the wall, the chairs and the coping are always the untouched <img> underneath.

const VERT = 'attribute vec2 p;varying vec2 s;void main(){s=vec2(p.x,-p.y)*.5+.5;gl_Position=vec4(p,0.,1.);}';

const FRAG = `precision highp float;
varying vec2 s;
uniform sampler2D photo, mask;
uniform vec2 scale, offset; // box position to photograph position
uniform vec2 eye;           // horizon height, aspect ratio
uniform float t;
// Six slow swells crossing at odd angles. Crests lie mostly across the view.
vec2 slope(vec2 q){
  q += .35 * vec2(sin(q.y * .31 + t * .11), sin(q.x * .27 - t * .13));
  vec2 g = vec2(0.);
  g += vec2( .22, .98) * cos(dot(q, vec2( .22, .98)) * 2.1 - t * .62);
  g += vec2(-.31, .95) * cos(dot(q, vec2(-.31, .95)) * 3.3 - t * .81 + 1.7) * .62;
  g += vec2( .56, .83) * cos(dot(q, vec2( .56, .83)) * 4.7 - t * .97 + 4.1) * .40;
  g += vec2(-.68, .73) * cos(dot(q, vec2(-.68, .73)) * 6.1 - t * 1.13 + 2.6) * .27;
  g += vec2( .09, 1.) * cos(dot(q, vec2( .09, 1.)) * 9.7 - t * 1.41 + 5.2) * .17;
  g += vec2(-.12, .99) * cos(dot(q, vec2(-.12, .99)) * 14.3 - t * 1.72 + .8) * .10;
  return g;
}
void main(){
  vec2 uv = offset + s * scale;
  float m = texture2D(mask, uv).r;
  if (m < .004) { gl_FragColor = vec4(0.); return; }
  // Lay the water flat: far ripples are small and close together, near ones broad.
  float d = max(uv.y - eye.x, .004);
  vec2 q = vec2((uv.x - .5) * eye.y / d, .62 / d) * 1.6;
  vec2 g = slope(q);
  vec2 move = vec2(g.x * .0045 / eye.y, g.y * .0080) * smoothstep(0., .34, d);
  // Never reach past the water's edge for a sample.
  move *= texture2D(mask, uv + move * 1.6).r;
  vec3 c = texture2D(photo, uv + move).rgb;
  c *= 1. + g.y * .011;
  gl_FragColor = vec4(c * m, m);
}`;

export function water(box: HTMLElement) {
  const img = box.querySelector('img')!;
  const tall = matchMedia('(max-width: 767px)');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let stop: (() => void) | undefined;

  const start = () => {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, failIfMajorPerformanceCaveat: true, powerPreference: 'low-power' });
    if (!gl) return;

    const prog = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      gl.attachShader(prog, sh);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.bindAttribLocation(prog, 0, 'p');
    const at = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    gl.uniform1i(u('mask'), 1);
    const uScale = u('scale'), uOffset = u('offset'), uEye = u('eye'), uT = u('t');

    const load = (unit: number, tex: WebGLTexture, from: TexImageSource) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, from);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };
    const photoTex = gl.createTexture()!, maskTex = gl.createTexture()!;

    let time = 0, last = 0, raf = 0, seen = false, ready = false, run = 0;

    // Same sums the browser does for object-fit: cover and object-position.
    const place = () => {
      const w = box.clientWidth, h = box.clientHeight, dpr = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      const ratio = Number(tall.matches ? box.dataset.tallRatio : box.dataset.wideRatio);
      const iw = Math.max(w, h * ratio), ih = iw / ratio;
      const pos = getComputedStyle(img).objectPosition.split(' ');
      const px = (v: string, room: number) => (v.endsWith('%') ? (parseFloat(v) / 100) * room : parseFloat(v));
      gl.uniform2f(uScale, w / iw, h / ih);
      gl.uniform2f(uOffset, -px(pos[0], w - iw) / iw, -px(pos[1], h - ih) / ih);
      gl.uniform2f(uEye, tall.matches ? 0.6 : 0.63, ratio);
    };
    const draw = () => { gl.uniform1f(uT, time); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      // Water this slow does not need more than 30 frames a second.
      if (now - last < 32) return;
      time += Math.min(now - last, 100) / 1000;
      last = now;
      draw();
    };
    const play = () => {
      const go = ready && seen && !document.hidden;
      if (go && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
      if (!go && raf) { cancelAnimationFrame(raf); raf = 0; }
    };

    const fill = async () => {
      const mine = ++run;
      const mask = new Image();
      mask.src = (tall.matches ? box.dataset.tallMask : box.dataset.wideMask) ?? '';
      try { await Promise.all([img.decode(), mask.decode()]); } catch { if (mine === run) end(); return; }
      if (mine !== run) return;
      load(1, maskTex, mask);
      load(0, photoTex, img);
      place();
      draw();
      // The first draw is when the graphics driver really compiles, which can take a second or two.
      // Let it finish while the canvas is off the page, so the page never waits for it.
      if (!canvas.isConnected) {
        const done = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)!, began = performance.now();
        gl.flush();
        while (gl.getSyncParameter(done, gl.SYNC_STATUS) !== gl.SIGNALED) {
          // A machine this slow is better off with the still photograph.
          if (performance.now() - began > 8000 || gl.isContextLost()) { if (mine === run) end(); return; }
          await new Promise((next) => setTimeout(next, 60));
        }
        if (mine !== run) return;
        box.append(canvas);
        place();
        draw();
        canvas.getBoundingClientRect(); // settle at opacity 0 so the fade has somewhere to start
      }
      ready = true;
      canvas.style.opacity = '1';
      play();
    };
    const lost = (e: Event) => { e.preventDefault(); end(); };
    // A resize can bring in a different file, or the other crop.
    const swap = () => void fill();
    const size = new ResizeObserver(() => { if (ready) { place(); draw(); } });
    const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; play(); });
    const end = () => {
      run++;
      ready = false;
      play();
      size.disconnect();
      view.disconnect();
      document.removeEventListener('visibilitychange', play);
      img.removeEventListener('load', swap);
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.remove();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      stop = undefined;
    };
    size.observe(box);
    view.observe(box);
    document.addEventListener('visibilitychange', play);
    img.addEventListener('load', swap);
    canvas.addEventListener('webglcontextlost', lost);
    stop = end;
    void fill();
  };

  const choose = () => { if (still.matches) stop?.(); else if (!stop) start(); };
  still.addEventListener('change', choose);
  choose();
}
