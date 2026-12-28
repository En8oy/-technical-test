import { DateFilter } from '@/components/analytics';
import { pickDay } from '@/components/ui';
import i18n from '@/i18n';
import { fireEvent, renderWithProviders, screen } from '@/test/render';

describe('pickDay', () => {
  it('starts, ends and restarts a range', () => {
    const start = pickDay(undefined, '2026-12-10');
    expect(start).toEqual({ from: '2026-12-10' });
    const complete = pickDay(start, '2026-12-15');
    expect(complete).toEqual({ from: '2026-12-10', to: '2026-12-15' });
    expect(pickDay(complete, '2026-12-20')).toEqual({ from: '2026-12-20' });
    expect(pickDay(start, '2026-12-03')).toEqual({ from: '2026-12-03' });
  });
});

describe('DateFilter', () => {
  beforeAll(() => i18n.changeLanguage('en'));

  it('applies a quick range right away and a calendar range after confirming', async () => {
    const onChange = jest.fn();
    await renderWithProviders(<DateFilter value={{ from: '2026-03-02' }} onChange={onChange} />);
    await fireEvent.press(await screen.findByText('Yesterday'));
    expect(onChange).toHaveBeenLastCalledWith('yesterday');

    await fireEvent.press(screen.getByText('Mar 2, 2026'));
    await fireEvent.press(await screen.findByLabelText('Thursday, March 5, 2026'));
    expect(onChange).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByText('Apply'));
    expect(onChange).toHaveBeenLastCalledWith({ from: '2026-03-02', to: '2026-03-05' });
  });
});
