import i18n from '@/i18n';
import { formatDate, initials, normalize, parseNumber, toDate, toISODate } from '@/lib/format';

describe('format', () => {
  it('parses date-only strings as local dates (no off-by-one in negative UTC offsets)', () => {
    const d = toDate('2027-01-01');
    expect([d.getFullYear(), d.getMonth(), d.getDate()]).toEqual([2027, 0, 1]);
  });

  it('formats dates in the current language', async () => {
    await i18n.changeLanguage('en');
    expect(formatDate('2027-01-01')).toBe('Jan 1, 2027');
  });

  it('normalizes accents and case for search', () => {
    expect(normalize('  Árbol MÁGICO ')).toBe('arbol magico');
  });

  it('builds initials for avatars', () => {
    expect(initials('Jane Mary Doe')).toBe('JM');
    expect(initials('')).toBe('?');
  });
});

describe('parseNumber', () => {
  it.each([
    ['1234.5', 1234.5],
    ['1,234.50', 1234.5],
    ['12,5', 12.5],
    ['$ 99', 99],
    ['', undefined],
    ['abc', undefined],
  ])('%s → %s', (input, expected) => {
    expect(parseNumber(input)).toBe(expected);
  });
});

describe('toISODate', () => {
  it('formats in local time and round-trips with toDate', () => {
    expect(toISODate(new Date(2027, 0, 5))).toBe('2027-01-05');
    expect(toISODate(toDate('2027-12-31'))).toBe('2027-12-31');
  });
});
