import { StyleSheet, View } from 'react-native';

import { Screen, Skeleton, SkeletonGroup, SkeletonText } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useResponsive } from '@/hooks/use-responsive';

/** Product detail placeholder: image + info (side by side on wide screens). */
export function DetailSkeleton() {
  const { isWide } = useResponsive();
  return (
    <Screen width="wide" scroll={false}>
      <SkeletonGroup style={[styles.gap, isWide && styles.detailWide]}>
        <Skeleton aspectRatio={8 / 5} radius={Radius.lg} style={isWide ? styles.flex : undefined} />
        <View style={[styles.gapSm, isWide && styles.flex]}>
          <Skeleton width={110} height={26} radius={Radius.md} />
          <Skeleton width="70%" height={28} />
          <Skeleton width={180} height={40} />
          <Skeleton width={50} height={14} />
          <SkeletonText lines={3} />
          {isWide ? <Skeleton width={280} height={48} radius={Radius.lg} style={styles.cta} /> : null}
        </View>
      </SkeletonGroup>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gap: { gap: Spacing.lg },
  gapSm: { gap: Spacing.sm },
  detailWide: { flexDirection: 'row', gap: Spacing.xxl, alignItems: 'flex-start' },
  cta: { marginTop: Spacing.lg },
});
