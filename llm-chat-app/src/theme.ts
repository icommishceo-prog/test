import { Platform } from 'react-native';

/** Dark, chat-first palette. */
export const colors = {
  background: '#0E1116',
  surface: '#161B22',
  surfaceAlt: '#1C2330',
  accent: '#4C8BF5',
  accentSoft: '#2D5BB5',
  danger: '#E5534B',
  textPrimary: '#E6EDF3',
  textMuted: '#8B949E',
  border: '#2A313C',
};

export const monoFontFamily = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
});
