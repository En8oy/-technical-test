import { Image } from 'expo-image';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Button, Chip, Icon, IconButton, Text } from 'react-native-paper';

import { FavoriteButton, itemImage } from '@/components/items';
import { FadeInView } from '@/components/motion';
import { DetailSkeleton } from '@/components/screen-skeletons';
import { useToast } from '@/components/toast';
import { ConfirmDialog, EmptyState, ErrorState, Screen } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { itemsRepo } from '@/data/items';
import { useAppStore } from '@/data/store';
import { useAccess } from '@/hooks/use-access';
import { useRepositoryItem } from '@/hooks/use-repository-item';
import { useResponsive } from '@/hooks/use-responsive';
import { useTheme } from '@/hooks/use-theme';
import { errorMessage } from '@/lib/errors';
import { formatDate, formatMoney } from '@/lib/format';

/**
 * DETAILS: TEMPLATE PAGE. Image + info (side by side on wide screens), add to cart,
 * favorite, edit and delete (confirm dialog). Refreshes itself after an edit.
 */
export default function DetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { isWide } = useResponsive();
  const toast = useToast();
  const { addToCart, cart } = useAppStore();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { can } = useAccess();
  const { data: item, loading, error, reload } = useRepositoryItem(itemsRepo, id);

  if (loading && !item) return <DetailSkeleton />;
  if (error && !item) return <ErrorState message={errorMessage(error)} onRetry={reload} />;
  if (!item)
    return (
      <EmptyState icon="help-circle-outline" title={t('nav.notFound')} message={t('details.notFoundMessage', { id })} />
    );

  const inCart = cart.find((l) => l.id === item.id)?.qty ?? 0;
  const soldOut = item.stock <= 0 || inCart >= item.stock;

  const cta = (
    <Button
      mode="contained"
      icon={item.stock > 0 ? 'cart-plus' : 'cart-off'}
      disabled={soldOut}
      contentStyle={styles.cta}
      onPress={() => {
        addToCart({ id: item.id, title: item.title, price: item.price, image: itemImage(item), maxQty: item.stock });
        toast({
          message: t('details.addedToCart'),
          action: { label: t('nav.cart'), onPress: () => router.navigate('/cart') },
        });
      }}>
      {item.stock > 0 ? t('details.addToCart') : t('details.outOfStock')}
    </Button>
  );

  return (
    <Screen width="wide" footer={isWide || !can('cart.use') ? undefined : cta}>
      <Stack.Screen
        options={{
          title: item.title,
          headerRight: () =>
            can('items.manage') ? (
              <View style={styles.headerActions}>
                <IconButton
                  icon="pencil-outline"
                  onPress={() => router.push({ pathname: '/items/[id]/edit', params: { id: item.id } })}
                  accessibilityLabel={t('details.edit')}
                />
                <IconButton
                  icon="delete-outline"
                  iconColor={colors.danger}
                  onPress={() => setConfirmDelete(true)}
                  accessibilityLabel={t('common.delete')}
                />
              </View>
            ) : null,
        }}
      />
      <View style={[styles.layout, isWide && styles.layoutWide]}>
        <FadeInView style={[styles.imageWrap, isWide && styles.imageWide]}>
          <Image source={itemImage(item)} style={styles.image} contentFit="cover" transition={200} />
          {can('favorites.use') ? (
            <View style={styles.favorite}>
              <FavoriteButton id={item.id} mode="contained" />
            </View>
          ) : null}
        </FadeInView>
        <FadeInView index={1} style={[styles.info, isWide && styles.infoWide]}>
          <View style={styles.chips}>
            <Chip compact>{t(`items.categories.${item.category}`)}</Chip>
            {item.tags.map((tag) => (
              <Chip compact key={tag} mode="outlined">
                {t(`items.tags.${tag}`)}
              </Chip>
            ))}
            {!item.active ? (
              <Chip compact icon="eye-off-outline" mode="outlined">
                {t('details.hidden')}
              </Chip>
            ) : null}
          </View>
          <Text variant="headlineSmall" style={styles.bold}>
            {item.title}
          </Text>
          <Text variant="headlineMedium" style={[styles.bold, { color: colors.primary }]}>
            {formatMoney(item.price)}
          </Text>
          <View style={styles.metaRow}>
            <Meta icon="tag-outline" text={t(`items.conditions.${item.condition}`)} />
            <Meta
              icon="package-variant-closed"
              text={item.stock > 0 ? t('details.inStock', { count: item.stock }) : t('details.outOfStock')}
              color={item.stock > 0 ? colors.success : colors.danger}
            />
            <Meta icon="calendar-outline" text={t('details.releasedOn', { date: formatDate(item.releaseDate) })} />
          </View>
          {item.description ? <Text variant="bodyLarge">{item.description}</Text> : null}
          {isWide && can('cart.use') ? <View style={styles.inlineCta}>{cta}</View> : null}
        </FadeInView>
      </View>

      <ConfirmDialog
        visible={confirmDelete}
        onDismiss={() => setConfirmDelete(false)}
        title={t('details.deleteTitle')}
        message={t('details.deleteMessage', { title: item.title })}
        confirmLabel={t('common.delete')}
        tone="danger"
        onConfirm={async () => {
          try {
            await itemsRepo.remove(item.id);
            toast(t('details.deleted'));
            if (router.canGoBack()) router.back();
            else router.replace('/explore');
          } catch (e) {
            toast(errorMessage(e));
          }
        }}
      />
    </Screen>
  );
}

function Meta({ icon, text, color }: { icon: string; text: string; color?: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.meta}>
      <Icon source={icon} size={18} color={color ?? colors.textSecondary} />
      <Text variant="bodyMedium" style={{ color: color ?? colors.textSecondary }}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  layout: { gap: Spacing.lg },
  layoutWide: { flexDirection: 'row', gap: Spacing.xxl, alignItems: 'flex-start' },
  imageWrap: { width: '100%' },
  image: { width: '100%', aspectRatio: 16 / 10, borderRadius: Radius.lg },
  imageWide: { flex: 1.2 },
  favorite: { position: 'absolute', top: Spacing.sm, right: Spacing.sm },
  info: { gap: Spacing.sm },
  infoWide: { flex: 1, paddingTop: Spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  bold: { fontWeight: '700' },
  metaRow: { gap: Spacing.xs, marginVertical: Spacing.xs },
  meta: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  inlineCta: { marginTop: Spacing.lg, alignSelf: 'flex-start', minWidth: 280 },
  cta: { paddingVertical: Spacing.xs },
  headerActions: { flexDirection: 'row' },
});
