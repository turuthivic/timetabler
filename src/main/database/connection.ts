/**
 * Database connection management.
 * Uses better-sqlite3 for synchronous SQLite access (compatible with both Bun and Node.js/Electron).
 */

import Database from 'better-sqlite3';
import path from 'path';
import { SCHEMA_SQL } from './schema.js';

let db: Database.Database | null = null;

/**
 * Get the path for the database file.
 * In production, stores in the Electron user data directory.
 * Allows override via parameter for testing.
 */
export function getDatabasePath(customPath?: string): string {
  if (customPath) return customPath;
  // Dynamically import Electron app to avoid top-level dependency
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { app } = require('electron');
  const userDataPath = (app as { getPath: (name: string) => string }).getPath(
    'userData'
  );
  return path.join(userDataPath, 'timetabler.db');
}

/**
 * Initialize and return the database connection.
 * Creates the database file and schema if they don't exist.
 * Used inside Electron main process.
 */
export function initDatabase(dbPath?: string): Database.Database {
  if (db) return db;

  const resolvedPath = dbPath ?? getDatabasePath();
  db = new Database(resolvedPath);

  // Enable WAL mode for better concurrent performance
  db.exec('PRAGMA journal_mode = WAL');
  // Enable foreign key constraints
  db.exec('PRAGMA foreign_keys = ON');

  // Create schema
  db.exec(SCHEMA_SQL);

  return db;
}

/**
 * Initialize a database connection without Electron app dependency.
 * Used for testing and CLI scripts.
 */
export function initDatabaseDirect(dbPath: string): Database.Database {
  const connection = new Database(dbPath);
  connection.exec('PRAGMA journal_mode = WAL');
  connection.exec('PRAGMA foreign_keys = ON');
  connection.exec(SCHEMA_SQL);
  db = connection;
  return connection;
}

/**
 * Get the existing database connection.
 * Throws if not initialized.
 */
export function getDatabase(): Database.Database {
  if (!db) {
    throw new Error(
      'Database not initialized. Call initDatabase() or initDatabaseDirect() first.'
    );
  }
  return db;
}

/**
 * Close the database connection.
 */
export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
  }
}
