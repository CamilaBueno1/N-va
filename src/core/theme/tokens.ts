import { Easing } from 'react-native-reanimated';

export type ThemeMode = 'light' | 'dark';

export interface NuvaPalette {
  mode: ThemeMode;
  isDark: boolean;
  background: readonly [string, string, string];
  blobLavender: string;
  blobIce: string;
  blobRose: string;
  glassFill: string;
  glassFillStrong: string;
  glassSimulated: string;
  glassInput: string;
  glassInputFocused: string;
  outerRim: string;
  innerBevel: string;
  borderGradient: readonly [string, string];
  violetHairline: string;
  focusBorder: string;
  specular: readonly [string, string];
  ink: string;
  inkOnAccent: string;
  secondary: string;
  placeholder: string;
  divider: string;
  /** Sculpted alabaster-pearl pill gradient (like the reference CTA) */
  crystalPillGradient: readonly [string, string, string];
  /** Primary luminous crystal accent */
  accentGradient: readonly [string, string];
  accent: string;
  accentText: string;
  accentSoft: string;
  accentGlow: string;
  /** Noticeable Rose-Champagne Crystal for Cliente */
  roleClient: string;
  roleClientText: string;
  roleClientSoft: string;
  roleClientBorder: string;
  roleClientCard: readonly [string, string, string];
  roleClientBubble: readonly [string, string];
  /** Noticeable Glacier-Sky Crystal for Vendedor */
  roleSeller: string;
  roleSellerText: string;
  roleSellerSoft: string;
  roleSellerBorder: string;
  roleSellerCard: readonly [string, string, string];
  roleSellerBubble: readonly [string, string];
  online: string;
  error: string;
  errorText: string;
  errorSoft: string;
  photoSurface: string;
  shimmerBase: string;
  shimmerHighlight: readonly [string, string, string];
  shadowCard: { boxShadow: string };
  shadowViolet: { boxShadow: string };
  shadowClient: { boxShadow: string };
  shadowSeller: { boxShadow: string };
  shadowNav: { boxShadow: string };
}

export const lightPalette: NuvaPalette = {
  mode: 'light',
  isDark: false,
  background: ['#FAF8F3', '#EBE8E4', '#F2EFE9'],
  blobLavender: '#E3E1E6',
  blobIce: '#E5E9EC',
  blobRose: '#EEE1D5',
  glassFill: 'rgba(255, 255, 255, 0.72)',
  glassFillStrong: 'rgba(255, 255, 255, 0.86)',
  glassSimulated: 'rgba(255, 255, 255, 0.78)',
  glassInput: 'rgba(255, 255, 255, 0.78)',
  glassInputFocused: 'rgba(255, 255, 255, 0.96)',
  outerRim: '#FFFFFF',
  innerBevel: 'rgba(255, 255, 255, 0.92)',
  borderGradient: ['rgba(255, 255, 255, 0.98)', 'rgba(232, 218, 228, 0.62)'],
  violetHairline: 'rgba(208, 186, 198, 0.32)',
  focusBorder: '#C9859A',
  specular: ['rgba(255, 255, 255, 0.92)', 'rgba(255, 255, 255, 0)'],
  ink: '#2A2E3B',
  inkOnAccent: '#FFFFFF',
  secondary: '#62697D',
  placeholder: '#7A8196',
  divider: 'rgba(42, 46, 59, 0.09)',
  crystalPillGradient: [
    'rgba(255, 252, 253, 0.97)',
    'rgba(252, 240, 244, 0.90)',
    'rgba(254, 247, 250, 0.96)',
  ],
  accentGradient: ['#E8BDC9', '#D69EB0'],
  accent: '#E2B4C2',
  accentText: '#8C5868',
  accentSoft: 'rgba(232, 189, 201, 0.22)',
  accentGlow: 'rgba(214, 158, 176, 0.22)',
  roleClient: '#E8B8C6',
  roleClientText: '#8C5868',
  roleClientSoft: 'rgba(238, 198, 210, 0.22)',
  roleClientBorder: 'rgba(238, 204, 214, 0.62)',
  roleClientCard: [
    'rgba(255, 251, 253, 0.97)',
    'rgba(253, 241, 245, 0.84)',
    'rgba(251, 234, 240, 0.74)',
  ],
  roleClientBubble: ['#E8BDC9', '#D498AB'],
  roleSeller: '#7B8498',
  roleSellerText: '#495163',
  roleSellerSoft: 'rgba(130, 140, 160, 0.14)',
  roleSellerBorder: 'rgba(220, 226, 236, 0.85)',
  roleSellerCard: [
    'rgba(255, 255, 255, 0.98)',
    'rgba(248, 250, 252, 0.90)',
    'rgba(242, 245, 249, 0.84)',
  ],
  roleSellerBubble: ['#7C8599', '#5A6376'],
  online: '#229A78',
  error: '#D63D49',
  errorText: '#B42834',
  errorSoft: 'rgba(214, 61, 73, 0.11)',
  photoSurface: '#F3F6FB',
  shimmerBase: 'rgba(218, 228, 244, 0.48)',
  shimmerHighlight: [
    'rgba(255, 255, 255, 0)',
    'rgba(255, 255, 255, 0.86)',
    'rgba(255, 255, 255, 0)',
  ],
  shadowCard: {
    boxShadow: '0px 10px 26px rgba(79, 50, 55, 0.10)',
  },
  shadowViolet: {
    boxShadow: '0px 10px 24px rgba(109, 67, 61, 0.22)',
  },
  shadowClient: {
    boxShadow: '0px 12px 26px rgba(170, 101, 79, 0.18)',
  },
  shadowSeller: {
    boxShadow: '0px 12px 26px rgba(110, 86, 93, 0.16)',
  },
  shadowNav: {
    boxShadow: '0px 12px 30px rgba(32, 48, 80, 0.11)',
  },
};

