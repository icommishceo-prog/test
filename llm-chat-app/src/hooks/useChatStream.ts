import { useCallback, useEffect, useRef, useState } from 'react';
import { conversationStore } from '../storage/conversationStore';
import { messageStore } from '../storage/messageStore';
import { serverProfileStore } from '../storage/serverProfileStore';
import { getProviderForProfile } from '../providers/getProvider';
import { ChatMessage, LLMError, StreamHandle } from '../types/llm';
import { Conversation, StoredMessage } from '../types/models';

export interface DisplayMessage extends StoredMessage {
  streaming?: boolean;
}

export function useChatStream(conversationId: string) {
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<DisplayMessage[]>([]);
  const [sending, setSending] = useState(false);
  const [profileMissing, setProfileMissing] = useState(false);

  const handleRef = useRef<StreamHandle | null>(null);
  const partialRef = useRef('');

  const load = useCallback(async () => {
    const [convo, history] = await Promise.all([
      conversationStore.get(conversationId),
      messageStore.listForConversation(conversationId),
    ]);
    setConversation(convo);
    setMessages(history);
    if (convo?.serverProfileId) {
      const profile = await serverProfileStore.get(convo.serverProfileId);
      setProfileMissing(!profile);
    } else {
      setProfileMissing(true);
    }
  }, [conversationId]);

  useEffect(() => {
    load();
  }, [load]);

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (
        trimmed.length === 0 ||
        sending ||
        !conversation ||
        !conversation.serverProfileId ||
        profileMissing
      ) {
        return;
      }

      const profile = await serverProfileStore.get(conversation.serverProfileId);
      if (!profile) {
        setProfileMissing(true);
        return;
      }

      const userMessage = await messageStore.append({
        conversationId,
        role: 'user',
        content: trimmed,
      });

      const historyForModel: ChatMessage[] = [...messages, userMessage].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const placeholderId = `pending-${Date.now()}`;
      partialRef.current = '';
      setMessages((prev) => [
        ...prev,
        userMessage,
        {
          id: placeholderId,
          conversationId,
          role: 'assistant',
          content: '',
          status: 'complete',
          createdAt: Date.now(),
          streaming: true,
        },
      ]);
      setSending(true);

      const token = await serverProfileStore.getToken(profile.id);
      const provider = getProviderForProfile(profile, token);

      const streamHandle = provider.streamChat({
        model: conversation.model,
        messages: historyForModel,
        onToken: (delta) => {
          partialRef.current += delta;
          setMessages((prev) =>
            prev.map((m) => (m.id === placeholderId ? { ...m, content: m.content + delta } : m)),
          );
        },
      });
      handleRef.current = streamHandle;

      try {
        const full = await streamHandle.promise;
        const saved = await messageStore.append({
          conversationId,
          role: 'assistant',
          content: full,
          status: 'complete',
        });
        setMessages((prev) => prev.map((m) => (m.id === placeholderId ? saved : m)));
        await conversationStore.touch(conversationId);
      } catch (e) {
        const err = e instanceof LLMError ? e : new LLMError(String(e));
        const status = err.kind === 'aborted' ? 'aborted' : 'error';
        const content = status === 'aborted' ? partialRef.current : `⚠️ ${err.message}`;

        const saved = await messageStore.append({
          conversationId,
          role: 'assistant',
          content,
          status,
        });
        setMessages((prev) => prev.map((m) => (m.id === placeholderId ? saved : m)));
        await conversationStore.touch(conversationId);
      } finally {
        handleRef.current = null;
        setSending(false);
      }
    },
    [conversation, conversationId, messages, profileMissing, sending],
  );

  const stop = useCallback(() => {
    handleRef.current?.abort();
  }, []);

  const reassignProfile = useCallback(
    async (profileId: string) => {
      await conversationStore.reassignServerProfile(conversationId, profileId);
      await load();
    },
    [conversationId, load],
  );

  return { conversation, messages, sending, profileMissing, send, stop, reassignProfile };
}
