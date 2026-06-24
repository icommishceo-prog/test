import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { settingsStore } from '../services/settingsStore';
import { colors } from '../theme';

export default function SettingsModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const [key, setKey] = useState('');
  const [obscured, setObscured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setLoading(true);
    setSaved(false);
    settingsStore.getApiKey().then((k) => {
      setKey(k);
      setLoading(false);
    });
  }, [visible]);

  async function save() {
    await settingsStore.setApiKey(key);
    setSaved(true);
  }

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
          <TouchableOpacity onPress={onClose} hitSlop={12}>
            <Text style={styles.close}>Done</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator color={colors.accent} style={{ marginTop: 40 }} />
        ) : (
          <View style={styles.body}>
            <Text style={styles.label}>Anthropic API Key</Text>
            <Text style={styles.help}>
              Required for the AI assistant. Get one at console.anthropic.com. The
              key is stored securely on this device only.
            </Text>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                value={key}
                onChangeText={(t) => {
                  setKey(t);
                  setSaved(false);
                }}
                placeholder="sk-ant-…"
                placeholderTextColor={colors.textMuted}
                secureTextEntry={obscured}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity
                onPress={() => setObscured((o) => !o)}
                hitSlop={10}
              >
                <Text style={styles.toggle}>{obscured ? 'Show' : 'Hide'}</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.saveBtn} onPress={save}>
              <Text style={styles.saveText}>{saved ? 'Saved ✓' : 'Save'}</Text>
            </TouchableOpacity>

            <View style={styles.note}>
              <Text style={styles.noteText}>
                For a production app, route AI requests through your own backend
                instead of embedding the key on-device.
              </Text>
            </View>
          </View>
        )}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  title: { color: colors.textPrimary, fontSize: 18, fontWeight: '600' },
  close: { color: colors.accent, fontSize: 16 },
  body: { padding: 16 },
  label: { color: colors.textPrimary, fontSize: 15, fontWeight: '600' },
  help: { color: colors.textMuted, fontSize: 13, marginTop: 6, lineHeight: 18 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceAlt,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    marginTop: 14,
  },
  input: { flex: 1, color: colors.textPrimary, fontSize: 15, paddingVertical: 12 },
  toggle: { color: colors.accent, fontSize: 14, marginLeft: 10 },
  saveBtn: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  saveText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  note: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 12,
    padding: 14,
    marginTop: 24,
  },
  noteText: { color: colors.textMuted, fontSize: 12.5, lineHeight: 18 },
});
