import * as SQLite from 'expo-sqlite';
import { MIGRATION_001_INIT } from './migrations/001_init';

const DB_NAME = 'llm_chat.db';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function open(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync(DB_NAME);
  await db.execAsync('PRAGMA foreign_keys = ON;');
  await db.execAsync(MIGRATION_001_INIT);
  return db;
}

/** Lazily opens (once) and runs migrations on the app's single SQLite database. */
export function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = open();
  }
  return dbPromise;
}
