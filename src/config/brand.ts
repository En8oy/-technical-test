/**
 * ============================================================================
 *  BRAND CONFIG: the ONLY file you need to edit to re-brand the app.
 * ============================================================================
 *  Read by the app (theme, logo, legal pages, formatting) AND by app.config.ts
 *  (app name, icons, splash, PWA colors). Keep it pure data with no imports, so
 *  app.config.ts can load it at build time.
 *
 *  User-facing copy (tagline, features, legal texts) lives in src/i18n/locales,
 *  so it can be translated.
 *
 *  Quick re-brand checklist:
 *   1. name / shortName / slug / scheme / description
 *   2. colors.primary (and optionally secondary): light/dark palettes are derived from them
 *   3. Replace the images in /assets/brand (icon.png 1024², splash-icon.png, favicon.png).
 *      For a logo, add assets/brand/logo.png and set logo.image = require('../../assets/brand/logo.png')
 *   4. defaultLanguage / currency / company / legal
 *   5. Copy in src/i18n/locales/*.ts (brand.tagline, brand.features, brand.jurisdiction)
 * ============================================================================
 */

export const brand = {
  // ── Identity ──────────────────────────────────────────────────────────────
  name: 'Cyberpuerta',
  shortName: 'Cyberpuerta',
  description:
    'Prueba técnica, no es el sitio oficial. Encuentra el SSD ideal: filtra por capacidad, formato y conexión.', // store/PWA metadata
  slug: 'cyberpuerta-demo', // url-safe, used by Expo
  scheme: 'cyberpuerta-demo', // deep link scheme: cyberpuerta-demo://
  version: '1.0.0',

  // ── Logo ──────────────────────────────────────────────────────────────────
  // `image`: require('../../assets/brand/logo.png') → shown in headers / auth.
  // Leave null to use `icon` (any MaterialCommunityIcons name) inside a colored circle.
  logo: {
    image: null as number | null,
    icon: 'lightning-bolt',
  },

  // ── Colors ────────────────────────────────────────────────────────────────
  // Only `primary` is required. Light + dark palettes, soft tints and text-on-primary
  // contrast are computed in src/constants/theme.ts. Use `overrides` to force any token.
  colors: {
    primary: '#0231CC',
    secondary: '#BAFC00', // accent: only as a background or on the brand blue, it can't be read on white
    success: '#16A34A',
    warning: '#B45309',
    danger: '#DC2626',
    overrides: {
      light: {} as Record<string, string>,
      dark: {} as Record<string, string>,
    },
  },

  // ── Shape & type ──────────────────────────────────────────────────────────
  radius: 12, // base corner radius (buttons, inputs, cards scale from it)
  fonts: {
    // Web font stack. For a custom font, load it with expo-font and put its name first.
    web: "Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    native: undefined as string | undefined, // undefined = system font
  },

  // ── Language & money ──────────────────────────────────────────────────────
  // Used when the device language isn't supported. Supported languages: src/i18n/config.ts
  defaultLanguage: 'es' as 'es' | 'en',
  currency: 'MXN',

  // ── Company & legal ───────────────────────────────────────────────────────
  company: {
    legalName: 'Cyberpuerta (demo no oficial)',
    supportEmail: 'support@example.com',
    website: 'https://technical-test-stonks6.vercel.app',
  },
  legal: {
    updatedAt: '2027-01-01', // ISO date, formatted per language
  },

  // ── Navigation on tablet/desktop (phones always use the bottom tab bar) ──
  navigation: {
    // 'sidebar' = vertical bar on the left · 'header' = horizontal bar on top
    wide: 'header' as 'sidebar' | 'header',
    // Secondary links (labelKey = i18n key): sidebar "More" section / header user menu. [] = hidden.
    links: [
      { icon: 'file-document-outline', labelKey: 'nav.terms', href: '/terms' },
      { icon: 'shield-lock-outline', labelKey: 'nav.privacy', href: '/privacy' },
    ] as const,
  },
  sidebar: {
    variant: 'surface' as 'surface' | 'primary', // 'primary' = filled with the brand color
    width: 264, // desktop width; tablets show a compact icon rail
    showUserCard: true, // user + theme toggle + sign out at the bottom
  },
  header: {
    variant: 'surface' as 'surface' | 'primary', // 'primary' = filled with the brand color
    height: 64,
  },

  // ── Auth side panel on desktop (text keys live in i18n: brand.features.*) ──
  features: [
    { icon: 'lightning-bolt-outline', key: 'fast' },
    { icon: 'cellphone-link', key: 'crossPlatform' },
    { icon: 'shield-check-outline', key: 'secure' },
  ] as const,

  // ── Demo account (mock auth; button on the login screen) ──────────────────
  demoUser: { name: 'Cliente Demo', email: 'demo@demo.com', password: 'Demo1234' },
  // Opens the stats panel. Public like everything in the bundle: it protects nothing sensitive.
  demoAdmin: { name: 'Admin Demo', email: 'admin@demo.com', password: 'Demo1234' },
};

export type Brand = typeof brand;
