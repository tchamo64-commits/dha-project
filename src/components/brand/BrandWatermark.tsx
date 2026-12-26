import React from 'react';
import { Image, StyleSheet, useWindowDimensions } from 'react-native';
import { useAppTheme } from '@/context/ThemeContext';
import { brandLogoLayout, BRAND_WATERMARK_OPACITY } from '@/constants/brand';

/**
 * Persistent Clean Vitality green watermark, positioned identically to the
 * settled logo in the splash video. Rendered behind screen content, non-interactive.
 */
export function BrandWatermark() {
  const { isDark } = useAppTheme();
  const { width, height } = useWindowDimensions();
  const box = brandLogoLayout(width, height);
  const opacity = isDark ? BRAND_WATERMARK_OPACITY.dark : BRAND_WATERMARK_OPACITY.light;
  const source = isDark
    ? require('../../../assets/images/dha-logo-green-dark.png')
    : require('../../../assets/images/dha-logo-green-light.png');

  return (
    <Image
      pointerEvents="none"
      accessible={false}
      source={source}
      resizeMode="contain"
      style={[styles.mark, box, { opacity }]}
    />
  );
}

const styles = StyleSheet.create({
  mark: { position: 'absolute', zIndex: 0 },
});
