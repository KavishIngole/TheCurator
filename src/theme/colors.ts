export const colors = {
  bg: '#000000',
  surface: '#0E0E0E',
  surface2: '#1A1A1A',
  surface3: '#222222',
  border: '#2A2A2A',
  borderSoft: '#1F1F1F',
  textPri: '#FFFFFF',
  textSec: '#9A9A9A',
  textMute: '#5C5C5C',
  textDim: '#3D3D3D',
  accent: '#6FA8A0',
  accentDim: '#2E4744',
  accentSoft: 'rgba(111,168,160,0.15)',
  danger: '#E5484D',
  warning: '#F2A93B',
  success: '#5BC489',
  overlay: 'rgba(0,0,0,0.55)',
  glass: 'rgba(255,255,255,0.04)',
} as const;

export type ThemeColors = typeof colors;
