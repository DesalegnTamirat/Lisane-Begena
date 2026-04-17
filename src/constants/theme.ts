// ─── Design Tokens ────────────────────────────────────────────────────────────

export const Colors = {
  // Core palette
  background: '#0B0B1A',
  surface: '#141428',
  surfaceHigh: '#1E1E3A',
  border: '#2A2A4A',

  // Brand
  gold: '#C9A227',
  goldLight: '#E5BB45',
  amber: '#E7892B',
  amberLight: '#F5A349',

  // Text
  textPrimary: '#F5F0E8',
  textSecondary: '#A89B7C',
  textMuted: '#5C5460',

  // Kignet colors
  selamta: '#4A9FD4',
  wanen: '#8B5CF6',
  sile_chernetih: '#F59E0B',
  ambassel: '#10B981',
  neus_wanen: '#EC4899',
  neus_bati: '#F97316',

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
  md: 12,
  lg: 20,
  full: 999,
} as const;

export const FontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 18,
  xl: 22,
  xxl: 28,
  xxxl: 36,
} as const;
