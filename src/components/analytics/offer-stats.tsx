import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { Spacing } from '@/constants/theme';
import type { OfferStats as Stats } from '@/data/analytics';
import { useTheme } from '@/hooks/use-theme';

import { Panel } from './panel';

const LIMIT = 8;

/** Which upsells and downsells work, and between which products. */
export function OfferStats({ title, offers }: { title: string; offers: Stats[] }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  return (
    <Panel title={title}>
      {offers.length ? null : <Text variant="bodyMedium">{t('admin.offersEmpty')}</Text>}
      {offers.slice(0, LIMIT).map((offer) => (
        <View key={offer.key} style={styles.offer}>
          <Text variant="labelMedium" style={{ color: colors.textSecondary }}>
            {t(`admin.offerKinds.${offer.kind}`)}
          </Text>
          <Text variant="titleSmall">{offer.toProductName}</Text>
          <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
            {t('admin.offerFrom', { name: offer.fromProductName })}
          </Text>
          <Text variant="bodyMedium">
            {t('admin.offerRate', { accepted: offer.accepted, shown: offer.shown, opened: offer.opened })}
          </Text>
        </View>
      ))}
    </Panel>
  );
}

const styles = StyleSheet.create({ offer: { gap: Spacing.xs } });
