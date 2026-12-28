import { createAudioPlayer, type AudioPlayer } from 'expo-audio';

import { logger } from './logger';

let player: AudioPlayer | undefined;

/** Short chime. Kept in memory so it can play again; a sound that fails must never break the purchase. */
export function playSuccessSound() {
  try {
    if (player) void player.seekTo(0);
    else player = createAudioPlayer(require('../../assets/sounds/order-success.mp3'));
    player.play();
  } catch (error) {
    logger.warn('Success sound failed', error);
  }
}
