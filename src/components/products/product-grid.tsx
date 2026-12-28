import type { ReactElement } from 'react';
import { FlatList, StyleSheet, View, type FlatListProps } from 'react-native';

import { Skeleton, SkeletonGroup } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import type { Product } from '@/data/product';
import { ContentWidth, useResponsive } from '@/hooks/use-responsive';
import { useTheme } from '@/hooks/use-theme';

import { ProductCard } from './product-card';

/** Two columns on phones: comparing drives side by side beats one big photo per screen. */
function useProductColumns(dense = false) {
  const { width } = useResponsive();
  if (dense) return width < 640 ? 2 : width < 1024 ? 4 : 6;
  return width < 640 ? 2 : width < 1024 ? 3 : 4;
}

type Props = Omit<FlatListProps<Product>, 'renderItem' | 'numColumns' | 'data'> & {
  products: Product[];
  header?: ReactElement;
  /** Smaller cards on wide screens, to compare many products at once */
  dense?: boolean;
  /** Default: the store card */
  renderProduct?: (product: Product) => ReactElement;
};

/** Virtualized product grid: only the rows near the screen are mounted, whatever the catalog size. */
export function ProductGrid({
  products,
  header,
  dense,
  renderProduct = (product) => <ProductCard product={product} />,
  ...rest
}: Props) {
  const { colors } = useTheme();
  const { gutter } = useResponsive();
  const columns = useProductColumns(dense);
  return (
    <FlatList
      key={columns} // FlatList can't change numColumns on the fly
      data={products}
      numColumns={columns}
      keyExtractor={(product) => product.id}
      renderItem={({ item }) => (
        <View style={[styles.cell, { width: `${100 / columns}%` }]}>{renderProduct(item)}</View>
      )}
      ListHeaderComponent={header}
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.content, { paddingHorizontal: gutter - HALF_GAP }]}
      initialNumToRender={columns * 3}
      maxToRenderPerBatch={8}
      windowSize={7}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      {...rest}
    />
  );
}

/** Same layout as the grid, so nothing jumps when the products arrive. */
export function ProductGridSkeleton() {
  const { colors } = useTheme();
  const { gutter } = useResponsive();
  const columns = useProductColumns();
  return (
    <SkeletonGroup style={[styles.content, styles.skeletons, { paddingHorizontal: gutter - HALF_GAP }]}>
      {Array.from({ length: columns * 3 }, (_, i) => (
        <View key={i} style={[styles.cell, { width: `${100 / columns}%` }]}>
          <View style={[styles.skeleton, { backgroundColor: colors.surface }]}>
            <Skeleton aspectRatio={8 / 5} />
            <Skeleton width="85%" height={16} />
            <Skeleton width="60%" height={12} />
            <Skeleton width="50%" height={20} />
            <Skeleton height={44} radius={Radius.md} />
          </View>
        </View>
      ))}
    </SkeletonGroup>
  );
}

const HALF_GAP = Spacing.xs;

const styles = StyleSheet.create({
  content: {
    width: '100%',
    maxWidth: ContentWidth.wide,
    alignSelf: 'center',
    paddingVertical: Spacing.xs,
    flexGrow: 1,
  },
  cell: { padding: HALF_GAP },
  skeletons: { flexDirection: 'row', flexWrap: 'wrap', paddingTop: 44 },
  skeleton: { borderRadius: Radius.lg, padding: Spacing.sm, gap: Spacing.md },
});
