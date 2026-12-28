import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';
import { Button, Dialog, Portal, Text } from 'react-native-paper';

import { useTheme } from '@/hooks/use-theme';
import { onColor } from '@/lib/color';

type Props = {
  visible: boolean;
  onDismiss: () => void;
  /** may be async: the confirm button shows a spinner until it settles */
  onConfirm: () => void | Promise<void>;
  title: string;
  message?: string;
  confirmLabel: string;
  /** 'danger' paints the confirm button with the error color (delete, sign out…) */
  tone?: 'default' | 'danger';
};

/** Yes/no confirmation (delete, discard, sign out). Closes itself after onConfirm resolves. */
export function ConfirmDialog({
  visible,
  onDismiss,
  onConfirm,
  title,
  message,
  confirmLabel,
  tone = 'default',
}: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
      onDismiss();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Portal>
      <Dialog visible={visible} onDismiss={busy ? undefined : onDismiss} style={styles.dialog}>
        <Dialog.Title>{title}</Dialog.Title>
        {message ? (
          <Dialog.Content>
            <Text variant="bodyMedium">{message}</Text>
          </Dialog.Content>
        ) : null}
        <Dialog.Actions>
          <Button onPress={onDismiss} disabled={busy}>
            {t('common.cancel')}
          </Button>
          <Button
            mode="contained"
            onPress={confirm}
            loading={busy}
            disabled={busy}
            buttonColor={tone === 'danger' ? colors.danger : undefined}
            textColor={tone === 'danger' ? onColor(colors.danger) : undefined}>
            {confirmLabel}
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}

const styles = StyleSheet.create({ dialog: { maxWidth: 420, width: '90%', alignSelf: 'center' } });
