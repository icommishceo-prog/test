import React, { useLayoutEffect, useRef } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/RootNavigator';
import { colors } from '../theme';
import { useChatStream, DisplayMessage } from '../hooks/useChatStream';
import MessageBubble from '../components/MessageBubble';
import ComposerBar from '../components/ComposerBar';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Chat'>;
type Rt = RouteProp<RootStackParamList, 'Chat'>;

export default function ChatScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Rt>();
  const { conversationId } = route.params;
  const { conversation, messages, sending, profileMissing, send, stop, reassignProfile } =
    useChatStream(conversationId);
  const listRef = useRef<FlatList<DisplayMessage>>(null);

  useLayoutEffect(() => {
    navigation.setOptions({ title: conversation?.title ?? '' });
  }, [navigation, conversation?.title]);

  function handleReassign() {
    navigation.navigate('ServerProfiles', {
      selectMode: true,
      onSelect: (profile) => {
        reassignProfile(profile.id);
        navigation.goBack();
      },
    });
  }

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        {profileMissing && (
          <View style={styles.banner}>
            <Text style={styles.bannerText}>
              Server profile removed — select a server to continue this chat.
            </Text>
            <TouchableOpacity onPress={handleReassign}>
              <Text style={styles.bannerAction}>Choose</Text>
            </TouchableOpacity>
          </View>
        )}

        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingVertical: 12 }}
          renderItem={({ item }) => <MessageBubble message={item} />}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        />

        <ComposerBar sending={sending} disabled={profileMissing} onSend={send} onStop={stop} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceAlt,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  bannerText: { color: colors.textMuted, fontSize: 12, flex: 1, marginRight: 12 },
  bannerAction: { color: colors.accent, fontSize: 13, fontWeight: '700' },
});
