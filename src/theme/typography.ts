import { Platform, TextStyle } from 'react-native';
import { colors } from './colors';

const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' });

export const typography: Record<
  | 'display'
  | 'title'
  | 'subtitle'
  | 'body'
  | 'bodyStrong'
  | 'caption'
  | 'label'
  | 'brand'
  | 'wordmark'
  | 'wordmarkSm',
  TextStyle
> = {
  display: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.5,
    color: colors.textPri,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.2,
    color: colors.textPri,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPri,
  },
  body: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20,
    color: colors.textSec,
  },
  bodyStrong: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPri,
  },
  caption: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textMute,
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSec,
  },
  brand: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.3,
    color: colors.textPri,
  },
  wordmark: {
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: 0.3,
    fontFamily: serif,
    fontStyle: 'italic',
    color: colors.textPri,
  },
  wordmarkSm: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.4,
    fontFamily: serif,
    fontStyle: 'italic',
    color: colors.textPri,
  },
};
