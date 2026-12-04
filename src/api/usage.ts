import type { UsageEvent, UsageEventName } from '@/types';

import { getApiClient } from './client';

/**
 * Log a usage event. Fire and forget: never throws, never blocks the UI.
 * Never pass financial figures, tokens or personal data in props.
 */
export function logEvent(name: UsageEventName, props?: UsageEvent['props']): void {
  const event: UsageEvent = { name, at: new Date().toISOString(), ...(props ? { props } : {}) };
  getApiClient()
    .logEvent(event)
    .catch(() => {
      // Usage logging must never break the app.
    });
}