export const darkPalette: NuvaPalette = {
  mode: 'dark',
  isDark: true,
  background: ['#0E121B', '#151C2B', '#181626'],
  blobLavender: 'rgba(130, 118, 220, 0.22)',
  blobIce: 'rgba(72, 148, 232, 0.18)',
  blobRose: 'rgba(224, 112, 148, 0.16)',
  glassFill: 'rgba(24, 32, 48, 0.72)',
  glassFillStrong: 'rgba(30, 40, 60, 0.86)',
  glassSimulated: 'rgba(26, 35, 52, 0.80)',
  glassInput: 'rgba(255, 255, 255, 0.08)',
  glassInputFocused: 'rgba(255, 255, 255, 0.14)',
  outerRim: 'rgba(255, 255, 255, 0.24)',
  innerBevel: 'rgba(255, 255, 255, 0.12)',
  borderGradient: ['rgba(255, 255, 255, 0.28)', 'rgba(255, 255, 255, 0.07)'],
  violetHairline: 'rgba(140, 162, 210, 0.20)',
  focusBorder: '#8CA8F8',
  specular: ['rgba(255, 255, 255, 0.16)', 'rgba(255, 255, 255, 0)'],
  ink: '#F4F7FC',
  inkOnAccent: '#FFFFFF',
  secondary: '#A6B4CC',
  placeholder: '#8F9EB8',
  divider: 'rgba(255, 255, 255, 0.10)',
  crystalPillGradient: [
    'rgba(44, 56, 82, 0.92)',
    'rgba(34, 44, 66, 0.88)',
    'rgba(42, 38, 64, 0.90)',
  ],
  accentGradient: ['#6B85C9', '#4A63A3'],
  accent: '#7D96DA',
  accentText: '#A8BEFF',
  accentSoft: 'rgba(125, 150, 218, 0.20)',
  accentGlow: 'rgba(107, 133, 201, 0.32)',
  roleClient: '#C994A9',
  roleClientText: '#F4D4CA',
  roleClientSoft: 'rgba(236, 120, 154, 0.22)',
  roleClientBorder: 'rgba(195, 149, 168, 0.45)',
  roleClientCard: [
    'rgba(87, 56, 49, 0.95)',
    'rgba(100, 59, 52, 0.90)',
    'rgba(64, 40, 40, 0.92)',
  ],
  roleClientBubble: ['#886556', '#755044'],
  roleSeller: '#89B1C8',
  roleSellerText: '#EBDFDF',
  roleSellerSoft: 'rgba(86, 162, 238, 0.22)',
  roleSellerBorder: 'rgba(132, 170, 194, 0.45)',
  roleSellerCard: [
    'rgba(64, 58, 66, 0.95)',
    'rgba(75, 64, 68, 0.89)',
    'rgba(49, 44, 57, 0.90)',
  ],
  roleSellerBubble: ['#73666B', '#5F5159'],
  online: '#34C79B',
  error: '#F05A67',
  errorText: '#FF949D',
  errorSoft: 'rgba(240, 90, 103, 0.20)',
  photoSurface: 'rgba(255, 255, 255, 0.07)',
  shimmerBase: 'rgba(255, 255, 255, 0.08)',
  shimmerHighlight: [
    'rgba(255, 255, 255, 0)',
    'rgba(255, 255, 255, 0.18)',
    'rgba(255, 255, 255, 0)',
  ],
  shadowCard: {
    boxShadow: '0px 12px 28px rgba(0, 0, 0, 0.34)',
  },
  shadowViolet: {
    boxShadow: '0px 10px 26px rgba(74, 99, 163, 0.36)',
  },
  shadowClient: {
    boxShadow: '0px 12px 28px rgba(212, 92, 130, 0.28)',
  },
  shadowSeller: {
    boxShadow: '0px 12px 28px rgba(50, 124, 200, 0.28)',
  },
  shadowNav: {
    boxShadow: '0px 12px 32px rgba(0, 0, 0, 0.42)',
  },
};

