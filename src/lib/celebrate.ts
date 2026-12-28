import { playSuccessSound } from './success-sound';

/** Feedback for a completed order. Native apps only play the sound: the confetti library needs a web canvas. */
export function celebrate() {
  playSuccessSound();
}
