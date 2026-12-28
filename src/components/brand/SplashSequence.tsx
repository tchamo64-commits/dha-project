import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppTheme } from '@/context/ThemeContext';
import { AppText } from '@/components/ui/AppText';
import { brandLogoLayout, BRAND_WATERMARK_OPACITY, SPLASH_TIMING } from '@/constants/brand';

/**
 * Native Animated reproduction of assets/dha-splash-{light,dark}.mp4.
 * Starts with the exact static blue logo frame (identical to the native
 * expo-splash-screen image), morphs to Clean Vitality green, and fades the
 * green mark down to the persistent watermark opacity before onDone().
 * No extra native dependencies — works in Expo Go, iOS, Android and web.
 */
export function SplashSequence({ onDone }: { onDone: () => void }) {
  const { colors, isDark } = useAppTheme();
  const { width, height } = useWindowDimensions();
  const box = brandLogoLayout(width, height);
  const wm = isDark ? BRAND_WATERMARK_OPACITY.dark : BRAND_WATERMARK_OPACITY.light;
  const blueGlow = isDark ? '#10324A' : '#BFE3FE';
  const greenGlow = isDark ? '#0E3A2C' : '#D1FAE5';
  const total = SPLASH_TIMING.total;
  const at = (ms: number) => ms / total;

  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.timing(progress, {
      toValue: 1,
      duration: total,
      easing: Easing.linear,
      useNativeDriver: true,
    });
    anim.start();
    const done = setTimeout(onDone, total + 40);
    return () => {
      anim.stop();
      clearTimeout(done);
    };
  }, [onDone, progress, total]);

  const blueOpacity = progress.interpolate({
    inputRange: [at(0), at(750), at(1450), at(total)],
    outputRange: [1, 1, 0, 0],
    extrapolate: 'clamp',
  });
  const greenOpacity = progress.interpolate({
    inputRange: [at(0), at(850), at(1550), at(1650), at(total)],
    outputRange: [0, 0, 1, 1, wm],
    extrapolate: 'clamp',
  });
  const blueGlowOpacity = progress.interpolate({
    inputRange: [at(0), at(650), at(1550), at(total)],
    outputRange: [0.8, 0.8, 0.55, 0],
    extrapolate: 'clamp',
  });
  const greenGlowOpacity = progress.interpolate({
    inputRange: [at(0), at(650), at(1550), at(1900), at(total)],
    outputRange: [0, 0, 0.55, 0.35, 0],
    extrapolate: 'clamp',
  });
  const rippleScale = progress.interpolate({
    inputRange: [at(600), at(1800)],
    outputRange: [0.45, 1.5],
    extrapolate: 'clamp',
  });
  const rippleOpacity = progress.interpolate({
    inputRange: [at(600), at(1200), at(1800)],
    outputRange: [0, 0.36, 0],
    extrapolate: 'clamp',
  });
  const wordmarkOpacity = progress.interpolate({
    inputRange: [at(1250), at(1600), at(2050), at(total)],
    outputRange: [0, 1, 1, 0],
    extrapolate: 'clamp',
  });

  const rippleSize = width * 0.9;

  return (
    <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { backgroundColor: colors.background, zIndex: 99 }]}>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: blueGlowOpacity }]}>
        <LinearGradient colors={[blueGlow, `${blueGlow}00`]} start={{ x: 0.5, y: 0.1 }} end={{ x: 0.5, y: 0.82 }} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: greenGlowOpacity }]}>
        <LinearGradient colors={[greenGlow, `${greenGlow}00`]} start={{ x: 0.5, y: 0.1 }} end={{ x: 0.5, y: 0.82 }} style={StyleSheet.absoluteFill} />
      </Animated.View>

      <Animated.View
        style={[
          styles.ripple,
          {
            width: rippleSize,
            height: rippleSize,
            borderRadius: rippleSize / 2,
            left: (width - rippleSize) / 2,
            top: height * 0.44 - rippleSize / 2,
            borderColor: colors.primary,
            opacity: rippleOpacity,
            transform: [{ scale: rippleScale }],
          },
        ]}
      />

      <Animated.Image
        source={require('../../../assets/images/dha-logo-blue.png')}
        resizeMode="contain"
        style={[styles.logo, box, { opacity: blueOpacity }]}
      />
      <Animated.Image
        source={
          isDark
            ? require('../../../assets/images/dha-logo-green-dark.png')
            : require('../../../assets/images/dha-logo-green-light.png')
        }
        resizeMode="contain"
        style={[styles.logo, box, { opacity: greenOpacity }]}
      />

      <Animated.View style={[styles.wordmark, { top: box.top + box.height + 44, opacity: wordmarkOpacity }]}>
        <AppText variant="display" center>
          Daily Health Assistant
        </AppText>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  logo: { position: 'absolute' },
  ripple: { position: 'absolute', borderWidth: 2 },
  wordmark: { position: 'absolute', left: 0, right: 0, paddingHorizontal: 20 },
});
