import { AppSidebar } from '@/components/navigation';
import { brand } from '@/config/brand';
import i18n from '@/i18n';
import { fireEvent, renderWithProviders, screen } from '@/test/render';
import { tabProps } from '@/test/tab-props';

describe('AppSidebar', () => {
  beforeAll(() => i18n.changeLanguage('en'));

  it('shows the brand, the tabs and the secondary links', async () => {
    await renderWithProviders(<AppSidebar {...tabProps()} />);
    expect(await screen.findByText(brand.name)).toBeOnTheScreen();
    expect(screen.getByRole('tab', { name: 'Home', selected: true })).toBeOnTheScreen();
    expect(screen.getByRole('tab', { name: 'Explore', selected: false })).toBeOnTheScreen();
    expect(screen.getByText('Terms and conditions')).toBeOnTheScreen();
  });

  it('navigates to the pressed tab', async () => {
    const navigateToTab = jest.fn();
    await renderWithProviders(<AppSidebar {...tabProps(navigateToTab)} />);
    await fireEvent.press(await screen.findByRole('tab', { name: 'Explore' }));
    expect(navigateToTab).toHaveBeenCalledWith('explore-1');
  });

  it('rail: icon rail without visible labels, still accessible by name', async () => {
    await renderWithProviders(<AppSidebar {...tabProps()} rail />);
    expect(await screen.findByRole('tab', { name: 'Explore' })).toBeOnTheScreen();
    expect(screen.queryByText('Explore')).toBeNull();
    expect(screen.queryByText(brand.name)).toBeNull();
  });
});
