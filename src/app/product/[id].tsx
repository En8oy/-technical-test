import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { IconButton, Text } from 'react-native-paper';

import {
  AddToCart,
  CartButton,
  Price,
  ProductImage,
  ProductRecommendations,
  ProductSpecs,
  Rating,
  StockLabel,
} from '@/components/products';
import { DetailSkeleton } from '@/components/screen-skeletons';
import { useToast } from '@/components/toast';
import { EmptyState, ErrorState, Screen } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import type { Product } from '@/data/product';
import { pricePerGb } from '@/data/product-query';
import { useProductTracking } from '@/hooks/use-analytics';
import { useCart } from '@/hooks/use-cart';
import { useCatalog } from '@/hooks/use-catalog';
import { useResponsive } from '@/hooks/use-responsive';
import { useTheme } from '@/hooks/use-theme';
import { errorMessage } from '@/lib/errors';
import { formatMoney } from '@/lib/format';
import { logger } from '@/lib/logger';
import { sharePath } from '@/lib/share';

/** PRODUCT DETAIL. Also the target of shared links, so it handles opening cold and unknown products. */
export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const { byId, status, error, reload } = useCatalog();
  const product = byId.get(id);

  if (product) return <ProductDetail product={product} />;
  if (status === 'loading' || status === 'loadingMore') return <DetailSkeleton />;
  // With pages missing we can't tell if it exists: offer a retry instead of saying it doesn't
  if (status !== 'ready') return <ErrorState message={errorMessage(error)} onRetry={() => reload()} />;
  return (
    <EmptyState
      icon="package-variant-closed-remove"
      title={t('product.notFoundTitle')}
      message={t('product.notFoundMessage')}
      actionLabel={t('product.seeCatalog')}
      onAction={() => router.replace('/')}
    />
  );
}

function ProductDetail({ product }: { product: Product }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { isWide } = useResponsive();
  const { qtyOf } = useCart();
  const toast = useToast();
  const qty = qtyOf(product.id);
  useProductTracking(product);

  const share = async () => {
    try {
      if ((await sharePath(`/product/${product.id}`, product.name)) === 'copied') toast(t('product.linkCopied'));
    } catch (error) {
      logger.error(error, { source: 'share' });
      toast(t('product.shareFailed'));
    }
  };

  const purchase = (
    <View style={styles.purchase}>
      <View style={styles.flex}>
        <Price product={product} large />
        {qty > 0 && qty >= product.stock ? (
          <Text variant="labelMedium" style={{ color: colors.warning }}>
            {t('product.allInCart')}
          </Text>
        ) : (
          <StockLabel stock={product.stock} detailed />
        )}
      </View>
      <View style={styles.action}>
        <AddToCart product={product} />
      </View>
    </View>
  );

  return (
    <Screen width="wide" footer={isWide ? undefined : purchase}>
      <Stack.Screen
        options={{
          title: product.name,
          headerRight: () => (
            <View style={styles.headerActions}>
              <IconButton
                icon="share-variant-outline"
                style={styles.headerButton}
                onPress={share}
                accessibilityLabel={t('product.share')}
              />
              <CartButton />
            </View>
          ),
        }}
      />
      <View style={[styles.layout, isWide && styles.layoutWide]}>
        <View style={isWide && styles.flex}>
          <ProductImage picture={product.picture} size="L" faded={product.stock <= 0} priority="high" />
        </View>
        <View style={[styles.info, isWide && styles.flex]}>
          <Text variant="headlineSmall" style={styles.bold} accessibilityRole="header">
            {product.name}
          </Text>
          <Rating product={product} />
          {product.capacityGb ? (
            <Text variant="bodyMedium" style={{ color: colors.textSecondary }}>
              {t('product.pricePerGb', { price: formatMoney(pricePerGb(product)) })}
            </Text>
          ) : null}
          {isWide ? purchase : null}
          <ProductSpecs product={product} />
        </View>
      </View>
      <ProductRecommendations product={product} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  layout: { gap: Spacing.lg },
  layoutWide: { flexDirection: 'row', gap: Spacing.xxl, alignItems: 'flex-start' },
  info: { gap: Spacing.sm },
  bold: { fontWeight: '700' },
  purchase: { flexDirection: 'row', alignItems: 'center', gap: Spacing.lg },
  action: { width: 156 },
  headerActions: { flexDirection: 'row', alignItems: 'center', paddingRight: Spacing.sm },
  headerButton: { margin: 0, width: 44, height: 44 },
});
