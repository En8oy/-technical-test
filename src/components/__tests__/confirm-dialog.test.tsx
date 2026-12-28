import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { ConfirmDialog } from '@/components/ui';
import { renderWithProviders } from '@/test/render';

describe('ConfirmDialog', () => {
  it('runs onConfirm and then closes', async () => {
    const onConfirm = jest.fn().mockResolvedValue(undefined);
    const onDismiss = jest.fn();
    await renderWithProviders(
      <ConfirmDialog visible title="Delete?" confirmLabel="Delete" onConfirm={onConfirm} onDismiss={onDismiss} />,
    );
    await fireEvent.press(screen.getByText('Delete'));
    await waitFor(() => expect(onDismiss).toHaveBeenCalled());
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
