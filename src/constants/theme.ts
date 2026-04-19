// ─── Design Tokens ────────────────────────────────────────────────────────────

export const Colors = {
  // Core palette
  background: '#040D1F',
  surface: '#0E1B33',
  surfaceHigh: '#162948',
  border: '#28466A',

  // Brand
  gold: '#E7BB67',
  goldLight: '#F2D49A',
  amber: '#F09A4A',
  amberLight: '#FFC284',

  // Text
  textPrimary: '#F8F4E8',
  textSecondary: '#FFFFFF',
  textMuted: '#EEF4FF',

  // Kignet colors
  selamta: '#5CB5E5',
  wanen: '#8E79E9',
  sile_chernetih: '#F3B657',
  ambassel: '#42C48D',
  neus_wanen: '#E57CAC',
  neus_bati: '#F08A5D',

  // Utility
  white: '#FFFFFF',
  error: '#EF4444',
  success: '#22C55E',
} as const;

export const KignetLabels: Record<string, { label: string; amharic: string; color: string }> = {
  selamta:        { label: 'Selamta',       amharic: 'ሰላምታ',      color: Colors.selamta },
  wanen:          { label: 'Wanen',         amharic: 'ዋኔን',       color: Colors.wanen },
  sile_chernetih: { label: 'Sile Chernetih',amharic: 'ስለ ቸርነትህ', color: Colors.sile_chernetih },
  ambassel:       { label: 'Ambassel',      amharic: 'አምባሰል',     color: Colors.ambassel },
  neus_wanen:     { label: 'Neus Wanen',    amharic: 'ንዑስ ዋኔን',  color: Colors.neus_wanen },
  neus_bati:      { label: 'Neus Bati',     amharic: 'ንዑስ ባቲ',   color: Colors.neus_bati },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const Radius = {
  sm: 8,
  md: 14,
  lg: 22,
  full: 999,
} as const;

export const FontSize = {
  xs: 11,
  sm: 13,
  md: 16,
  lg: 18,
  xl: 22,
  xxl: 28,
  xxxl: 36,
} as const;
