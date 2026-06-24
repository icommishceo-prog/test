import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, editorMetrics } from '../theme';
import SyntaxText from './SyntaxText';

/**
 * A syntax-highlighting code editor.
 *
 * Technique: an editable but visually transparent `TextInput` is layered on
 * top of a colored `SyntaxText` view. The user edits the (invisible) input;
 * the highlighted layer behind it shows the colors. Both share `editorMetrics`
 * so glyphs line up exactly. A line-number gutter sits to the left.
 */
export default function CodeEditor({
  code,
  keywords,
  onChange,
}: {
  code: string;
  keywords: string[];
  onChange: (next: string) => void;
}) {
  const lineCount = useMemo(() => code.split('\n').length, [code]);
  const gutter = useMemo(
    () => Array.from({ length: lineCount }, (_, i) => i + 1).join('\n'),
    [lineCount],
  );

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.row}>
        <Text style={styles.gutter} selectable={false}>
          {gutter}
        </Text>
        <View style={styles.editorArea}>
          <View style={StyleSheet.absoluteFill} pointerEvents="none">
            <SyntaxText code={code} keywords={keywords} />
          </View>
          <TextInput
            style={styles.input}
            value={code}
            onChangeText={onChange}
            multiline
            scrollEnabled={false}
            autoCapitalize="none"
            autoCorrect={false}
            spellCheck={false}
            keyboardAppearance="dark"
            textAlignVertical="top"
            // Caret stays visible; the glyphs are transparent so the colored
            // SyntaxText layer behind shows through.
            selectionColor={colors.accent}
          />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  content: { padding: editorMetrics.padding, minHeight: '100%' },
  row: { flexDirection: 'row' },
  gutter: {
    color: colors.textMuted,
    fontFamily: editorMetrics.fontFamily,
    fontSize: editorMetrics.fontSize,
    lineHeight: editorMetrics.lineHeight,
    textAlign: 'right',
    marginRight: 12,
    minWidth: 28,
    includeFontPadding: false,
  },
  editorArea: { flex: 1, position: 'relative' },
  input: {
    color: 'transparent',
    fontFamily: editorMetrics.fontFamily,
    fontSize: editorMetrics.fontSize,
    lineHeight: editorMetrics.lineHeight,
    padding: 0,
    margin: 0,
    includeFontPadding: false,
  },
});
