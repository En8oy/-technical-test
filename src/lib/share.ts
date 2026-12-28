import { Share } from 'react-native';

import { brand } from '@/config/brand';

/** Opens the system share sheet with a link to an in-app path. */
export async function sharePath(path: string, title: string): Promise<'shared' | 'copied' | 'dismissed'> {
  const url = brand.company.website + path;
  const result = await Share.share({ title, message: `${title}\n${url}` });
  return result.action === Share.dismissedAction ? 'dismissed' : 'shared';
}
