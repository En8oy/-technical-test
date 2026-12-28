import { Text } from 'react-native';

import { Can } from '@/components/can';
import { visibleTabs } from '@/components/navigation/visible-tabs';
import { renderWithProviders, screen } from '@/test/render';
import { tabProps } from '@/test/tab-props';

describe('visibleTabs', () => {
  it('skips tabs hidden with href: null and keeps state indexes', () => {
    const props = tabProps();
    props.descriptors['home-1'].options.tabBarItemStyle = { display: 'none' };
    expect(visibleTabs(props).map((v) => [v.route.name, v.index])).toEqual([['explore', 1]]);
  });
});

describe('Can', () => {
  it('hides content without a signed-in user (no role)', async () => {
    await renderWithProviders(
      <Can permission="items.manage" fallback={<Text>no access</Text>}>
        <Text>secret</Text>
      </Can>,
    );
    expect(await screen.findByText('no access')).toBeOnTheScreen();
    expect(screen.queryByText('secret')).toBeNull();
  });
});
