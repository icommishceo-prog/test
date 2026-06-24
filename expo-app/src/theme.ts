import { Platform } from 'react-native';

/** Dark, editor-first palette inspired by the reference app + Atom One Dark. */
export const colors = {
  background: '#0E1116',
  surface: '#161B22',
  surfaceAlt: '#1C2330',
  accent: '#4C8BF5',
  accentSoft: '#2D5BB5',
  textPrimary: '#E6EDF3',
  textMuted: '#8B949E',
  border: '#2A313C',

  // Syntax token colors.
  synKeyword: '#C678DD',
  synString: '#98C379',
  synNumber: '#D19A66',
  synComment: '#5C6370',
};

/** Shared metrics so the editor's highlight layer and input stay aligned. */
export const editorMetrics = {
  fontSize: 14,
  lineHeight: 20,
  fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
  padding: 12,
};
