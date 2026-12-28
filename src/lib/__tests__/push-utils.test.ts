import { base64UrlToBytes, safeRoute } from '@/lib/push-utils';

describe('base64UrlToBytes', () => {
  it('decodes base64url without padding (VAPID key format)', () => {
    // "hello?" → base64 "aGVsbG8/" → base64url "aGVsbG8_"
    expect(Array.from(base64UrlToBytes('aGVsbG8_'))).toEqual([104, 101, 108, 108, 111, 63]);
    // "hi" → "aGk=" (padding stripped in base64url)
    expect(Array.from(base64UrlToBytes('aGk'))).toEqual([104, 105]);
  });
});

describe('safeRoute', () => {
  it('only follows in-app paths from notification payloads', () => {
    expect(safeRoute('/details/3')).toBe('/details/3');
    expect(safeRoute('https://evil.example')).toBeNull();
    expect(safeRoute('//evil.example')).toBeNull();
    expect(safeRoute(42)).toBeNull();
  });
});
