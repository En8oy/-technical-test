import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useToast } from '@/components/toast';
import { registerPushDevice, unregisterPushDevice } from '@/data/push';
import { usePersistedState } from '@/hooks/use-persisted-state';
import { errorMessage } from '@/lib/errors';
import { logger } from '@/lib/logger';
import * as push from '@/lib/push';
import type { PushPermission } from '@/lib/push.types';

/**
 * Push notifications for the current device: support, permission, on/off and a test.
 * Platform details live in src/lib/push(.web).ts; the backend call in src/data/push.ts.
 */
export function usePushNotifications() {
  const { t } = useTranslation();
  const toast = useToast();
  const [optedIn, setOptedIn] = usePersistedState('push.enabled', false);
  const [permission, setPermission] = useState<PushPermission>('default');
  const [busy, setBusy] = useState(false);
  const support = push.pushSupport();

  // Permission can change outside the app (browser/OS settings): read it on mount.
  useEffect(() => {
    push.getPermission().then(setPermission);
  }, []);

  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    try {
      await task();
    } catch (error) {
      logger.error(error, { where: 'usePushNotifications' });
      toast(errorMessage(error));
    } finally {
      setPermission(await push.getPermission());
      setBusy(false);
    }
  };

  const enable = () =>
    run(async () => {
      const registration = await push.subscribe(); // null = local notifications only
      if (registration) await registerPushDevice(registration);
      setOptedIn(true);
      toast(t('push.enabled'));
    });

  const disable = () =>
    run(async () => {
      await push.unsubscribe();
      await unregisterPushDevice();
      setOptedIn(false);
      toast(t('push.disabled'));
    });

  const sendTest = () =>
    run(() => push.showLocalNotification({ title: t('push.testTitle'), body: t('push.testBody'), url: '/profile' }));

  return { support, permission, enabled: optedIn && permission === 'granted', busy, enable, disable, sendTest };
}
