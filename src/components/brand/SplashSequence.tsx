import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppTheme } from '@/context/ThemeContext';
import { AppText } from '@/components/ui/AppText';
import { brandLogoLayout, BRAND_WATERMARK_OPACITY } from '@/constants/brand';

const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
const EASE_IN_OUT = Easing.inOut(Easing.cubic);

/**
 * Smooth native Animated reproduction of assets/dha-splash-{light,dark}.mp4.
 * Uses independent eased timelines (no linear keyframe corners) and fades the
 * overlay out cleanly into the persistent green watermark before onDone().
 */
export function SplashSequence({ onDone }: { onDone: () => void }) {
  const { colors, isDark } = useAppTheme();
  const { width, height } = useWindowDimensions();
  const box = brandLogoLayout(width, height);
  const wm = isDark ? BRAND_WATERMARK_OPACITY.dark : BRAND_WATERMARK_OPACITY.light;
  const blueGlow = isDark ? '#10324A' : '#BFE3FE';
  const greenGlow = isDark ? '#0E3A2C' : '#D1FAE5';

  const overlayOpacity = useRef(new Animated.Value(1)).current;
  const blueOpacity = useRef(new Animated.Value(1)).current;
  const greenOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(1)).current;
  const blueGlowOpacity = useRef(new Animated.Value(0.8)).current;
  const greenGlowOpacity = useRef(new Animated.Value(0)).current;
  const rippleScale = useRef(new Animated.Value(0.45)).current;
  const rippleOpacity = useRef(new Animated.Value(0)).current;
  const wordmarkOpacity = useRef(new Animated.Value(0)).current;
  const wordmarkY = useRef(new Animated.Value(12)).current;

  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    const anim = Animated.sequence([
      // 1. Brief static hold on the blue frame (matches native splash screen).
      Animated.delay(450),

      // 2. Smooth blue -> green morph + expanding ripple + wordmark lift.
      Animated.parallel([
        Animated.timing(blueOpacity, {
          toValue: 0,
          duration: 820,
          easing: EASE_IN_OUT,
          useNativeDriver: true,
        }),
        Animated.timing(greenOpacity, {
          toValue: 1,
          duration: 820,
          delay: 60,
          easing: EASE_IN_OUT,
          useNativeDriver: true,
        }),
        Animated.timing(blueGlowOpacity, {
          toValue: 0,
          duration: 900,
          easing: EASE_IN_OUT,
          useNativeDriver: true,
        }),
        Animated.timing(greenGlowOpacity, {
          toValue: 0.5,
          duration: 900,
          easing: EASE_IN_OUT,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(logoScale, {
            toValue: 1.035,
            duration: 420,
            easing: EASE_OUT,
            useNativeDriver: true,
          }),
          Animated.timing(logoScale, {
            toValue: 1,
            duration: 460,
            easing: EASE_IN_OUT,
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(rippleScale, {
          toValue: 1.55,
          duration: 1100,
          easing: EASE_OUT,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(rippleOpacity, {
            toValue: 0.34,
            duration: 380,
            easing: EASE_OUT,
            useNativeDriver: true,
          }),
          Animated.timing(rippleOpacity, {
            toValue: 0,
            duration: 720,
            easing: EASE_IN_OUT,
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(wordmarkOpacity, {
          toValue: 1,
          duration: 420,
          delay: 320,
          easing: EASE_OUT,
          useNativeDriver: true,
        }),
        Animated.timing(wordmarkY, {
          toValue: 0,
          duration: 480,
          delay: 320,
          easing: EASE_OUT,
          useNativeDriver: true,
        }),
      ]),

      // 3. Soft settle into the watermark + smooth cross-fade off to the app.
      Animated.parallel([
        Animated.timing(greenOpacity, {
          toValue: wm,
          duration: 560,
          easing: EASE_IN_OUT,
          useNativeDriver: true,
        }),
        Animated.timing(greenGlowOpacity, {
          toValue: 0,
          duration: 560,
          easing: EASE_IN_OUT,
          useNativeDriver: true,
        }),
        Animated.timing(wordmarkOpacity, {
          toValue: 0,
          duration: 380,
          delay: 140,
          easing: EASE_IN_OUT,
          useNativeDriver: true,
        }),
        Animated.timing(overlayOpacity, {
          toValue: 0,
          duration: 380,
          delay: 220,
          easing: EASE_IN_OUT,
          useNativeDriver: true,
        }),
      ]),
    ]);

    anim.start(({ finished }) => {
      if (finished) doneRef.current();
    });

    return () => {
      anim.stop();
    };
  }, [
    blueGlowOpacity,
    blueOpacity,
    greenGlowOpacity,
    greenOpacity,
    logoScale,
    overlayOpacity,
    rippleOpacity,
    rippleScale,
    wm,
    wordmarkOpacity,
    wordmarkY,
  ]);

  const rippleSize = width * 0.9;

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        StyleSheet.absoluteFill,
        { backgroundColor: colors.background, zIndex: 99, opacity: overlayOpacity },
      ]}
    >
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: blueGlowOpacity }]}>
        <LinearGradient
          colors={[blueGlow, `${blueGlow}00`]}
          start={{ x: 0.5, y: 0.1 }}
          end={{ x: 0.5, y: 0.82 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: greenGlowOpacity }]}>
        <LinearGradient
          colors={[greenGlow, `${greenGlow}00`]}
          start={{ x: 0.5, y: 0.1 }}
          end={{ x: 0.5, y: 0.82 }}
          style={StyleSheet.absoluteFill}
        />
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
        style={[styles.logo, box, { opacity: blueOpacity, transform: [{ scale: logoScale }] }]}
      />
      <Animated.Image
        source={
          isDark
            ? require('../../../assets/images/dha-logo-green-dark.png')
            : require('../../../assets/images/dha-logo-green-light.png')
        }
        resizeMode="contain"
        style={[styles.logo, box, { opacity: greenOpacity, transform: [{ scale: logoScale }] }]}
      />

      <Animated.View
        style={[
          styles.wordmark,
          {
            top: box.top + box.height + 44,
            opacity: wordmarkOpacity,
            transform: [{ translateY: wordmarkY }],
          },
        ]}
      >
        <AppText variant="display" center>
          Daily Health Assistant
        </AppText>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  logo: { position: 'absolute' },
  ripple: { position: 'absolute', borderWidth: 2 },
  wordmark: { position: 'absolute', left: 0, right: 0, paddingHorizontal: 20 },
});
