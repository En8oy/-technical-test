import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';

import { FadeInView } from '@/components/motion/fade-in-view';

/**
 * Web: React Native Web's stack doesn't animate route changes, so each page
 * fades and slides in slightly when it mounts (respects "reduce motion").
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <FadeInView offset={12} duration={260} style={styles.fill}>
      {children}
    </FadeInView>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
