// The hero painting's image sets, shared by the picture and its preload so both ask for exactly the same file.
import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';

const set = async (src: ImageMetadata, widths: number[], format: 'avif' | 'webp', quality: number) =>
  (await Promise.all(widths.map(async (width) => `${(await getImage({ src, width, format, quality })).src} ${width}w`))).join(', ');
// Tall up to 700 px, sized for phones from 1x to 3x. Wide above, never drawn under 1180 px.
const W = [1180, 1600, 2160, 3000], T = [480, 780, 1080, 1290];
export const phone = '(max-width: 700px)', wider = '(width > 700px)';
export const tallSizes = '100vw', wideSizes = 'max(100vw, 1180px)';
export async function sceneSets(wide: ImageMetadata, tall: ImageMetadata) {
  const [wa, ww, ta, tw] = await Promise.all([set(wide, W, 'avif', 62), set(wide, W, 'webp', 78), set(tall, T, 'avif', 60), set(tall, T, 'webp', 76)]);
  return { wa, ww, ta, tw };
}
