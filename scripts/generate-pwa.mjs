/**
 * Generates the PWA files from src/config/brand.ts (run automatically before
 * `npm run web` / `npm run build:web`; manual: `npm run pwa:generate`):
 *   public/manifest.webmanifest  +  public/icons/*.png  +  public/og-image.png  (git-ignored outputs)
 *   and the Open Graph / Twitter meta block in public/index.html (between og:start / og:end).
 * Set EXPO_PUBLIC_SITE_URL (in .env) so og:image / og:url are absolute, as social crawlers expect.
 * Requires Node >= 22.18 (runs the .ts config files with native type stripping).
 */
import imageUtils from '@expo/image-utils';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { brand } from '../src/config/brand.ts';
import { buildWebManifest, PWA_ICONS } from '../src/config/pwa.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'public');
const source = path.join(root, 'assets/brand/icon.png');

await fs.mkdir(path.join(publicDir, 'icons'), { recursive: true });

for (const icon of PWA_ICONS) {
  const solid = icon.purpose !== 'any'; // maskable + apple need an opaque background
  const { source: png } = await imageUtils.generateImageAsync(
    { projectRoot: root, cacheType: 'pwa-icons' },
    {
      src: source,
      width: icon.size,
      height: icon.size,
      resizeMode: 'contain',
      backgroundColor: solid ? brand.colors.primary : 'transparent',
      padding: icon.purpose === 'maskable' ? Math.round(icon.size * 0.1) : 0,
    },
  );
  await fs.writeFile(path.join(publicDir, icon.file), png);
}

await fs.writeFile(path.join(publicDir, 'manifest.webmanifest'), `${JSON.stringify(buildWebManifest(), null, 2)}\n`);
// ── Social preview (link unfurls in WhatsApp, Slack, X…) ──
// An SPA serves the same index.html for every route, so these tags describe the whole app.
const { source: og } = await imageUtils.generateImageAsync(
  { projectRoot: root, cacheType: 'pwa-og' },
  { src: source, width: 1200, height: 630, resizeMode: 'contain', backgroundColor: brand.colors.primary, padding: 170 },
);
await fs.writeFile(path.join(publicDir, 'og-image.png'), og);

try {
  process.loadEnvFile(path.join(root, '.env'));
} catch {
  // no .env: fine, URLs stay relative
}
const siteUrl = (process.env.EXPO_PUBLIC_SITE_URL ?? '').replace(/\/$/, '');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const meta = [
  ['property', 'og:type', 'website'],
  ['property', 'og:site_name', brand.name],
  ['property', 'og:title', brand.name],
  ['property', 'og:description', brand.description],
  ['property', 'og:image', `${siteUrl}/og-image.png`],
  ['property', 'og:image:width', '1200'],
  ['property', 'og:image:height', '630'],
  ...(siteUrl ? [['property', 'og:url', siteUrl]] : []),
  ['name', 'twitter:card', 'summary_large_image'],
  ['name', 'twitter:title', brand.name],
  ['name', 'twitter:description', brand.description],
  ['name', 'twitter:image', `${siteUrl}/og-image.png`],
];
const htmlPath = path.join(publicDir, 'index.html');
const html = await fs.readFile(htmlPath, 'utf8');
const block = meta.map(([attr, key, value]) => `    <meta ${attr}="${key}" content="${esc(value)}" />`).join('\n');
const next = html.replace(/(<!-- og:start[^>]*-->\n)[\s\S]*?( *<!-- og:end -->)/, `$1${block}\n$2`);
if (next !== html) await fs.writeFile(htmlPath, next);

console.log(`PWA: manifest + ${PWA_ICONS.length} icons + og-image + meta tags generated in public/`);
