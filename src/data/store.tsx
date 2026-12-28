import { createContext, useContext, useMemo, type ReactNode } from 'react';

import * as auth from '@/data/auth';
import { addToLine, cartSubtotal, replaceLine, setLine, type CartItem, type CartLine, type Order } from '@/data/cart';
import type { User } from '@/data/auth';
import { usePersistedState } from '@/hooks/use-persisted-state';
import type { LanguagePreference } from '@/i18n';

/**
 * GLOBAL APP STATE: React Context + persistence (AsyncStorage / localStorage on web).
 *
 * Session, preferences and cart. To add more state:
 *   1. const [drafts, setDrafts, hDrafts] = usePersistedState<Draft[]>('drafts', []);
 *      (or plain useState if it shouldn't survive reloads)
 *   2. add it + its actions to the AppState type and the `value` object
 *   3. include its hydration flag in `hydrated`
 * Components read it with `const { user, signOut } = useAppStore();`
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
  /** The visitor closed the "install app" notice */
  installBannerDismissed: boolean;
  dismissInstallBanner: () => void;
  // ── shop (persisted) ──
  /** Lines as stored. To display them use `useCart()`, which applies the live price and stock */
  cart: CartLine[];
  addToCart: (item: CartItem, qty?: number) => void;
  setCartItem: (item: CartItem, qty: number) => void;
  replaceCartItem: (id: string, item: CartItem) => void;
  clearCart: () => void;
  lastOrder: Order | null;
  /** Demo checkout: saves the order on the device and empties the cart. Nothing is charged */
  placeOrder: (lines: CartLine[]) => void;
};

const Ctx = createContext<AppState | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [user, setUser, hUser] = usePersistedState<User | null>('session', null);
  const [themeMode, setThemeMode, hTheme] = usePersistedState<ThemeMode>('themeMode', 'system');
  const [language, setLanguage, hLang] = usePersistedState<LanguagePreference>('language', 'system');
  const [installBannerDismissed, setInstallDismissed, hInstall] = usePersistedState('pwa.bannerDismissed', false);
  const [cart, setCart, hCart] = usePersistedState<CartLine[]>('shop.cart', []);
  const [lastOrder, setLastOrder, hOrder] = usePersistedState<Order | null>('shop.lastOrder', null);

  const value = useMemo<AppState>(
    () => ({
      hydrated: hUser && hTheme && hLang && hInstall && hCart && hOrder,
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
      installBannerDismissed,
      dismissInstallBanner: () => setInstallDismissed(true),
      cart,
      addToCart: (item, qty) => setCart((c) => addToLine(c, item, qty)),
      setCartItem: (item, qty) => setCart((c) => setLine(c, item, qty)),
      replaceCartItem: (id, item) => setCart((c) => replaceLine(c, id, item)),
      clearCart: () => setCart([]),
      lastOrder,
      placeOrder: (lines) => {
        setLastOrder({ id: Date.now().toString(36).slice(-6).toUpperCase(), lines, total: cartSubtotal(lines) });
        setCart([]);
      },
    }),
    [
      hUser,
      hTheme,
      hLang,
      hInstall,
      hCart,
      hOrder,
      user,
      themeMode,
      language,
      installBannerDismissed,
      cart,
      lastOrder,
      setUser,
      setThemeMode,
      setLanguage,
      setInstallDismissed,
      setCart,
      setLastOrder,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAppStore must be used inside AppStoreProvider');
  return ctx;
}
