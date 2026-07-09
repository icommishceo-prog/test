import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { colors } from '../theme';

export default function ComposerBar({
  sending,
  disabled,
  onSend,
  onStop,
}: {
  sending: boolean;
  disabled?: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
}) {
  const [input, setInput] = useState('');

  function handleSend() {
    if (input.trim().length === 0) return;
    onSend(input);
    setInput('');
  }

  return (
    <View style={styles.composer}>
      <TextInput
        style={styles.input}
        value={input}
        onChangeText={setInput}
        placeholder={disabled ? 'Select a server to continue' : 'Message the model…'}
        placeholderTextColor={colors.textMuted}
        editable={!disabled}
        multiline
      />
      <TouchableOpacity
        style={[styles.sendBtn, (disabled || (!sending && input.trim().length === 0)) && { opacity: 0.5 }]}
        onPress={sending ? onStop : handleSend}
        disabled={disabled || (!sending && input.trim().length === 0)}
      >
        <Text style={styles.sendText}>{sending ? '■' : '↑'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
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
  sendText: { color: '#fff', fontSize: 18, fontWeight: '700' },
});
