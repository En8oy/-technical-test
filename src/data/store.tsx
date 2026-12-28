import { createContext, useContext, useMemo, type ReactNode } from 'react';

import * as auth from '@/data/auth';
import { addLine, cartCount, setLineQty, toggleId, type CartLine } from '@/data/cart';
import type { User } from '@/data/auth';
import { usePersistedState } from '@/hooks/use-persisted-state';
import type { LanguagePreference } from '@/i18n';

/**
 * GLOBAL APP STATE: React Context + persistence (AsyncStorage / localStorage on web).
 *
 * Infrastructure only: session + theme + language preferences.
 * To add your project's state (cart, filters, drafts…):
 *   1. const [cart, setCart, hCart] = usePersistedState<CartItem[]>('cart', []);
 *      (or plain useState if it shouldn't survive reloads)
 *   2. add it + its actions to the AppState type and the `value` object
 *   3. include its hydration flag in `hydrated`
 * Components read it with `const { cart, addToCart } = useAppStore();`
 */
export type ThemeMode = 'system' | 'light' | 'dark';

type AppState = {
  /** false until persisted values are loaded: the root layout waits for it */
  hydrated: boolean;
  // ── auth ──
  user: User | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (data: { name: string; email: string; password: string }) => Promise<void>;
  signOut: () => void;
  updateProfile: (patch: { name?: string; phone?: string }) => Promise<void>;
  // ── preferences ──
  themeMode: ThemeMode;
  setThemeMode: (m: ThemeMode) => void;
  /** 'system' follows the device; applied to i18n by the root layout */
  language: LanguagePreference;
  setLanguage: (l: LanguagePreference) => void;
  // ── shop (sample: favorites + cart, persisted) ──
  favorites: string[];
  toggleFavorite: (id: string) => void;
  cart: CartLine[];
  /** total units, for badges */
  cartCount: number;
  addToCart: (item: Omit<CartLine, 'qty'>, qty?: number) => void;
  setCartQty: (id: string, qty: number) => void;
  clearCart: () => void;
  // ── ADD YOUR STATE HERE ──
};

const Ctx = createContext<AppState | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [user, setUser, hUser] = usePersistedState<User | null>('session', null);
  const [themeMode, setThemeMode, hTheme] = usePersistedState<ThemeMode>('themeMode', 'system');
  const [language, setLanguage, hLang] = usePersistedState<LanguagePreference>('language', 'system');
  const [favorites, setFavorites, hFav] = usePersistedState<string[]>('favorites', []);
  const [cart, setCart, hCart] = usePersistedState<CartLine[]>('cart', []);

  const value = useMemo<AppState>(
    () => ({
      hydrated: hUser && hTheme && hLang && hFav && hCart,
      user,
      signIn: async (email, password) => setUser(await auth.signIn(email, password)),
      signUp: async (data) => setUser(await auth.signUp(data)),
      signOut: () => setUser(null),
      updateProfile: async (patch) => {
        if (!user) return;
        setUser(await auth.updateUser(user.id, patch));
      },
      themeMode,
      setThemeMode,
      language,
      setLanguage,
      favorites,
      toggleFavorite: (id) => setFavorites((ids) => toggleId(ids, id)),
      cart,
      cartCount: cartCount(cart),
      addToCart: (item, qty) => setCart((c) => addLine(c, item, qty)),
      setCartQty: (id, qty) => setCart((c) => setLineQty(c, id, qty)),
      clearCart: () => setCart([]),
    }),
    [
      hUser,
      hTheme,
      hLang,
      hFav,
      hCart,
      user,
      themeMode,
      language,
      favorites,
      cart,
      setUser,
      setThemeMode,
      setLanguage,
      setFavorites,
      setCart,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAppStore must be used inside AppStoreProvider');
  return ctx;
}
