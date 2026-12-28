export type InstallDevice = 'ios' | 'android' | 'desktop';

export type InstallPrompt = {
  /** The site is open in a browser and can still be installed */
  available: boolean;
  /** The browser offers its own install dialog: `install()` opens it */
  canInstall: boolean;
  device: InstallDevice;
  install: () => Promise<boolean>;
};

/** Native: apps are installed from the stores, so there is no install prompt. */
export function useInstallPrompt(): InstallPrompt {
  return { available: false, canInstall: false, device: 'ios', install: async () => false };
}
