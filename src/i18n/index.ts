/**
 * I18N: i18next + react-i18next.
 *  - In components:  const { t } = useTranslation();  t('auth.login.title')
 *  - Outside React:  i18n.t('errors.network')
 *  - Keys are typed from locales/en.ts (see i18next.d.ts).
 *  - Language preference lives in the global store (`setLanguage`); the root layout applies it.
 *  - Errors and Zod messages carry translation KEYS; they're translated where they're shown
 *    (`t(message as TranslationKey)`), so changing language re-translates them.
 */
import i18n, { type ParseKeys } from 'i18next';
import { initReactI18next } from 'react-i18next';

import { brand } from '@/config/brand';

import { deviceLanguage, LANGUAGES, type Language } from './config';
import en from './locales/en';
import es from './locales/es';

export const resources = {
  en: { translation: en },
  es: { translation: es },
} as const satisfies Record<Language, { translation: unknown }>;

// eslint-disable-next-line import/no-named-as-default-member
i18n.use(initReactI18next).init({
  resources,
  lng: deviceLanguage(),
  fallbackLng: brand.defaultLanguage,
  interpolation: {
    escapeValue: false, // React already escapes
    // available in every string as {{appName}}, {{legalName}}, {{supportEmail}}
    defaultVariables: {
      appName: brand.name,
      legalName: brand.company.legalName,
      supportEmail: brand.company.supportEmail,
    },
  },
  returnNull: false,
});

export type TranslationKey = ParseKeys;

/** BCP-47 locale of the current language (for Intl formatting). */
export const currentLocale = (): string =>
  LANGUAGES[(i18n.language as Language) ?? brand.defaultLanguage]?.locale ?? 'en-US';

export * from './config';
export default i18n;
