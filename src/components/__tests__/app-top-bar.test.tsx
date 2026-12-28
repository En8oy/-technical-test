import { AppTopBar } from '@/components/navigation';
import { brand } from '@/config/brand';
import i18n from '@/i18n';
import { fireEvent, renderWithProviders, screen } from '@/test/render';
import { tabProps } from '@/test/tab-props';

describe('AppTopBar', () => {
  beforeAll(() => i18n.changeLanguage('en'));

  it('shows the brand, the tabs and a badge', async () => {
    await renderWithProviders(<AppTopBar {...tabProps(jest.fn(), 3)} />);
    expect(await screen.findByText(brand.name)).toBeOnTheScreen();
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

  it('compact: hides the brand name, keeps the tabs', async () => {
    await renderWithProviders(<AppTopBar {...tabProps()} compact />);
    expect(await screen.findByRole('tab', { name: 'Explore' })).toBeOnTheScreen();
    expect(screen.queryByText(brand.name)).toBeNull();
  });
});
