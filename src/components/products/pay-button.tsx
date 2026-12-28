import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';
import { Button, Text } from 'react-native-paper';

import { useToast } from '@/components/toast';
import type { CartLine } from '@/data/cart';
import { createPayment, isPaymentAvailable } from '@/data/payments';
import { useAsync } from '@/hooks/use-async';
import { useTheme } from '@/hooks/use-theme';
import { errorMessage } from '@/lib/errors';

/** Pays on Stripe's page with a test card. Not shown when the server has no Stripe key. */
export function PayButton({ lines }: { lines: CartLine[] }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const toast = useToast();
  const { data: available } = useAsync(isPaymentAvailable);
  const [opening, setOpening] = useState(false);
  if (!available) return null;

  const pay = async () => {
    setOpening(true);
    try {
      window.location.assign(await createPayment(lines));
    } catch (error) {
      toast(errorMessage(error));
    }
    setOpening(false);
  };
  return (
    <>
      <Button
        mode="contained"
        icon="credit-card-outline"
        loading={opening}
        disabled={opening || !lines.length}
        contentStyle={styles.cta}
        accessibilityLabel={t('payment.pay')}
        onPress={pay}>
        {t('payment.pay')}
      </Button>
      <Text variant="bodySmall" style={{ color: colors.textSecondary }}>
        {t('payment.testCard')}
      </Text>
    </>
  );
}

const styles = StyleSheet.create({ cta: { height: 48 } });
