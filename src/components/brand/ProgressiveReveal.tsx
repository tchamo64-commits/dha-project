import React, { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import { SPLASH_TIMING } from '@/constants/brand';
import { consumeWelcomeReveal } from './splashState';

/**
 * Staggered fade-in for one "rubric" (block) of the welcome screen.
 * Only animates on the first render after the startup splash; normal
 * navigation back to welcome renders immediately.
 */
export function ProgressiveReveal({
  index,
  children,
}: {
  index: number;
  children: React.ReactNode;
}) {
  const animate = useRef(consumeWelcomeReveal()).current;
  const opacity = useRef(new Animated.Value(animate ? 0 : 1)).current;

  useEffect(() => {
    if (!animate) return;
    const timer = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 1,
        duration: SPLASH_TIMING.revealDuration,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    }, index * SPLASH_TIMING.revealStep);
    return () => clearTimeout(timer);
  }, [animate, index, opacity]);

  return <Animated.View style={{ opacity }}>{children}</Animated.View>;
}
