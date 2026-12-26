// Night swim, for the whole page. Night paintings wait in <template data-night> until someone shows interest.
const subs = new Set<() => void>();
let primed: Promise<unknown> | undefined;
export const night = {
  want: 0,
  on(f: () => void) { subs.add(f); },
  prime() {
    return (primed ??= (() => {
      const waits: Promise<unknown>[] = [];
      document.querySelectorAll<HTMLTemplateElement>('template[data-night]').forEach((t) => {
        const art = t.content.cloneNode(true) as DocumentFragment;
        // Only the hero is worth waiting for. Pictures further down arrive when they are scrolled to.
        if (t.closest('.hero')) art.querySelectorAll('img').forEach((i) => waits.push(i.decode().catch(() => {})));
        t.replaceWith(art);
      });
      document.querySelectorAll<HTMLImageElement>('img[data-src]').forEach((i) => (i.src = i.dataset.src!));
      return Promise.all(waits);
    })());
  },
  async set(v: number) {
    this.want = v;
    await this.prime();
    void document.body.offsetWidth; // let the new pictures settle at opacity 0 so they fade
    document.documentElement.classList.toggle('night', !!v);
    subs.forEach((f) => f());
  },
};
// Start the slow, pretty things once the page has finished loading.
export const idle = (f: () => void) => {
  const go = () => ('requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 200));
  if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
};
