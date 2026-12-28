/**
 * APP ERRORS: errors carry a translation KEY (+ params) instead of a sentence,
 * so the UI shows them in the current language.
 *   throw new AppError('auth.errors.invalidCredentials');
 *   <HelperText>{errorMessage(error)}</HelperText>
 */
import i18n, { type TranslationKey } from '@/i18n';

export class AppError extends Error {
  constructor(
    public key: TranslationKey,
    public params?: Record<string, unknown>,
  ) {
    super(key);
    this.name = 'AppError';
  }
}

/** Human-readable, translated message for anything that was thrown. */
export function errorMessage(error: unknown): string {
  if (error instanceof AppError) return String(i18n.t(error.key, error.params as never));
  // Non-AppError messages: translated if they happen to be a key, shown as-is otherwise.
  if (error instanceof Error && error.message) return String(i18n.t(error.message as TranslationKey));
  return i18n.t('errors.generic');
}
