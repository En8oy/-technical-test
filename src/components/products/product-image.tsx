import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View, type DimensionValue } from 'react-native';

import { Radius } from '@/constants/theme';
import { pictureUrl, type PictureSize } from '@/data/product';

type Props = { picture: string; size?: PictureSize; width?: DimensionValue; faded?: boolean; priority?: 'high' };

/**
 * Product picture on a white tile (the photos have a white background, also in dark mode).
 * Falls back to the size the API links to if a bigger one is missing.
 */
export function ProductImage({ picture, size = 'M', width = '100%', faded, priority }: Props) {
  const [failed, setFailed] = useState(false);
  return (
    <View style={[styles.tile, { width }]}>
      <Image
        source={failed ? picture : pictureUrl(picture, size)}
        style={[styles.image, faded && styles.faded]}
        contentFit="contain"
        transition={150}
        recyclingKey={picture}
        priority={priority}
        onError={() => setFailed(true)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { aspectRatio: 8 / 5, backgroundColor: '#FFFFFF', borderRadius: Radius.sm, overflow: 'hidden', padding: 6 },
  image: { width: '100%', height: '100%' }, // expo-image collapses with flex on web
  faded: { opacity: 0.4 },
});
