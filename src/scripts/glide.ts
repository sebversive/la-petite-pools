// In-page links glide to their section. Sections further down are laid out only when they come near
// (content-visibility), so their heights settle during the trip: the glide re-aims every frame instead of
// trusting where the section was when it set off. With reduced motion it jumps straight there, then corrects without moving.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let trip = 0;

export function glide() {
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href*="#"]');
    if (!a || a.origin !== location.origin || a.pathname !== location.pathname || a.hash.length < 2) return;
    const to = document.getElementById(decodeURIComponent(a.hash.slice(1)));
    if (!to) return;
    e.preventDefault();
    if (location.hash !== a.hash) history.pushState(null, '', a.hash);
    go(to, e.detail === 0);
  });
}

function go(to: HTMLElement, keyboard: boolean) {
  const me = ++trip, root = document.documentElement, began = performance.now();
  let last = began, settled = 0;
  // Someone taking the wheel ends the trip.
  const quit = () => { trip++; };
  for (const ev of ['wheel', 'touchstart', 'keydown']) addEventListener(ev, quit, { once: true, passive: true });
  root.style.scrollBehavior = 'auto';
  const done = () => {
    for (const ev of ['wheel', 'touchstart', 'keydown']) removeEventListener(ev, quit);
    root.style.scrollBehavior = '';
  };
  const step = (now: number) => {
    if (me !== trip) return done();
    const margin = parseFloat(getComputedStyle(to).scrollMarginTop) || 0;
    const target = Math.max(0, Math.min(root.scrollHeight - innerHeight, to.getBoundingClientRect().top + scrollY - margin));
    const left = target - scrollY;
    if (Math.abs(left) < 1) {
      scrollTo(0, target);
      // A few still frames, in case a height is still settling, then arrive.
      if (++settled > 4) {
        done();
        if (keyboard) { if (!to.hasAttribute('tabindex')) to.tabIndex = -1; to.focus({ preventScroll: true }); }
        return;
      }
    } else {
      settled = 0;
      // Eases in over the first fifth of a second, then closes most of the gap every tenth of a second.
      const k = calm.matches ? 1 : (1 - Math.exp(-(now - last) / 110)) * Math.min(1, (now - began) / 200 + 0.15);
      // At least a whole pixel a frame, or rounding would stall it just short; never past the target.
      scrollTo(0, scrollY + Math.sign(left) * Math.min(Math.abs(left), Math.max(1, Math.abs(left) * k)));
    }
    last = now;
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
