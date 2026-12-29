import React from 'react';
import { Image, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useAppTheme } from '@/context/ThemeContext';
import { brandLogoLayout, BRAND_WATERMARK_OPACITY } from '@/constants/brand';

const DOODLE_OPACITY = { light: 0.07, dark: 0.1 } as const;

/**
 * Persistent pure health/wellness doodle wallpaper merged with the centered
 * Clean Vitality green DHA logo watermark. Rendered behind screen content,
 * non-interactive, and automatically adapted for light and dark themes.
 */
export function BrandWatermark() {
  const { isDark } = useAppTheme();
  const { width, height } = useWindowDimensions();
  const box = brandLogoLayout(width, height);
  const logoOpacity = isDark ? BRAND_WATERMARK_OPACITY.dark : BRAND_WATERMARK_OPACITY.light;
  const doodleOpacity = isDark ? DOODLE_OPACITY.dark : DOODLE_OPACITY.light;

  const doodleSource = isDark
    ? require('../../../assets/images/dha-doodle-dark.png')
    : require('../../../assets/images/dha-doodle-light.png');
  const logoSource = isDark
    ? require('../../../assets/images/dha-logo-green-dark.png')
    : require('../../../assets/images/dha-logo-green-light.png');

  return (
    <View pointerEvents="none" accessible={false} style={styles.layer}>
      <Image
        source={doodleSource}
        resizeMode="cover"
        style={[styles.doodle, { opacity: doodleOpacity }]}
      />
      <Image
        source={logoSource}
        resizeMode="contain"
        style={[styles.mark, box, { opacity: logoOpacity }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: -1 },
  doodle: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%' },
  mark: { position: 'absolute' },
});
