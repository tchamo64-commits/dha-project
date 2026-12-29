/**
 * Canonical brand geometry shared by the splash video, the React Native app
 * and the Figma generator (preview/geometry.json).
 * All values are expressed in the 390 x 844 design frame.
 */
export const BRAND_FRAME = { width: 390, height: 844 } as const;

export const BRAND_LOGO = {
  centerXRatio: 0.5,
  centerYRatio: 0.44,
  widthRatio: 0.625,
  heightPerWidth: 441 / 450,
} as const;

/** Exact box in the 390 x 844 design frame: { x: 73.13, y: 251.92, width: 243.75, height: 238.88 } */
export const BRAND_LOGO_BOX = (() => {
  const width = BRAND_FRAME.width * BRAND_LOGO.widthRatio;
  const height = width * BRAND_LOGO.heightPerWidth;
  return {
    x: BRAND_FRAME.width * BRAND_LOGO.centerXRatio - width / 2,
    y: BRAND_FRAME.height * BRAND_LOGO.centerYRatio - height / 2,
    width,
    height,
  };
})();

/** Slightly stronger in dark mode so the green mark stays readable on #0F1715. */
export const BRAND_WATERMARK_OPACITY = { light: 0.16, dark: 0.22 } as const;

export function brandLogoLayout(screenWidth: number, screenHeight: number) {
  const width = screenWidth * BRAND_LOGO.widthRatio;
  const height = width * BRAND_LOGO.heightPerWidth;
  return {
    width,
    height,
    left: screenWidth * BRAND_LOGO.centerXRatio - width / 2,
    top: screenHeight * BRAND_LOGO.centerYRatio - height / 2,
  };
}

export const SPLASH_TIMING = {
  blueHold: 650,        // static blue logo = exact first frame of the video
  morphStart: 650,
  morphEnd: 1550,
  greenFadeStart: 1650,
  greenFadeEnd: 2450,
  total: 2450,          // watermark settled -> welcome content starts fading in
  revealStep: 160,      // stagger between welcome rubrics
  revealDuration: 380,
} as const;
