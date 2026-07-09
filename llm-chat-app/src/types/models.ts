export interface ServerProfile {
  id: string;
  name: string;
  baseUrl: string;
  hasToken: boolean;
  defaultModel: string | null;
  createdAt: number;
}

export type MessageStatus = 'complete' | 'aborted' | 'error';

export interface Conversation {
  id: string;
  serverProfileId: string | null;
  model: string;
  title: string;
  createdAt: number;
  updatedAt: number;
}

export interface StoredMessage {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
  status: MessageStatus;
  createdAt: number;
}
