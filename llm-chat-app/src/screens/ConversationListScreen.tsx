import React, { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/RootNavigator';
import { colors } from '../theme';
import { conversationStore } from '../storage/conversationStore';
import { serverProfileStore } from '../storage/serverProfileStore';
import { Conversation, ServerProfile } from '../types/models';
import EmptyState from '../components/EmptyState';

type Nav = NativeStackNavigationProp<RootStackParamList, 'ConversationList'>;

export default function ConversationListScreen() {
  const navigation = useNavigation<Nav>();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [hasProfiles, setHasProfiles] = useState<boolean | null>(null);
  const [renaming, setRenaming] = useState<Conversation | null>(null);
  const [renameText, setRenameText] = useState('');

  const reload = useCallback(async () => {
    const [convos, profiles] = await Promise.all([
      conversationStore.list(),
      serverProfileStore.list(),
    ]);
    setConversations(convos);
    setHasProfiles(profiles.length > 0);
  }, []);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  function openModelPicker(profile: ServerProfile) {
    navigation.navigate('ModelPicker', {
      profileId: profile.id,
      onSelect: async (modelId: string) => {
        const conversation = await conversationStore.create({
          serverProfileId: profile.id,
          model: modelId,
        });
        navigation.navigate('Chat', { conversationId: conversation.id });
      },
    });
  }

  const handleNewChat = useCallback(async () => {
    const profiles = await serverProfileStore.list();
    if (profiles.length === 0) {
      navigation.navigate('ServerProfileEditor', {});
      return;
    }
    if (profiles.length === 1) {
      openModelPicker(profiles[0]);
      return;
    }
    navigation.navigate('ServerProfiles', {
      selectMode: true,
      onSelect: openModelPicker,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigation]);

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={handleNewChat} hitSlop={12} style={{ marginRight: 4 }}>
          <Text style={styles.headerAction}>New chat</Text>
        </TouchableOpacity>
      ),
      headerLeft: () => (
        <TouchableOpacity
          onPress={() => navigation.navigate('ServerProfiles', {})}
          hitSlop={12}
          style={{ marginLeft: 4 }}
        >
          <Text style={styles.headerAction}>Servers</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation, handleNewChat]);

  function handleLongPress(conversation: Conversation) {
    Alert.alert(conversation.title, undefined, [
      {
        text: 'Rename',
        onPress: () => {
          setRenaming(conversation);
          setRenameText(conversation.title);
        },
      },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          Alert.alert('Delete chat?', 'This removes the conversation and its messages.', [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Delete',
              style: 'destructive',
              onPress: async () => {
                await conversationStore.remove(conversation.id);
                reload();
              },
            },
          ]),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }

  async function saveRename() {
    if (renaming && renameText.trim().length > 0) {
      await conversationStore.rename(renaming.id, renameText.trim());
      reload();
    }
    setRenaming(null);
  }

  if (hasProfiles === false) {
    return (
      <EmptyState
        title="No servers configured"
        body="Add the address of a local LLM server (Ollama, LM Studio, llama.cpp server) to start chatting."
        ctaLabel="Add a server"
        onPressCta={() => navigation.navigate('ServerProfileEditor', {})}
      />
    );
  }

  return (
    <>
      {conversations.length === 0 ? (
        <EmptyState
          title="No chats yet"
          body="Start a new chat to talk to a model on your local server."
          ctaLabel="New chat"
          onPressCta={handleNewChat}
        />
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingVertical: 4 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.row}
              onPress={() => navigation.navigate('Chat', { conversationId: item.id })}
              onLongPress={() => handleLongPress(item)}
            >
              <Text style={styles.title} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={styles.model} numberOfLines={1}>
                {item.model}
              </Text>
            </TouchableOpacity>
          )}
        />
      )}

      <Modal visible={renaming !== null} transparent animationType="fade">
        <View style={styles.renameBackdrop}>
          <View style={styles.renameCard}>
            <Text style={styles.renameLabel}>Rename chat</Text>
            <TextInput
              style={styles.renameInput}
              value={renameText}
              onChangeText={setRenameText}
              autoFocus
              placeholderTextColor={colors.textMuted}
            />
            <View style={styles.renameActions}>
              <TouchableOpacity onPress={() => setRenaming(null)} style={styles.renameBtn}>
                <Text style={styles.renameBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={saveRename} style={styles.renameBtn}>
                <Text style={[styles.renameBtnText, { color: colors.accent, fontWeight: '700' }]}>
                  Save
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  headerAction: { color: colors.accent, fontSize: 15, fontWeight: '600' },
  row: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: { color: colors.textPrimary, fontSize: 16, fontWeight: '600' },
  model: { color: colors.textMuted, fontSize: 13, marginTop: 2 },
  renameBackdrop: {
    flex: 1,
    backgroundColor: '#0008',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  renameCard: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 16,
  },
  renameLabel: { color: colors.textPrimary, fontSize: 15, fontWeight: '600', marginBottom: 10 },
  renameInput: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: colors.textPrimary,
    fontSize: 15,
  },
  renameActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 14,
    gap: 20,
  },
  renameBtn: { paddingVertical: 6, paddingHorizontal: 4 },
  renameBtnText: { color: colors.textMuted, fontSize: 15 },
});
