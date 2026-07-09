import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/RootNavigator';
import { colors } from '../theme';
import { serverProfileStore } from '../storage/serverProfileStore';
import { RemoteServerProvider } from '../providers/RemoteServerProvider';
import { LLMError, ModelInfo } from '../types/llm';
import { ServerProfile } from '../types/models';

type Nav = NativeStackNavigationProp<RootStackParamList, 'ServerProfileEditor'>;
type Rt = RouteProp<RootStackParamList, 'ServerProfileEditor'>;

export default function ServerProfileEditorScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Rt>();
  const profileId = route.params?.profileId;

  const [loading, setLoading] = useState(profileId !== undefined);
  const [existing, setExisting] = useState<ServerProfile | null>(null);
  const [name, setName] = useState('');
  const [baseUrl, setBaseUrl] = useState('');
  const [token, setToken] = useState('');
  const [clearToken, setClearToken] = useState(false);
  const [defaultModel, setDefaultModel] = useState<string | null>(null);

  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<
    { status: 'ok'; models: ModelInfo[] } | { status: 'error'; message: string } | null
  >(null);

  useEffect(() => {
    if (!profileId) return;
    serverProfileStore.get(profileId).then((profile) => {
      if (profile) {
        setExisting(profile);
        setName(profile.name);
        setBaseUrl(profile.baseUrl);
        setDefaultModel(profile.defaultModel);
      }
      setLoading(false);
    });
  }, [profileId]);

  async function handleTestConnection() {
    if (baseUrl.trim().length === 0) {
      Alert.alert('Enter a server URL first');
      return;
    }
    setTesting(true);
    setTestResult(null);
    try {
      const effectiveToken = clearToken ? null : token.trim().length > 0 ? token.trim() : null;
      const provider = new RemoteServerProvider({ baseUrl: baseUrl.trim(), token: effectiveToken });
      const models = await provider.listModels();
      setTestResult({ status: 'ok', models });
      if (!defaultModel && models.length > 0) {
        setDefaultModel(models[0].id);
      }
    } catch (e) {
      const message = e instanceof LLMError ? e.message : String(e);
      setTestResult({ status: 'error', message });
    } finally {
      setTesting(false);
    }
  }

  async function handleSave() {
    if (name.trim().length === 0 || baseUrl.trim().length === 0) {
      Alert.alert('Name and server URL are required.');
      return;
    }

    const tokenInput = clearToken ? '' : token.trim().length > 0 ? token.trim() : undefined;

    if (existing) {
      await serverProfileStore.update(existing.id, {
        name,
        baseUrl,
        token: tokenInput,
        hasTokenCurrently: existing.hasToken,
        defaultModel,
      });
    } else {
      await serverProfileStore.create({
        name,
        baseUrl,
        token: tokenInput,
        defaultModel,
      });
    }
    navigation.goBack();
  }

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Name</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Home Ollama"
          placeholderTextColor={colors.textMuted}
        />

        <Text style={styles.label}>Server URL</Text>
        <TextInput
          style={styles.input}
          value={baseUrl}
          onChangeText={setBaseUrl}
          placeholder="http://192.168.1.20:11434"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
        />
        <Text style={styles.hint}>
          Ollama, LM Studio, llama.cpp server, and koboldcpp all serve an OpenAI-compatible API —
          point this at the base address of that server.
        </Text>

        <Text style={styles.label}>Access token (optional)</Text>
        {existing?.hasToken && !clearToken ? (
          <View style={styles.tokenRow}>
            <Text style={styles.tokenPlaceholder}>•••••••• (unchanged)</Text>
            <TouchableOpacity onPress={() => setClearToken(true)}>
              <Text style={styles.removeToken}>Remove</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TextInput
            style={styles.input}
            value={token}
            onChangeText={(t) => {
              setToken(t);
              setClearToken(false);
            }}
            placeholder="Bearer token, if your server requires one"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            autoCorrect={false}
            secureTextEntry
          />
        )}

        <TouchableOpacity
          style={[styles.testBtn, testing && { opacity: 0.6 }]}
          onPress={handleTestConnection}
          disabled={testing}
        >
          {testing ? (
            <ActivityIndicator color={colors.accent} size="small" />
          ) : (
            <Text style={styles.testBtnText}>Test Connection</Text>
          )}
        </TouchableOpacity>

        {testResult?.status === 'error' && (
          <Text style={styles.errorText}>⚠️ {testResult.message}</Text>
        )}

        {testResult?.status === 'ok' && (
          <View style={styles.modelsBox}>
            <Text style={styles.modelsTitle}>
              Connected — {testResult.models.length} model
              {testResult.models.length === 1 ? '' : 's'} available
            </Text>
            {testResult.models.map((m) => (
              <TouchableOpacity
                key={m.id}
                style={styles.modelRow}
                onPress={() => setDefaultModel(m.id)}
              >
                <Text
                  style={[
                    styles.modelRowText,
                    m.id === defaultModel && { color: colors.accent, fontWeight: '700' },
                  ]}
                >
                  {m.id === defaultModel ? '● ' : '○ '}
                  {m.label ?? m.id}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveBtnText}>{existing ? 'Save changes' : 'Add server'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { padding: 16 },
  label: { color: colors.textMuted, fontSize: 13, fontWeight: '600', marginTop: 16, marginBottom: 6 },
  hint: { color: colors.textMuted, fontSize: 12, marginTop: 6, lineHeight: 16 },
  input: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: colors.textPrimary,
    fontSize: 15,
  },
  tokenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceAlt,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  tokenPlaceholder: { color: colors.textMuted, fontSize: 15 },
  removeToken: { color: colors.danger, fontSize: 14 },
  testBtn: {
    marginTop: 20,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  testBtnText: { color: colors.accent, fontSize: 14, fontWeight: '600' },
  errorText: { color: colors.danger, fontSize: 13, marginTop: 12, lineHeight: 18 },
  modelsBox: {
    marginTop: 14,
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: 12,
  },
  modelsTitle: { color: colors.textPrimary, fontSize: 13, fontWeight: '600', marginBottom: 6 },
  modelRow: { paddingVertical: 6 },
  modelRowText: { color: colors.textPrimary, fontSize: 14 },
  saveBtn: {
    marginTop: 28,
    backgroundColor: colors.accent,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
