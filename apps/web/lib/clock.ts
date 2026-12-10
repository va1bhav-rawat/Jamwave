import { ClockSync } from '@jamwave/shared';

/** Single estimator of the server clock shared by every component in the tab. */
export const clock = new ClockSync();

/**
 * This device's time in epoch ms, read from the monotonic timer. Unlike `Date.now()` it never
 * jumps when the system clock is adjusted mid-jam, which would otherwise show up as sudden drift.
 * It can stand still while the device sleeps, so the offset is measured afresh on wake.
 */
export function localNow(): number {
  if (typeof performance === 'undefined') return Date.now();
  return performance.timeOrigin + performance.now();
}

export function serverNow(): number {
  return clock.now(localNow());
}
