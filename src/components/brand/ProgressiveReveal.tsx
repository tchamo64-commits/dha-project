import React, { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import { SPLASH_TIMING } from '@/constants/brand';
import { consumeWelcomeReveal } from './splashState';

/**
 * Staggered reveal for one "rubric" (block) of the welcome screen.
 * Keeps content visible at opacity 1 on Android Expo Go so a delayed or
 * interrupted native animation can never leave the screen blank.
 */
export function ProgressiveReveal({
  index,
  children,
}: {
  index: number;
  children: React.ReactNode;
}) {
  const animate = useRef(consumeWelcomeReveal()).current;
  const translateY = useRef(new Animated.Value(animate ? 10 : 0)).current;

  useEffect(() => {
    if (!animate) return;
    const timer = setTimeout(() => {
      Animated.timing(translateY, {
        toValue: 0,
        duration: SPLASH_TIMING.revealDuration,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    }, index * SPLASH_TIMING.revealStep);
    return () => clearTimeout(timer);
  }, [animate, index, translateY]);

  return (
    <Animated.View style={{ opacity: 1, transform: [{ translateY }] }}>
      {children}
    </Animated.View>
  );
}
