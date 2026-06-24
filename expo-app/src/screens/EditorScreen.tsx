import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import CodeEditor from '../components/CodeEditor';
import { DEFAULT_LANGUAGE, Language, LANGUAGES } from '../languages';
import { isRunnable, RunError, RunResult, runCode } from '../services/runService';
import { colors } from '../theme';
import AssistantModal from './AssistantModal';
import OutputModal from './OutputModal';
import SettingsModal from './SettingsModal';

export default function EditorScreen() {
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [code, setCode] = useState(DEFAULT_LANGUAGE.starterCode);
  const [showAssistant, setShowAssistant] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showLangPicker, setShowLangPicker] = useState(false);

  const [showOutput, setShowOutput] = useState(false);
  const [running, setRunning] = useState(false);
  const [runResult, setRunResult] = useState<RunResult | null>(null);
  const [runError, setRunError] = useState<string | null>(null);

  function pickLanguage(next: Language) {
    setShowLangPicker(false);
    // Swap starter code only if the buffer is untouched.
    const pristine = code.trim().length === 0 || code === language.starterCode;
    setLanguage(next);
    if (pristine) setCode(next.starterCode);
  }

  async function run() {
    setRunResult(null);
    setRunError(null);
    setRunning(true);
    setShowOutput(true);
    try {
      setRunResult(await runCode(language.name, code));
    } catch (e) {
      setRunError(e instanceof RunError ? e.message : String(e));
    } finally {
      setRunning(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.brand}>{'</>'} Visual Code</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.langPill}
            onPress={() => setShowLangPicker(true)}
          >
            <Text style={styles.langText}>{language.name} ▾</Text>
          </TouchableOpacity>
          {isRunnable(language.name) && (
            <TouchableOpacity
              style={styles.runBtn}
              onPress={run}
              disabled={running}
            >
              <Text style={styles.runText}>{running ? '…' : '▶ Run'}</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={() => setShowSettings(true)} hitSlop={10}>
            <Text style={styles.gear}>⚙︎</Text>
          </TouchableOpacity>
        </View>
      </View>

      <CodeEditor code={code} keywords={language.keywords} onChange={setCode} />

      <TouchableOpacity
        style={styles.askBtn}
        onPress={() => setShowAssistant(true)}
        activeOpacity={0.85}
      >
        <Text style={styles.askText}>✨  Ask AI</Text>
      </TouchableOpacity>

      {/* Language picker */}
      <Modal
        visible={showLangPicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowLangPicker(false)}
      >
        <Pressable
          style={styles.pickerBackdrop}
          onPress={() => setShowLangPicker(false)}
        >
          <View style={styles.pickerCard}>
            {LANGUAGES.map((l) => (
              <TouchableOpacity
                key={l.name}
                style={styles.pickerRow}
                onPress={() => pickLanguage(l)}
              >
                <Text
                  style={[
                    styles.pickerText,
                    l.name === language.name && { color: colors.accent },
                  ]}
                >
                  {l.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Modal>

      <AssistantModal
        visible={showAssistant}
        onClose={() => setShowAssistant(false)}
        codeContext={code}
        language={language.name}
      />
      <SettingsModal
        visible={showSettings}
        onClose={() => setShowSettings(false)}
      />
      <OutputModal
        visible={showOutput}
        onClose={() => setShowOutput(false)}
        running={running}
        result={runResult}
        error={runError}
        language={language.name}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  brand: { color: colors.textPrimary, fontSize: 16, fontWeight: '700' },
  headerActions: { flexDirection: 'row', alignItems: 'center' },
  langPill: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 14,
  },
  langText: { color: colors.textPrimary, fontSize: 13 },
  runBtn: {
    backgroundColor: '#1F3D2B',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 14,
  },
  runText: { color: '#5BD17A', fontSize: 13, fontWeight: '600' },
  gear: { color: colors.textPrimary, fontSize: 20 },
  askBtn: {
    position: 'absolute',
    right: 20,
    bottom: 28,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: 26,
    paddingHorizontal: 20,
    paddingVertical: 14,
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  askText: { color: colors.accent, fontSize: 15, fontWeight: '600' },
  pickerBackdrop: {
    flex: 1,
    backgroundColor: '#0009',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pickerCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 8,
    width: 220,
  },
  pickerRow: { paddingVertical: 12, paddingHorizontal: 20 },
  pickerText: { color: colors.textPrimary, fontSize: 16 },
});
