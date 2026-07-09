import * as Crypto from 'expo-crypto';
import { getDb } from './db';
import { MessageStatus, StoredMessage } from '../types/models';

interface MessageRow {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant';
  content: string;
  status: MessageStatus;
  created_at: number;
}

function fromRow(row: MessageRow): StoredMessage {
  return {
    id: row.id,
    conversationId: row.conversation_id,
    role: row.role,
    content: row.content,
    status: row.status,
    createdAt: row.created_at,
  };
}

export const messageStore = {
  async listForConversation(conversationId: string): Promise<StoredMessage[]> {
    const db = await getDb();
    const rows = await db.getAllAsync<MessageRow>(
      'SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC',
      conversationId,
    );
    return rows.map(fromRow);
  },

  async append(input: {
    conversationId: string;
    role: 'user' | 'assistant';
    content: string;
    status?: MessageStatus;
  }): Promise<StoredMessage> {
    const db = await getDb();
    const id = Crypto.randomUUID();
    const createdAt = Date.now();
    const status = input.status ?? 'complete';

    await db.runAsync(
      'INSERT INTO messages (id, conversation_id, role, content, status, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      id,
      input.conversationId,
      input.role,
      input.content,
      status,
      createdAt,
    );

    return {
      id,
      conversationId: input.conversationId,
      role: input.role,
      content: input.content,
      status,
      createdAt,
    };
  },

  async updateContent(id: string, content: string, status: MessageStatus): Promise<void> {
    const db = await getDb();
    await db.runAsync(
      'UPDATE messages SET content = ?, status = ? WHERE id = ?',
      content,
      status,
      id,
    );
  },
};
