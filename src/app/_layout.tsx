import '@/global.css';

import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router, Stack, ThemeProvider, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppError } from '@/components/app-error';
import { ToastProvider } from '@/components/toast';
import { LoadingState } from '@/components/ui';
import { NavThemeDark, NavThemeLight, PaperDark, PaperLight } from '@/constants/paper-theme';
import { AppStoreProvider, useAppStore } from '@/data/store';
import { useAccess } from '@/hooks/use-access';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { useTheme } from '@/hooks/use-theme';
import i18n, { LANGUAGES, resolveLanguage } from '@/i18n'; // importing initializes i18next
import { addNotificationTapListener } from '@/lib/push';
import { registerServiceWorker } from '@/lib/pwa';

// Any render error below this layout shows the global error screen (with retry).
export { AppError as ErrorBoundary };

// SDK 58: `anchor` (not initialRouteName) gives deep links a back destination.
export const unstable_settings = { anchor: '(tabs)' };

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppStoreProvider>
        <Shell />
      </AppStoreProvider>
    </SafeAreaProvider>
  );
}

/** Applies the stored language preference to i18next (and <html lang> on web). */
function useApplyLanguage() {
  const { language } = useAppStore();
  const resolved = resolveLanguage(language);
  useEffect(() => {
    if (i18n.language !== resolved) i18n.changeLanguage(resolved);
    if (Platform.OS === 'web') document.documentElement.lang = LANGUAGES[resolved].locale;
  }, [resolved]);
}

/** PWA service worker (web) + opening the route attached to a tapped notification. */
function usePlatformServices(navigationReady: boolean) {
  useEffect(() => {
    registerServiceWorker();
  }, []);
  useEffect(() => {
    if (!navigationReady) return; // the Stack mounts after hydration: wait before routing
    return addNotificationTapListener((route) => router.push(route as Href));
  }, [navigationReady]);
}

function Shell() {
  const { t } = useTranslation();
  const { isDark } = useTheme();
  const { user, hydrated } = useAppStore();
  const isAuthed = !!user;
  const { can } = useAccess();
  useApplyLanguage();
  usePlatformServices(hydrated);
  useDocumentTitle(hydrated);

  return (
    <PaperProvider
      theme={isDark ? PaperDark : PaperLight}
      settings={{
        icon: (props) => <MaterialCommunityIcons {...(props as any)} />,
      }}>
      <ThemeProvider value={isDark ? NavThemeDark : NavThemeLight}>
        <ToastProvider>
          {!hydrated ? (
            <LoadingState label="" />
          ) : (
            <Stack
              screenOptions={{
                headerBackButtonDisplayMode: 'minimal',
                headerShadowVisible: false,
                // Native slide on iOS & Android (web uses <PageTransition> inside <Screen>).
                animation: 'ios_from_right',
              }}>
              {/* Only for signed-in users */}
              <Stack.Protected guard={isAuthed} redirectTo="login">
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen name="details/[id]" options={{ title: t('nav.details') }} />
                <Stack.Screen name="edit-profile" options={{ title: t('nav.editProfile') }} />
                {/* Role-based routes (permissions: src/config/access.ts) */}
                <Stack.Protected guard={can('items.manage')} redirectTo="(tabs)">
                  <Stack.Screen name="items/new" options={{ title: t('nav.newItem') }} />
                  <Stack.Screen name="items/[id]/edit" options={{ title: t('nav.editItem') }} />
                </Stack.Protected>
              </Stack.Protected>

              {/* Only for guests */}
              <Stack.Protected guard={!isAuthed} redirectTo="(tabs)">
                <Stack.Screen name="login" options={{ headerShown: false }} />
                <Stack.Screen name="register" options={{ title: t('nav.register') }} />
                <Stack.Screen name="forgot-password" options={{ title: t('nav.forgotPassword') }} />
              </Stack.Protected>

              {/* Public */}
              <Stack.Screen name="terms" options={{ title: t('nav.terms') }} />
              <Stack.Screen name="privacy" options={{ title: t('nav.privacy') }} />
              <Stack.Screen name="+not-found" options={{ title: t('nav.notFound') }} />
            </Stack>
          )}
          <StatusBar style={isDark ? 'light' : 'dark'} />
        </ToastProvider>
      </ThemeProvider>
    </PaperProvider>
  );
}
