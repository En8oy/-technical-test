import { storage } from '@/lib/storage';

import { sendToPostHog } from './posthog';
import { createTracker } from './tracker';

export * from './date-range';
export * from './events';
export * from './product-report';
export * from './rank';
export * from './stats';

export const analytics = createTracker({ storage, send: sendToPostHog });
export const track = analytics.track;
