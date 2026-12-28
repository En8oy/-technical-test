import { InstallBanner } from '@/components/install';
import { useInstallPrompt, type InstallPrompt } from '@/hooks/use-install-prompt';
import i18n from '@/i18n';
import { fireEvent, renderWithProviders, screen } from '@/test/render';

jest.mock('@/hooks/use-install-prompt');

const mockPrompt = (patch: Partial<InstallPrompt>) =>
  jest.mocked(useInstallPrompt).mockReturnValue({
    available: true,
    canInstall: false,
    device: 'ios',
    install: async () => true,
    ...patch,
  });

describe('InstallBanner', () => {
  beforeAll(async () => {
    await i18n.changeLanguage('en');
  });

  it('explains the steps of the current device when the browser has no install dialog', async () => {
    mockPrompt({ device: 'ios' });
    await renderWithProviders(<InstallBanner />);
    expect(screen.queryByRole('button', { name: 'Install' })).toBeNull();
    await fireEvent.press(await screen.findByRole('button', { name: 'How to install' }));
    expect(await screen.findByText(/Open this page in Safari/)).toBeOnTheScreen();
    await fireEvent.press(screen.getByText('Android'));
    expect(await screen.findByText(/Open this page in Chrome/)).toBeOnTheScreen();
  });

  it('opens the browser dialog when there is one', async () => {
    const install = jest.fn(async () => true);
    mockPrompt({ canInstall: true, device: 'android', install });
    await renderWithProviders(<InstallBanner />);
    await fireEvent.press(await screen.findByRole('button', { name: 'Install' }));
    expect(install).toHaveBeenCalledTimes(1);
  });

  it('stays hidden when it is already installed', async () => {
    mockPrompt({ available: false });
    await renderWithProviders(<InstallBanner />);
    expect(screen.queryByText('Install app')).toBeNull();
  });

  it('goes away when closed', async () => {
    mockPrompt({});
    await renderWithProviders(<InstallBanner />);
    await fireEvent.press(await screen.findByRole('button', { name: 'Hide install notice' }));
    expect(screen.queryByText('Install app')).toBeNull();
  });
});
