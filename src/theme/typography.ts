import type { TextStyle } from 'react-native';

/** Font family names, matching what the root layout loads. */
export const fonts = {
  serif: 'Newsreader_500Medium',
  serifSemiBold: 'Newsreader_600SemiBold',
  sans: 'IBMPlexSans_400Regular',
  sansMedium: 'IBMPlexSans_500Medium',
  sansSemiBold: 'IBMPlexSans_600SemiBold',
} as const;

/**
 * Type scale. Body is 16pt+, key numbers 28pt+ (docs/design-direction.md).
 * Sizes scale with the phone's text size setting; don't set allowFontScaling={false}.
 */
export const type = {
  /** Big numbers: cash card, answer ranges. */
  number: { fontFamily: fonts.serifSemiBold, fontSize: 34, lineHeight: 40 },
  /** Headline metric values. */
  numberSmall: { fontFamily: fonts.serifSemiBold, fontSize: 28, lineHeight: 34 },
  /** Screen titles and greetings. */
  title: { fontFamily: fonts.serif, fontSize: 30, lineHeight: 36 },
  /** Section and card headings. */
  heading: { fontFamily: fonts.serif, fontSize: 21, lineHeight: 27 },
  body: { fontFamily: fonts.sans, fontSize: 16, lineHeight: 24 },
  bodyStrong: { fontFamily: fonts.sansSemiBold, fontSize: 16, lineHeight: 24 },
  /** Small labels above numbers. Still 14pt so it stays readable. */
  label: { fontFamily: fonts.sansMedium, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18 },
} satisfies Record<string, TextStyle>;

export type TypeVariant = keyof typeof type;
