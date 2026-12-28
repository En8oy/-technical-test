/**
 * SUPPORTED LANGUAGES: add a language here + a file in ./locales.
 * `locale` drives number/date/currency formatting (lib/format.ts).
 */
import { getLocales } from 'expo-localization';

import { brand } from '@/config/brand';

export const LANGUAGES = {
  es: { label: 'Español', locale: 'es-MX' },
  en: { label: 'English', locale: 'en-US' },
} as const;

export type Language = keyof typeof LANGUAGES;
/** User preference: follow the device or force a language. */
export type LanguagePreference = 'system' | Language;

export const isLanguage = (code: string | null | undefined): code is Language => !!code && code in LANGUAGES;

/** Device language if supported, otherwise brand.defaultLanguage. */
export function deviceLanguage(): Language {
  const code = getLocales()[0]?.languageCode;
  return isLanguage(code) ? code : brand.defaultLanguage;
}

export const resolveLanguage = (pref: LanguagePreference): Language => (pref === 'system' ? deviceLanguage() : pref);
