/** Native: apps are installed from the stores, so there is no install prompt. */
export function useInstallPrompt() {
  return { canInstall: false, install: async () => false };
}
