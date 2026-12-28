import '@/global.css';

import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppError } from '@/components/app-error';
import { StackTopBar } from '@/components/navigation';
import { ToastProvider } from '@/components/toast';
import { LoadingState } from '@/components/ui';
import { NavThemeDark, NavThemeLight, PaperDark, PaperLight } from '@/constants/paper-theme';
import { isAdmin } from '@/data/auth';
import { AppStoreProvider, useAppStore } from '@/data/store';
import { useStoreTracking } from '@/hooks/use-analytics';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { useResponsive } from '@/hooks/use-responsive';
import { useTheme } from '@/hooks/use-theme';
import i18n, { LANGUAGES, resolveLanguage } from '@/i18n'; // importing initializes i18next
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

/** PWA service worker (web). */
function useServiceWorker() {
  useEffect(() => {
    registerServiceWorker();
  }, []);
}

function Shell() {
  const { t } = useTranslation();
  const { isDark } = useTheme();
  const { isWide } = useResponsive();
  const { user, hydrated } = useAppStore();
  const isAuthed = !!user;
  const admin = isAdmin(user);
  // These screens show their own title, so the header has no second row
  const authHeader = isWide ? () => <StackTopBar /> : undefined;
  useApplyLanguage();
  useServiceWorker();
  useStoreTracking();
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
                header: isWide
                  ? ({ options }) => <StackTopBar title={options.title} actions={options.headerRight?.({})} />
                  : undefined,
                // Native slide on iOS & Android (web uses <PageTransition> inside <Screen>).
                animation: 'ios_from_right',
              }}>
              {/* The whole store is public: signing in is optional. The admin has a separate area. */}
              <Stack.Protected guard={!admin} redirectTo="admin">
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen name="product/[id]" options={{ title: t('nav.product') }} />
                <Stack.Screen name="thank-you" options={{ title: t('thanks.navTitle') }} />
              </Stack.Protected>

              {/* Only for signed-in users */}
              <Stack.Protected guard={isAuthed} redirectTo="login">
                <Stack.Screen name="edit-profile" options={{ title: t('nav.editProfile') }} />
              </Stack.Protected>

              {/* Stats, products and events */}
              <Stack.Protected guard={admin} redirectTo="login">
                <Stack.Screen name="admin" options={{ headerShown: false }} />
                <Stack.Screen name="admin-product/[id]" options={{ title: t('nav.product') }} />
              </Stack.Protected>

              {/* Only for guests */}
              <Stack.Protected guard={!isAuthed} redirectTo={admin ? 'admin' : '(tabs)'}>
                <Stack.Screen name="login" options={{ title: t('nav.login'), header: authHeader }} />
                <Stack.Screen name="register" options={{ title: t('nav.register'), header: authHeader }} />
                <Stack.Screen name="forgot-password" options={{ title: t('nav.forgotPassword'), header: authHeader }} />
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
