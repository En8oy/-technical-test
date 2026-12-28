import { brand } from '@/config/brand';
import { buildWebManifest, PWA_ICONS } from '@/config/pwa';

describe('buildWebManifest', () => {
  it('is derived from brand.ts and installable (192 + 512 + maskable icons)', () => {
    const manifest = buildWebManifest();
    expect(manifest).toMatchObject({ name: brand.name, theme_color: brand.colors.primary, display: 'standalone' });
    const sizes = manifest.icons.map((i) => `${i.sizes}:${i.purpose}`);
    expect(sizes).toEqual(expect.arrayContaining(['192x192:any', '512x512:any', '512x512:maskable']));
  });

  it('keeps the apple-touch-icon out of the manifest', () => {
    const apple = PWA_ICONS.find((i) => i.purpose === 'apple');
    expect(buildWebManifest().icons.some((i) => i.src.endsWith(apple!.file))).toBe(false);
  });
});
