import type { ReactNode } from 'react';

/**
 * Native: no-op. iOS/Android already animate screen changes natively
 * (Stack `animation` / Tabs `animation` options in the layouts).
 * The web version lives in page-transition.web.tsx.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
