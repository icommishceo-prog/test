import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, monoFontFamily } from '../theme';
import { DisplayMessage } from '../hooks/useChatStream';

export default function MessageBubble({ message }: { message: DisplayMessage }) {
  const isUser = message.role === 'user';
  const hasCode = message.content.includes('```');
  const isError = message.status === 'error';
  const isAborted = message.status === 'aborted';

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
          color: isError ? colors.danger : colors.textPrimary,
          fontSize: 14,
          lineHeight: 20,
          fontFamily: hasCode ? monoFontFamily : undefined,
        }}
      >
        {message.content}
        {message.streaming && message.content.length === 0 ? '…' : ''}
      </Text>
      {isAborted && <Text style={styles.tag}>Stopped</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    maxWidth: '85%',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginVertical: 6,
    marginHorizontal: 16,
  },
  tag: { color: colors.textMuted, fontSize: 11, marginTop: 4 },
});
