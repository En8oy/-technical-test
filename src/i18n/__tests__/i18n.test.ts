import { brand } from '@/config/brand';
import i18n, { LANGUAGES, resolveLanguage } from '@/i18n';
import en from '@/i18n/locales/en';
import es from '@/i18n/locales/es';
import { AppError, errorMessage } from '@/lib/errors';
import { formatMoney } from '@/lib/format';

/** Flattens nested keys: { a: { b: 'x' } } → ['a.b'] (arrays count as leaves). */
const keys = (obj: object, prefix = ''): string[] =>
  Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' && !Array.isArray(v) ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
  );

describe('i18n', () => {
  it('every locale has exactly the same keys as English', () => {
    expect(keys(es).sort()).toEqual(keys(en).sort());
  });

  it('translates with interpolation and global variables', async () => {
    await i18n.changeLanguage('en');
    expect(i18n.t('auth.register.welcome', { name: 'Jane' })).toBe('Welcome, Jane!');
    expect(i18n.t('legal.termsIntro')).toContain(brand.name);
    await i18n.changeLanguage('es');
    expect(i18n.t('auth.register.welcome', { name: 'Ana' })).toBe('¡Bienvenido, Ana!');
  });

  it('translates AppError keys in the current language', async () => {
    await i18n.changeLanguage('en');
    expect(errorMessage(new AppError('errors.server', { status: 500 }))).toBe('Server error (500)');
    await i18n.changeLanguage('es');
    expect(errorMessage(new AppError('errors.server', { status: 500 }))).toBe('Error del servidor (500)');
  });

  it('formats money with the current language locale', async () => {
    await i18n.changeLanguage('en');
    expect(formatMoney(1234.5)).toContain('1,234.50');
  });

  it('resolves explicit preferences and supports every declared language', () => {
    for (const code of Object.keys(LANGUAGES) as (keyof typeof LANGUAGES)[]) {
      expect(resolveLanguage(code)).toBe(code);
    }
  });
});
