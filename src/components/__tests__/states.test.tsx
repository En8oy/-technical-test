import { EmptyState, ErrorState } from '@/components/ui';
import i18n from '@/i18n';
import { fireEvent, renderWithProviders, screen } from '@/test/render';

describe('EmptyState', () => {
  it('renders title, message and fires the action', async () => {
    const onAction = jest.fn();
    // RNTL v14: render and fireEvent are async → always await them
    await renderWithProviders(
      <EmptyState title="No results" message="Try another search" actionLabel="Clear" onAction={onAction} />,
    );

    expect(await screen.findByText('No results')).toBeOnTheScreen();
    expect(screen.getByText('Try another search')).toBeOnTheScreen();

    await fireEvent.press(screen.getByText('Clear'));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});

describe('ErrorState', () => {
  it('shows translated defaults in the current language', async () => {
    await i18n.changeLanguage('es');
    await renderWithProviders(<ErrorState onRetry={() => {}} />);
    expect(await screen.findByText('Algo salió mal')).toBeOnTheScreen();
    expect(screen.getByText('Reintentar')).toBeOnTheScreen();
  });
});
