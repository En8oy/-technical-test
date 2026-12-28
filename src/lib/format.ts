/**
 * FORMATTING: always format through these helpers.
 * Locale follows the current language (i18n/config.ts), currency comes from brand.ts.
 */
import { brand } from '@/config/brand';
import { currentLocale } from '@/i18n';

const cache = new Map<string, Intl.NumberFormat>();
function numberFormat(locale: string, options: Intl.NumberFormatOptions) {
  const key = locale + JSON.stringify(options);
  let f = cache.get(key);
  if (!f) {
    f = new Intl.NumberFormat(locale, options);
    cache.set(key, f);
  }
  return f;
}

/** Whole amounts drop the ".00": prices are easier to compare. */
export const formatMoney = (n: number) =>
  numberFormat(currentLocale(), {
    style: 'currency',
    currency: brand.currency,
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(n);

export const formatNumber = (n: number) => numberFormat(currentLocale(), {}).format(n);

/** Number with fixed decimals, grouped (inputs: shown while not editing). */
export const formatDecimal = (n: number, decimals = 0) =>
  numberFormat(currentLocale(), { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(n);

/** "$", "US$", "€"… for the brand currency in the current language (input prefixes). */
export const currencySymbol = () =>
  numberFormat(currentLocale(), { style: 'currency', currency: brand.currency })
    .formatToParts(0)
    .find((p) => p.type === 'currency')?.value ?? brand.currency;

/** Parses user-typed numbers ("1,234.5", "12,5") → number | undefined (empty / invalid). */
export const parseNumber = (text: string): number | undefined => {
  let t = text.replace(/[^\d.,-]/g, '');
  // a single comma with ≤2 digits after it is a decimal separator ("12,5"); otherwise commas group thousands
  t = /^-?\d*,\d{0,2}$/.test(t) ? t.replace(',', '.') : t.replace(/,/g, '');
  if (t === '' || t === '-' || t === '.') return undefined;
  const n = Number(t);
  return Number.isFinite(n) ? n : undefined;
};

/** Date → 'YYYY-MM-DD' in local time (pairs with toDate). */
export const toISODate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/**
 * Date-only strings ('2027-01-01') are parsed as LOCAL dates: `new Date('2027-01-01')`
 * means UTC midnight, which shows as the previous day in timezones behind UTC.
 */
export const toDate = (d: Date | string | number): Date => {
  if (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)) {
    const [y, m, day] = d.split('-').map(Number);
    return new Date(y, m - 1, day);
  }
  return new Date(d);
};

export const formatDate = (d: Date | string | number) =>
  toDate(d).toLocaleDateString(currentLocale(), { day: 'numeric', month: 'short', year: 'numeric' });

export const formatDateTime = (d: Date | string | number) =>
  toDate(d).toLocaleString(currentLocale(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

/** Case- and accent-insensitive search match. */
export const normalize = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

/** "Jane Mary Doe" → "JM" (avatars). */
export const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || '?';
