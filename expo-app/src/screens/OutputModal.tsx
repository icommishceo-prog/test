import React from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { RunResult } from '../services/runService';
import { colors, editorMetrics } from '../theme';

export default function OutputModal({
  visible,
  onClose,
  running,
  result,
  error,
  language,
}: {
  visible: boolean;
  onClose: () => void;
  running: boolean;
  result: RunResult | null;
  error: string | null;
  language: string;
}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={{ flex: 1 }} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Output · {language}</Text>
            {!running && result && <ExitBadge result={result} />}
            <TouchableOpacity onPress={onClose} hitSlop={12}>
              <Text style={styles.close}>Close</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} contentContainerStyle={{ padding: 16 }}>
            {running ? (
              <View style={styles.center}>
                <ActivityIndicator color={colors.accent} />
                <Text style={styles.muted}>Running on remote runtime…</Text>
              </View>
            ) : error ? (
              <Text style={[styles.mono, { color: '#FF6B6B' }]}>⚠️ {error}</Text>
            ) : result ? (
              <>
                {result.stdout.length > 0 && (
                  <Text style={styles.mono}>{result.stdout}</Text>
                )}
                {result.stderr.length > 0 && (
                  <Text style={[styles.mono, styles.stderr]}>{result.stderr}</Text>
                )}
                {result.stdout.length === 0 && result.stderr.length === 0 && (
                  <Text style={styles.muted}>
                    (no output{result.code !== null ? `, exit ${result.code}` : ''})
                  </Text>
                )}
              </>
            ) : null}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function ExitBadge({ result }: { result: RunResult }) {
  const ok = !result.compileError && result.code === 0;
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: ok ? '#1F3D2B' : '#3D1F1F' },
      ]}
    >
      <Text style={{ color: ok ? '#5BD17A' : '#FF8080', fontSize: 12 }}>
        {result.compileError
          ? 'compile error'
          : `exit ${result.code ?? '—'}`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: '#0006' },
  sheet: {
    height: '55%',
    backgroundColor: colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: { color: colors.textPrimary, fontSize: 15, fontWeight: '600' },
  badge: {
    marginLeft: 10,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  close: { color: colors.accent, fontSize: 15, marginLeft: 'auto' },
  body: { flex: 1, backgroundColor: colors.background },
  center: { alignItems: 'center', justifyContent: 'center', paddingTop: 40 },
  muted: { color: colors.textMuted, marginTop: 12, fontSize: 14 },
  mono: {
    color: colors.textPrimary,
    fontFamily: editorMetrics.fontFamily,
    fontSize: 13,
    lineHeight: 19,
  },
  stderr: { color: '#FF8080', marginTop: 8 },
});
