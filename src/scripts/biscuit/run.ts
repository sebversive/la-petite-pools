// Runs the Biscuit story: one renderer, one connected garden, the scroll as the only control.
// Loaded only as the section comes near (see Biscuit.astro). It draws only while the section is on screen
// and the tab is visible, and while it draws, the site's own water rests.
import * as THREE from 'three';
import { scenes, ENTRY, SPLASH } from './plan';
import { shared, paint, ink, causticPass, waterMaterial, shadowDecal, POOL, SUN } from './paint';
import { buildWorld } from './world';
import { makeDog } from './dog';
import { makeBed, makeHat, makeWoman, BED } from './swimmer';
import { makeSplash, makeBubbles, makeDrips, makeShake } from './fx';
import { makeChild, TALL } from './child';
import { cameraAt, dogAt, bedAt, womanAt, hatAt, hatShade, kidsAt, E, RELEASE, smooth, lin } from './story';

export function run(root: HTMLElement) {
  const q = new URLSearchParams(location.search);
  let forcedP: number | null = q.has('story-p') ? Number(q.get('story-p')) : null;
  let forcedT: number | null = q.has('story-t') ? Number(q.get('story-t')) : forcedP !== null ? 2.4 : null;

  const canvas = root.querySelector<HTMLCanvasElement>('canvas')!;
  const track = root.querySelector<HTMLElement>('.track')!;
  const stage = root.querySelector<HTMLElement>('.stage')!;
  const caps = [...root.querySelectorAll<HTMLElement>('[data-cap]')];

  THREE.ColorManagement.enabled = false; // the palette's hex values go to the screen as they are
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setPixelRatio(1);
  renderer.info.autoReset = false;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#F6EFE0');
  const camera = new THREE.PerspectiveCamera(40, 16 / 9, shared.uNear.value, 400);

  // the garden, and the sun's picture of it, drawn once
  const world = new THREE.Mesh(buildWorld(), paint());
  world.matrixAutoUpdate = false;
  scene.add(world);
  {
    const size = 2048;
    const target = new THREE.WebGLRenderTarget(size, size, { depthTexture: new THREE.DepthTexture(size, size), depthBuffer: true });
    const cam = new THREE.OrthographicCamera(-52, 52, 52, -52, 1, 190);
    const aim = new THREE.Vector3(0, 0, -14);
    cam.position.copy(aim).addScaledVector(SUN, 90);
    cam.lookAt(aim);
    cam.updateMatrixWorld();
    const only = new THREE.Scene();
    only.add(new THREE.Mesh(world.geometry, new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide })));
    renderer.setRenderTarget(target);
    renderer.render(only, cam);
    renderer.setRenderTarget(null);
    shared.uShadow.value = target.depthTexture;
    shared.uShadowMat.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  }
  const caustic = causticPass(renderer);
  shared.uCaus.value = caustic.texture;

  const water = new THREE.Mesh(new THREE.PlaneGeometry(POOL.w, POOL.d, 96, 60).rotateX(-Math.PI / 2), waterMaterial());
  water.position.set(POOL.x0 + POOL.w / 2, 0, POOL.z0 + POOL.d / 2);
  scene.add(water);
  const wu = (water.material as THREE.ShaderMaterial).uniforms;

  const look = paint();
  const dogLook = paint(); // his own, so his fur can be wet
  const dog = makeDog(dogLook, ink());
  scene.add(dog.root);
  const bed = makeBed(look);
  scene.add(bed);
  const woman = makeWoman(look);
  scene.add(woman.root);
  const hat = makeHat(look);
  scene.add(hat);
  const dogShade = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), shadowDecal());
  scene.add(dogShade);
  // the two children, each with the soft dark under its feet
  const kids = [makeChild(look, 'stripes'), makeChild(look, 'dress')];
  const kidShades = kids.map((k) => {
    scene.add(k.root);
    const m = new THREE.Mesh(dogShade.geometry, dogShade.material);
    scene.add(m);
    return m;
  });
  const splash = makeSplash(), splash2 = makeSplash(80);
  scene.add(splash.pts, splash2.pts);
  const bubbles = makeBubbles();
  scene.add(bubbles.pts);
  const drips = makeDrips();
  scene.add(drips.pts);
  const spray = makeShake();
  scene.add(spray.pts);

  // ---------- framing ----------
  let W = 1, H = 1;
  const frame = (fov: number) => {
    camera.aspect = W / H;
    camera.fov = fov;
    camera.updateProjectionMatrix();
  };

  // ---------- one moment of the story ----------
  let splashAt = -9, splash2At = -9, lastP = -1;
  let view: { pos: THREE.Vector3; tgt: THREE.Vector3; fov: number } | null = null; // a test script's own camera, if any
  const tmp = new THREE.Vector3();
  const pose = (p: number, t: number) => {
    const still = forcedP !== null;
    const c = view ?? cameraAt(p, W / H);
    camera.position.copy(c.pos);
    camera.lookAt(c.tgt);
    frame(c.fov);
    shared.uCam.value.copy(c.pos);

    const d = dogAt(p, t);
    dog.pose(d, t);
    const b = bedAt(p, t);
    bed.position.copy(b.pos);
    bed.rotation.set(b.roll, b.yaw, b.pitch, 'YXZ');
    const w = womanAt(p, t);
    woman.root.position.copy(w.pos);
    woman.root.quaternion.copy(w.q);
    woman.pose(w);
    const h = hatAt(p, t, w);
    hat.position.copy(h.pos);
    hat.quaternion.copy(h.q);
    shared.uHat.value.set(h.pos.x, h.pos.y, h.pos.z, hatShade(p));
    shared.uHatN.value.set(0, 1, 0).applyQuaternion(h.q);

    kidsAt(p, t).forEach((c, i) => {
      const k = kids[i], s = kidShades[i];
      k.root.visible = s.visible = c.on;
      if (!c.on) return;
      k.root.position.copy(c.pos);
      k.root.rotation.y = c.yaw;
      k.pose(c.pose);
      s.position.set(c.pos.x - 0.12, c.pos.y + 0.006, c.pos.z + 0.04);
      s.rotation.y = c.yaw;
      s.scale.set(1.05 * TALL[i ? 'dress' : 'stripes'], 1, 0.75 * TALL[i ? 'dress' : 'stripes']);
    });

    // shadows of the moving things: the bed's on the pool floor, Biscuit's on the coping, the deck or the water
    wu.uBed.value.set(b.pos.x, b.pos.z, -b.yaw, 1 - smooth(0.3, 0.36, p) * 0.4);
    wu.uBedSize.value.set(BED.l / 2, BED.w / 2);
    const out = p > 0.553;
    // how far the shadow is thrown: his height above the coping he sits on and jumps from, or the deck
    const lift = out ? (p < 0.572 ? 0.4 : 0.08) : Math.max(0, d.y - 0.5) + 0.08;
    const sx = d.x - 0.9 * lift + Math.cos(d.yaw) * 0.3, sz = d.z + 0.2 * lift - Math.sin(d.yaw) * 0.3;
    const overWater = sx > POOL.x0 && sx < POOL.x0 + POOL.w && sz > POOL.z0 && sz < POOL.z0 + POOL.d;
    const inAir = p < ENTRY;
    dogShade.visible = (inAir || out) && !overWater;
    const onCoping = Math.abs(sx) < 9 && Math.abs(sz) < 6; // the pool and its 12 in coping
    dogShade.position.set(sx, (onCoping ? 0.5 : 0.45) + 0.006, sz);
    dogShade.rotation.y = d.yaw;
    dogShade.scale.set(p < 0.2 ? 1.9 : out ? 1.7 : 1.6, 1, p < 0.2 ? 0.95 : 0.7);
    wu.uDog.value.set(sx, sz, 0.55, inAir && overWater ? 1 : 0);
    // wet from the moment he goes in until he shakes it off
    dogLook.uniforms.uWet.value = p > ENTRY ? 1 - smooth(0.66, 0.69, p) : 0;
    // drips as he climbs out and stands there
    const ax = tmp.set(Math.cos(d.yaw), 0, -Math.sin(d.yaw));
    drips.mat.uniforms.uAx.value.copy(ax);
    drips.mat.uniforms.uO.value.set(d.x + ax.x * 0.2, d.y + 0.42, d.z + ax.z * 0.2);
    drips.mat.uniforms.uOn.value = smooth(0.535, 0.55, p) * (1 - smooth(0.62, 0.64, p)) * 0.9;
    drips.mat.uniforms.uFloor.value = p < 0.552 ? 0 : 0.45;
    // and the spray when he shakes, flung off round the middle of him
    spray.mat.uniforms.uAx.value.copy(ax);
    spray.mat.uniforms.uO.value.set(d.x, d.y + d.hipY + 0.05, d.z);
    spray.mat.uniforms.uOn.value = d.shake ?? 0;

    // the splash: in the browser it plays out in time once he crosses the surface, either way;
    // in a still picture its age comes from the scroll
    if (lastP >= 0 && (lastP < SPLASH) !== (p < SPLASH)) splashAt = t;
    if (lastP >= 0 && (lastP < RELEASE) !== (p < RELEASE)) splash2At = t;
    lastP = p;
    const near = (x: number, a: number, b: number) => p > x - a && p < x + b;
    const age = still ? (p - SPLASH) * 45 : near(SPLASH, 0.02, 0.09) ? t - splashAt : -1;
    splash.mat.uniforms.uO.value.set(E.x, 0.02, E.z);
    splash.mat.uniforms.uAge.value = age;
    splash.mat.uniforms.uPow.value = 1;
    const age2 = still ? (p - RELEASE) * 45 : near(RELEASE, 0.02, 0.09) ? t - splash2At : -1;
    splash2.mat.uniforms.uO.value.set(w.pos.x, 0.02, w.pos.z);
    splash2.mat.uniforms.uAge.value = p >= RELEASE || !still ? age2 : -1;
    splash2.mat.uniforms.uPow.value = 0.8;
    wu.uRing.value.set(E.x, E.z, lin(SPLASH, SPLASH + 0.07, p), p > SPLASH && p < SPLASH + 0.07 ? 1 : 0);
    wu.uRing2.value.set(w.pos.x, w.pos.z, lin(RELEASE, RELEASE + 0.07, p), p > RELEASE && p < RELEASE + 0.07 ? 0.8 : 0);

    // bubbles: a rush where he went in, a stream from his nose, a rush when she goes in
    dog.root.updateMatrixWorld();
    dog.meshes[1].getWorldPosition(tmp);
    const under = p > ENTRY && p < 0.47;
    (bubbles.mat.uniforms.uE0.value as THREE.Vector4).set(tmp.x + 0.2, tmp.y, tmp.z - 0.1, under ? 0.3 + 0.7 * (1 - smooth(ENTRY, 0.31, p)) : 0);
    (bubbles.mat.uniforms.uE1.value as THREE.Vector4).set(E.x, -1.6, E.z, p > ENTRY && p < 0.33 ? 1 - smooth(0.27, 0.33, p) : 0);
    (bubbles.mat.uniforms.uE2.value as THREE.Vector4).set(w.pos.x + 0.6, w.pos.y + 0.4, w.pos.z, p > RELEASE ? 0.9 - 0.6 * smooth(0.39, 0.44, p) : 0);
    const scale = H / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
    splash.mat.uniforms.uScale.value = splash2.mat.uniforms.uScale.value = bubbles.mat.uniforms.uScale.value = drips.mat.uniforms.uScale.value = spray.mat.uniforms.uScale.value = scale;

    shared.uTime.value = t;
  };

  // ---------- the loop ----------
  let seen = false, raf = 0, last = 0, t = forcedT ?? 0, pShown = -1, on = -1;
  const progress = () => {
    if (forcedP !== null) return forcedP;
    const r = track.getBoundingClientRect(), sh = stage.offsetHeight;
    return Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - sh)));
  };
  const stats = { calls: 0, maxCalls: 0, frames: 0, dt: [] as number[] };
  // for the test scripts: hold a moment of the story and freeze the clock
  (window as unknown as { __story: unknown }).__story = {
    stats, renderer,
    hold: (p: number | null, time: number | null = p === null ? null : 2.4) => { forcedP = p; forcedT = time; if (time !== null) t = time; lastP = -1; },
    // a close look from anywhere: pos and tgt as [x, y, z] in feet, fov in degrees; null goes back to the story's camera
    view: (v: { pos: number[]; tgt: number[]; fov: number } | null) => { view = v && { pos: new THREE.Vector3(...v.pos), tgt: new THREE.Vector3(...v.tgt), fov: v.fov }; },
  };
  const draw = (now: number) => {
    raf = requestAnimationFrame(draw);
    const dt = Math.min(0.1, (now - last) / 1000 || 0.016);
    last = now;
    if (forcedT === null) t += dt;
    const pt = progress();
    pShown = pShown < 0 || forcedP !== null ? pt : pShown + (pt - pShown) * (1 - Math.exp(-dt / 0.085));
    if (Math.abs(pt - pShown) < 1e-5) pShown = pt;
    renderer.info.reset();
    pose(pShown, t);
    caustic.draw(40 + t);
    renderer.render(scene, camera);
    stats.calls = renderer.info.render.calls;
    stats.maxCalls = Math.max(stats.maxCalls, stats.calls);
    stats.frames++;
    stats.dt.push(dt);
    if (stats.dt.length > 2000) stats.dt.shift();
    const i = scenes.findIndex((s) => pShown >= s.from && pShown < s.to + (s.to === 1 ? 1e-6 : 0));
    if (i !== on) { caps.forEach((c, j) => c.classList.toggle('on', j === i)); on = i; }
    if (!root.classList.contains('ready')) root.classList.add('ready');
  };
  const play = () => {
    const go = seen && !document.hidden;
    if (go && !raf) { last = performance.now(); raf = requestAnimationFrame(draw); }
    if (!go && raf) { cancelAnimationFrame(raf); raf = 0; }
    dispatchEvent(new CustomEvent('lp:hush', { detail: go }));
  };
  new ResizeObserver(([e]) => {
    W = Math.max(1, Math.round(e.contentRect.width));
    H = Math.max(1, Math.round(e.contentRect.height));
    renderer.setSize(W, H, false);
  }).observe(canvas);
  // A fast scroll can bring several entries at once: the last one is where the track is now.
  new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; play(); }).observe(track);
  // The last caption's button can take focus from the keyboard before its scene is showing: go straight there.
  caps[caps.length - 1].addEventListener('focusin', () => {
    const r = track.getBoundingClientRect();
    scrollTo({ top: scrollY + r.top + 0.95 * (r.height - stage.offsetHeight), behavior: 'instant' });
    pShown = -1;
  });
  document.addEventListener('visibilitychange', play);
}

// It starts itself on arrival: Biscuit.astro imports this bundle by address once the section is near.
// If WebGL is missing, the throw rejects that import and the section falls back to its stills.
const root = document.querySelector<HTMLElement>('.story');
if (root) run(root);
