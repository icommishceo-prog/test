import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { getDb } from './db';
import { ServerProfile } from '../types/models';

function tokenKey(profileId: string): string {
  return `server_token_${profileId}`;
}

interface ServerProfileRow {
  id: string;
  name: string;
  base_url: string;
  has_token: number;
  default_model: string | null;
  created_at: number;
}

function fromRow(row: ServerProfileRow): ServerProfile {
  return {
    id: row.id,
    name: row.name,
    baseUrl: row.base_url,
    hasToken: row.has_token === 1,
    defaultModel: row.default_model,
    createdAt: row.created_at,
  };
}

export const serverProfileStore = {
  async list(): Promise<ServerProfile[]> {
    const db = await getDb();
    const rows = await db.getAllAsync<ServerProfileRow>(
      'SELECT * FROM server_profiles ORDER BY created_at ASC',
    );
    return rows.map(fromRow);
  },

  async get(id: string): Promise<ServerProfile | null> {
    const db = await getDb();
    const row = await db.getFirstAsync<ServerProfileRow>(
      'SELECT * FROM server_profiles WHERE id = ?',
      id,
    );
    return row ? fromRow(row) : null;
  },

  async getToken(id: string): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(tokenKey(id));
    } catch {
      return null;
    }
  },

  async create(input: {
    name: string;
    baseUrl: string;
    token?: string;
    defaultModel?: string | null;
  }): Promise<ServerProfile> {
    const db = await getDb();
    const id = Crypto.randomUUID();
    const createdAt = Date.now();
    const hasToken = Boolean(input.token && input.token.trim().length > 0);

    await db.runAsync(
      'INSERT INTO server_profiles (id, name, base_url, has_token, default_model, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      id,
      input.name.trim(),
      input.baseUrl.trim(),
      hasToken ? 1 : 0,
      input.defaultModel ?? null,
      createdAt,
    );
    if (hasToken) {
      await SecureStore.setItemAsync(tokenKey(id), input.token!.trim());
    }

    return {
      id,
      name: input.name.trim(),
      baseUrl: input.baseUrl.trim(),
      hasToken,
      defaultModel: input.defaultModel ?? null,
      createdAt,
    };
  },

  /**
   * `token` is tri-state: `undefined` leaves the stored token untouched (the
   * normal case when editing without re-entering the secret), `''` clears
   * it, and a non-empty string replaces it.
   */
  async update(
    id: string,
    input: {
      name: string;
      baseUrl: string;
      token?: string;
      hasTokenCurrently: boolean;
      defaultModel?: string | null;
    },
  ): Promise<void> {
    const db = await getDb();
    const tokenProvided = input.token !== undefined;
    const newHasToken = tokenProvided
      ? input.token!.trim().length > 0
      : input.hasTokenCurrently;

    await db.runAsync(
      'UPDATE server_profiles SET name = ?, base_url = ?, has_token = ?, default_model = ? WHERE id = ?',
      input.name.trim(),
      input.baseUrl.trim(),
      newHasToken ? 1 : 0,
      input.defaultModel ?? null,
      id,
    );

    if (!tokenProvided) return;
    if (newHasToken) {
      await SecureStore.setItemAsync(tokenKey(id), input.token!.trim());
    } else {
      await SecureStore.deleteItemAsync(tokenKey(id));
    }
  },

  async remove(id: string): Promise<void> {
    const db = await getDb();
    // Conversations keep a soft reference to server_profile_id — no cascade here,
    // so existing conversation history survives a profile being removed.
    await db.runAsync('DELETE FROM server_profiles WHERE id = ?', id);
    await SecureStore.deleteItemAsync(tokenKey(id));
  },
};
