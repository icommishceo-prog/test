import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { AiError, ChatMessage, streamMessage } from '../services/aiService';
import { settingsStore } from '../services/settingsStore';
import { colors, editorMetrics } from '../theme';

export default function AssistantModal({
  visible,
  onClose,
  codeContext,
  language,
}: {
  visible: boolean;
  onClose: () => void;
  codeContext: string;
  language: string;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const contextSent = useRef(false);
  const listRef = useRef<FlatList<ChatMessage>>(null);

  async function send() {
    const text = input.trim();
    if (text.length === 0 || sending) return;

    const next: ChatMessage[] = [...messages, { role: 'user', content: text }];
    // Append an empty assistant bubble we'll fill as tokens stream in.
    setMessages([...next, { role: 'assistant', content: '' }]);
    const replyIndex = next.length;
    setInput('');
    setSending(true);

    try {
      const apiKey = await settingsStore.getApiKey();
      await streamMessage({
        apiKey,
        history: next,
        codeContext: contextSent.current ? undefined : codeContext,
        language: contextSent.current ? undefined : language,
        onDelta: (chunk) => {
          setMessages((m) => {
            const copy = [...m];
            copy[replyIndex] = {
              role: 'assistant',
              content: copy[replyIndex].content + chunk,
            };
            return copy;
          });
        },
      });
      contextSent.current = true;
    } catch (e) {
      const msg = e instanceof AiError ? e.message : String(e);
      setMessages((m) => {
        const copy = [...m];
        copy[replyIndex] = { role: 'assistant', content: `⚠️ ${msg}` };
        return copy;
      });
    } finally {
      setSending(false);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 50);
    }
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <SafeAreaView style={styles.sheet}>
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <View style={styles.header}>
              <Text style={styles.title}>✨ AI Assistant</Text>
              <TouchableOpacity onPress={onClose} hitSlop={12}>
                <Text style={styles.close}>Close</Text>
              </TouchableOpacity>
            </View>

            {messages.length === 0 ? (
              <View style={styles.empty}>
                <Text style={styles.emptyTitle}>Ask about your {language} code</Text>
                <Text style={styles.emptyBody}>
                  Explain a bug, refactor a function, or generate new code. Your
                  current file is shared automatically.
                </Text>
              </View>
            ) : (
              <FlatList
                ref={listRef}
                data={messages}
                style={styles.list}
                contentContainerStyle={{ padding: 16 }}
                keyExtractor={(_, i) => String(i)}
                renderItem={({ item }) => <Bubble message={item} />}
                onContentSizeChange={() =>
                  listRef.current?.scrollToEnd({ animated: true })
                }
              />
            )}

            {sending && (
              <View style={styles.typing}>
                <ActivityIndicator size="small" color={colors.accent} />
                <Text style={styles.typingText}>Thinking…</Text>
              </View>
            )}

            <View style={styles.composer}>
              <TextInput
                style={styles.input}
                value={input}
                onChangeText={setInput}
                placeholder="Ask the assistant…"
                placeholderTextColor={colors.textMuted}
                multiline
              />
              <TouchableOpacity
                style={[styles.sendBtn, sending && { opacity: 0.5 }]}
                onPress={send}
                disabled={sending}
              >
                <Text style={styles.sendText}>↑</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

function Bubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';
  const hasCode = message.content.includes('```');
  return (
    <View
      style={[
        styles.bubble,
        {
          alignSelf: isUser ? 'flex-end' : 'flex-start',
          backgroundColor: isUser ? colors.accentSoft : colors.surfaceAlt,
        },
      ]}
    >
      <Text
        selectable
        style={{
          color: colors.textPrimary,
          fontSize: 14,
          lineHeight: 20,
          fontFamily: hasCode ? editorMetrics.fontFamily : undefined,
        }}
      >
        {message.content}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: '#0008' },
  sheet: {
    height: '88%',
    backgroundColor: colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: { color: colors.textPrimary, fontSize: 16, fontWeight: '600' },
  close: { color: colors.accent, fontSize: 15 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emptyTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  emptyBody: {
    color: colors.textMuted,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  list: { flex: 1 },
  bubble: {
    maxWidth: '85%',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginVertical: 6,
  },
  typing: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 8,
  },
  typingText: { color: colors.textMuted, marginLeft: 8 },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  input: {
    flex: 1,
    color: colors.textPrimary,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxHeight: 120,
    fontSize: 15,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  sendText: { color: '#fff', fontSize: 20, fontWeight: '700' },
});
