import { router } from 'expo-router';
import { Button } from 'react-native-paper';

import { brand } from '@/config/brand';
import { useAppStore } from '@/data/store';
import { useSignOut } from '@/hooks/use-sign-out';
import { fireEvent, renderWithProviders, screen, waitFor } from '@/test/render';

jest.mock('expo-router', () => ({ ...jest.requireActual('expo-router'), router: { dismissTo: jest.fn() } }));

function Session() {
  const { user, signIn } = useAppStore();
  const signOut = useSignOut();
  return (
    <>
      <Button onPress={() => signIn(brand.demoUser.email, brand.demoUser.password)}>Enter</Button>
      <Button onPress={signOut}>{user ? 'Leave' : 'Guest'}</Button>
    </>
  );
}

it('signs out and goes back to the catalog', async () => {
  await renderWithProviders(<Session />);
  await fireEvent.press(await screen.findByText('Enter'));
  await fireEvent.press(await screen.findByText('Leave', {}, { timeout: 3000 }));
  await waitFor(() => expect(screen.getByText('Guest')).toBeOnTheScreen());
  expect(router.dismissTo).toHaveBeenCalledWith('/');
});
