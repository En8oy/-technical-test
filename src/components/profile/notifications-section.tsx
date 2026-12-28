import { useTranslation } from 'react-i18next';
import { Button, Card, Divider, List, Switch } from 'react-native-paper';

import { Section } from '@/components/ui';
import { useInstallPrompt } from '@/hooks/use-install-prompt';
import { usePushNotifications } from '@/hooks/use-push-notifications';

/** Push notifications toggle + test, and the PWA install action when the browser offers it. */
export function NotificationsSection() {
  const { t } = useTranslation();
  const { support, permission, enabled, busy, enable, disable, sendTest } = usePushNotifications();
  const { canInstall, install } = useInstallPrompt();

  const description =
    support === 'unsupported'
      ? t('push.unsupported')
      : permission === 'denied'
        ? t('push.denied')
        : support === 'local-only'
          ? t('push.localOnly')
          : enabled
            ? t('push.descriptionOn')
            : t('push.descriptionOff');
  const toggleDisabled = busy || support === 'unsupported' || permission === 'denied';

  return (
    <Section title={t('profile.notifications')}>
      <Card mode="elevated">
        <List.Item
          title={t('push.title')}
          description={description}
          descriptionNumberOfLines={3}
          left={(p) => <List.Icon {...p} icon={enabled ? 'bell-ring-outline' : 'bell-outline'} />}
          right={() => (
            <Switch
              value={enabled}
              disabled={toggleDisabled}
              onValueChange={(on) => (on ? enable() : disable())}
              accessibilityLabel={t('push.title')}
            />
          )}
        />
        {enabled ? (
          <Card.Actions>
            <Button icon="send-outline" onPress={sendTest} disabled={busy}>
              {t('push.sendTest')}
            </Button>
          </Card.Actions>
        ) : null}
        {canInstall ? (
          <>
            <Divider />
            <List.Item
              title={t('pwa.install')}
              description={t('pwa.installDescription')}
              left={(p) => <List.Icon {...p} icon="download-outline" />}
              right={(p) => <List.Icon {...p} icon="chevron-right" />}
              onPress={install}
            />
          </>
        ) : null}
      </Card>
    </Section>
  );
}
