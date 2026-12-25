/** Palette from docs/design-direction.md. Use these names, never raw hex in screens. */
export const colors = {
  base: '#f5efe4',
  card: '#ffffff',
  navy: '#000815',
  onNavy: '#f5efe4',
  onNavyMuted: '#b9bfca',
  text: '#000000',
  textMuted: '#55524c',
  hairline: '#e2d9c7',
  good: '#2f6b34',
  bad: '#9a3324',
  /** Logo, and small accents when a company has no accent color. */
  gold: '#d4a032',
  /** Soft navy wash for chips on the off-white background. */
  navyWash: 'rgba(0, 8, 21, 0.05)',
  /** Soft cream wash for tracks on navy cards. */
  onNavyWash: 'rgba(245, 239, 228, 0.08)',
  /** Hairline on navy cards. */
  onNavyLine: 'rgba(245, 239, 228, 0.16)',
} as const;

/**
 * Fixed chart palette. Does not change per company.
 * Line is most likely (P50), band is the likely range (P10 to P90).
 */
export const chartColors = {
  line: colors.navy,
  band: 'rgba(0, 8, 21, 0.12)',
  safetyLine: colors.bad,
  grid: colors.hairline,
  axisText: colors.textMuted,
} as const;

/** The company accent, or gold when the company has none. Small dots and markers only, never text. */
export function accentColor(companyAccent: string | null | undefined): string {
  return companyAccent ?? colors.gold;
}
