import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, IconButton, type ButtonProps } from 'react-native-paper';

import { useInstallPrompt } from '@/hooks/use-install-prompt';

import { InstallSheet } from './install-sheet';

type Props = Pick<ButtonProps, 'mode' | 'contentStyle'> & { iconOnly?: boolean; color?: string };

/** Opens the browser's install dialog, or the steps where there is none. Gone once installed. */
export function InstallButton({ iconOnly, color, mode, contentStyle }: Props) {
  const { t } = useTranslation();
  const { available, canInstall, device, install } = useInstallPrompt();
  const [showSteps, setShowSteps] = useState(false);
  if (!available) return null;

  const press = () => {
    if (canInstall)
      install().catch(() => setShowSteps(true)); // the browser can refuse to open its dialog
    else setShowSteps(true);
  };
  return (
    <>
      {iconOnly ? (
        <IconButton icon="download" size={20} iconColor={color} onPress={press} accessibilityLabel={t('pwa.install')} />
      ) : (
        <Button
          compact={!mode}
          mode={mode}
          contentStyle={contentStyle}
          icon="download"
          textColor={color}
          onPress={press}
          accessibilityLabel={t('pwa.install')}>
          {t('pwa.install')}
        </Button>
      )}
      <InstallSheet visible={showSteps} onDismiss={() => setShowSteps(false)} device={device} />
    </>
  );
}
