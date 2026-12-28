/**
 * PWA CONFIG: web app manifest + install icons, derived from brand.ts.
 * Consumed by scripts/generate-pwa.mjs (writes public/manifest.webmanifest and
 * public/icons/*). Imports brand with a relative .ts path so Node can load it.
 */
import { brand } from './brand.ts';

/** Install icons generated from assets/brand/icon.png. */
export const PWA_ICONS = [
  { file: 'icons/icon-192.png', size: 192, purpose: 'any' },
  { file: 'icons/icon-512.png', size: 512, purpose: 'any' },
  // Maskable: content inside the 80% safe zone, brand-colored background (Android shapes).
  { file: 'icons/maskable-512.png', size: 512, purpose: 'maskable' },
  // iOS home screen (linked from public/index.html, not part of the manifest).
  { file: 'icons/apple-touch-icon.png', size: 180, purpose: 'apple' },
] as const;

export function buildWebManifest() {
  return {
    id: '/',
    name: brand.name,
    short_name: brand.shortName,
    description: brand.description,
    lang: brand.defaultLanguage,
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'any',
    theme_color: brand.colors.primary,
    background_color: brand.colors.primary, // install splash, same as the native splash
    icons: PWA_ICONS.filter((i) => i.purpose !== 'apple').map((i) => ({
      src: `/${i.file}`,
      sizes: `${i.size}x${i.size}`,
      type: 'image/png',
      purpose: i.purpose,
    })),
  };
}
