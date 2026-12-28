import { storage } from '@/lib/storage';

import { sendToPostHog } from './posthog';
import { createTracker } from './tracker';

export * from './events';
export * from './rank';
export * from './stats';

export const analytics = createTracker({ storage, send: sendToPostHog });
export const track = analytics.track;
