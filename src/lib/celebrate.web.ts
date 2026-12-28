import confetti from 'canvas-confetti';

import { brand } from '@/config/brand';

import { playSuccessSound } from './success-sound';

const BURST: confetti.Options = {
  particleCount: 80,
  spread: 70,
  startVelocity: 55,
  colors: [brand.colors.primary, brand.colors.secondary, '#FFFFFF'],
  disableForReducedMotion: true,
};

/**
 * Feedback for a completed order: confetti from both sides and a chime. Call it from the press that places the
 * order, because browsers only allow sound after a user action. The canvas ignores clicks and removes itself.
 */
export function celebrate() {
  playSuccessSound();
  void confetti({ ...BURST, angle: 60, origin: { x: 0, y: 0.8 } });
  void confetti({ ...BURST, angle: 120, origin: { x: 1, y: 0.8 } });
}
