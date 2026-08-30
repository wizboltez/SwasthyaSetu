export const Theme = {
  colors: {
    // Primary Teal — the hero color from Figma (action buttons, active states, accents)
    primary: '#4A9B8E',        // Serene Teal
    primaryLight: '#E8F6F4',   // Barely-there teal tint for soft backgrounds
    primaryDark: '#357A6F',    // Deep teal for emphasis and heading text

    // Accent — warm coral for attention / emergency elements
    accent: '#E8736C',         // Warm Coral/Salmon
    accentLight: '#FFF0EF',    // Light coral glow for emergency card backgrounds

    // Core Layout — clean, airy medical aesthetic
    background: '#F4F6F9',     // Soft blue-grey canvas
    cardBackground: '#FFFFFF', // Crisp white cards
    divider: '#E8ECF0',       // Subtle grey separator

    // Semantic Colors — clear health status indicators
    success: '#4CAF7D',        // Healthy Green
    warning: '#F5A623',        // Attention Amber
    danger: '#E74C3C',         // Emergency Red
    info: '#5B9BD5',           // Calm Sky Blue

    // Neutral Text — professional medical readability
    text: '#1A2138',           // Deep Navy — highly readable
    textSecondary: '#6B7280',  // Slate Grey
    textMuted: '#9CA3AF',      // Soft Grey for labels/captions
    textOnPrimary: '#FFFFFF',  // White text on teal buttons

    // Extra surface tints for dashboard stat cards
    surfaceTeal: '#E8F6F4',
    surfacePink: '#FFF0EF',
    surfaceBlue: '#EEF4FB',
    surfaceAmber: '#FFF8E7',
    surfaceGreen: '#EEFBF3',
  },

  typography: {
    fontFamily: 'System',
    sizes: {
      xs: 11,
      sm: 13,
      base: 15,
      md: 17,
      lg: 20,
      xl: 24,
      xxl: 32,
      jumbo: 48,
    },
    weights: {
      light: '300' as const,
      regular: '400' as const,
      medium: '500' as const,
      semibold: '600' as const,
      bold: '700' as const,
      heavy: '800' as const,
    },
    lineHeights: {
      tight: 18,
      normal: 22,
      relaxed: 28,
    },
  },

  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
    xxxl: 40,
  },

  borders: {
    radius: {
      xs: 6,
      sm: 10,
      md: 14,
      lg: 18,
      xl: 24,
      round: 9999,
    },
    width: {
      thin: 1,
      medium: 2,
      thick: 3,
    },
  },

  shadows: {
    // Refined, modern card shadows
    light: {
      shadowColor: '#1A2138',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.04,
      shadowRadius: 8,
      elevation: 2,
    },
    medium: {
      shadowColor: '#1A2138',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.07,
      shadowRadius: 14,
      elevation: 4,
    },
    heavy: {
      shadowColor: '#1A2138',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.1,
      shadowRadius: 20,
      elevation: 8,
    },
  },
};

export type ITheme = typeof Theme;
export default Theme;
