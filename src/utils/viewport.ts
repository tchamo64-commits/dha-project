import { useWindowDimensions } from 'react-native';

/**
 * Largest current phone logical width is ~440 px (e.g. iPhone 16 Pro Max);
 * 480 px leaves headroom. At this width and below — on a phone or a narrow
 * web window — clickable cards keep their original filled appearance and
 * one-tap navigation. Above it (web/desktop), clicking rows reveal a flex
 * card on hover.
 */
export const MOBILE_MAX_WIDTH = 480;

export function useIsMobileView(): boolean {
  const { width } = useWindowDimensions();
  return width <= MOBILE_MAX_WIDTH;
}