export const glassTokens = {
  blurIntensity: 24,
  maxBlurSurfacesPerScreen: 3,
  borderWidth: 1.5,
  iconStroke: 1.6,
  touchMin: 48,
  radii: {
    xs: 12,
    field: 18,
    iconButton: 18,
    card: 26,
    container: 32,
    pill: 999,
  },
} as const;

export const spacingTokens = {
  xxs: 4,
  xs: 8,
  sm: 16,
  md: 24,
  lg: 32,
  xl: 40,
  xxl: 48,
  screenMargin: 20,
} as const;

export const typographyTokens = {
  /** Editorial serif from reference ("Bienvenido.", "Cliente", "Vendedor") */
  editorialFont: 'PlayfairDisplay_500Medium',
  editorialItalicFont: 'PlayfairDisplay_500Medium_Italic',
  /** Clean geometric sans for UI, wordmark, prices & numbers */
  displayFont: 'PlusJakartaSans_700Bold',
  headingFont: 'Manrope_700Bold',
  headingBoldFont: 'PlusJakartaSans_700Bold',
  bodyRegular: 'Manrope_500Medium',
  bodyMedium: 'Manrope_600SemiBold',
  bodySemiBold: 'Manrope_700Bold',
  scale: {
    hero: 38,
    h1: 28,
    h2: 21,
    body: 15.5,
    chat: 14,
    caption: 12,
  },
  lineHeight: {
    hero: 43,
    h1: 34,
    h2: 27,
    body: 22,
    chat: 20,
    caption: 16,
  },
} as const;

export const motionTokens = {
  splashMs: 1200,
  fastMs: 250,
  normalMs: 360,
  slowMs: 460,
  staggerMs: 60,
  blobLoopMs: 16000,
  floatLoopMs: 3600,
  noticeMs: 1900,
  pressScale: 0.97,
  easeOutCubic: Easing.out(Easing.cubic),
  easeInOutSine: Easing.inOut(Easing.sin),
  springGentle: {
    damping: 18,
    stiffness: 240,
    mass: 0.85,
  },
  springSnappy: {
    damping: 16,
    stiffness: 320,
    mass: 0.75,
  },
} as const;
