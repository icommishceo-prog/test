import * as Crypto from 'expo-crypto';
import { getDb } from './db';
import { Conversation } from '../types/models';

interface ConversationRow {
  id: string;
  server_profile_id: string | null;
  model: string;
  title: string;
  created_at: number;
  updated_at: number;
}

function fromRow(row: ConversationRow): Conversation {
  return {
    id: row.id,
    serverProfileId: row.server_profile_id,
    model: row.model,
    title: row.title,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const conversationStore = {
  async list(): Promise<Conversation[]> {
    const db = await getDb();
    const rows = await db.getAllAsync<ConversationRow>(
      'SELECT * FROM conversations ORDER BY updated_at DESC',
    );
    return rows.map(fromRow);
  },

  async get(id: string): Promise<Conversation | null> {
    const db = await getDb();
    const row = await db.getFirstAsync<ConversationRow>(
      'SELECT * FROM conversations WHERE id = ?',
      id,
    );
    return row ? fromRow(row) : null;
  },

  async create(input: {
    serverProfileId: string;
    model: string;
    title?: string;
  }): Promise<Conversation> {
    const db = await getDb();
    const id = Crypto.randomUUID();
    const now = Date.now();
    const title = input.title?.trim() || 'New chat';

    await db.runAsync(
      'INSERT INTO conversations (id, server_profile_id, model, title, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
      id,
      input.serverProfileId,
      input.model,
      title,
      now,
      now,
    );

    return {
      id,
      serverProfileId: input.serverProfileId,
      model: input.model,
      title,
      createdAt: now,
      updatedAt: now,
    };
  },

  async rename(id: string, title: string): Promise<void> {
    const db = await getDb();
    await db.runAsync('UPDATE conversations SET title = ? WHERE id = ?', title.trim(), id);
  },

  async touch(id: string): Promise<void> {
    const db = await getDb();
    await db.runAsync('UPDATE conversations SET updated_at = ? WHERE id = ?', Date.now(), id);
  },

  async reassignServerProfile(id: string, serverProfileId: string): Promise<void> {
    const db = await getDb();
    await db.runAsync(
      'UPDATE conversations SET server_profile_id = ? WHERE id = ?',
      serverProfileId,
      id,
    );
  },

  async remove(id: string): Promise<void> {
    const db = await getDb();
    // messages.conversation_id has ON DELETE CASCADE.
    await db.runAsync('DELETE FROM conversations WHERE id = ?', id);
  },
};
