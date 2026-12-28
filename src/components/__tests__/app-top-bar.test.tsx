import { AppTopBar, StackTopBar } from '@/components/navigation';
import { brand } from '@/config/brand';
import i18n from '@/i18n';
import { fireEvent, renderWithProviders, screen } from '@/test/render';
import { tabProps } from '@/test/tab-props';

describe('AppTopBar', () => {
  beforeAll(() => i18n.changeLanguage('en'));

  it('shows the brand, the tabs and a badge', async () => {
    await renderWithProviders(<AppTopBar {...tabProps(jest.fn(), 3)} />);
    expect(await screen.findByLabelText(brand.name)).toBeOnTheScreen();
    expect(screen.getByRole('tab', { name: 'Home', selected: true })).toBeOnTheScreen();
    expect(screen.getByRole('tab', { name: 'Explore', selected: false })).toBeOnTheScreen();
    expect(screen.getByText('3')).toBeOnTheScreen();
  });

  it('navigates to the pressed tab', async () => {
    const navigateToTab = jest.fn();
    await renderWithProviders(<AppTopBar {...tabProps(navigateToTab)} />);
    await fireEvent.press(await screen.findByRole('tab', { name: 'Explore' }));
    expect(navigateToTab).toHaveBeenCalledWith('explore-1');
  });

  it('keeps the store navigation and the sign-in button on screens outside the tabs', async () => {
    await renderWithProviders(<StackTopBar title="Kingston NV3" />);
    expect(await screen.findByRole('tab', { name: 'Catalog' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeOnTheScreen();
    expect(screen.getByText('Kingston NV3')).toBeOnTheScreen();
  });

  it('has no back row when the screen shows its own title', async () => {
    await renderWithProviders(<StackTopBar />);
    expect(await screen.findByRole('tab', { name: 'Catalog' })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull();
  });

  it('compact: keeps the logo and the tabs', async () => {
    await renderWithProviders(<AppTopBar {...tabProps()} compact />);
    expect(await screen.findByRole('tab', { name: 'Explore' })).toBeOnTheScreen();
    expect(screen.getByLabelText(brand.name)).toBeOnTheScreen();
  });
});
