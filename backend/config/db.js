import { mkdirSync } from "node:fs";
import { resolve, dirname, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

const backendDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
let database;

export async function connectDB() {
  if (database) return;
  const configuredPath = process.env.DATABASE_FILE || "./data/collabco.sqlite";
  const databasePath = configuredPath === ":memory:"
    ? configuredPath
    : isAbsolute(configuredPath) ? configuredPath : resolve(backendDir, configuredPath);
  if (databasePath !== ":memory:") mkdirSync(dirname(databasePath), { recursive: true });
  database = new DatabaseSync(databasePath);
  database.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL, role TEXT NOT NULL CHECK(role IN ('creator', 'brand', 'admin')),
      createdAt TEXT NOT NULL, updatedAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS creators (
      id TEXT PRIMARY KEY, user TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      bio TEXT NOT NULL DEFAULT '', niche TEXT NOT NULL DEFAULT '[]', location TEXT NOT NULL DEFAULT '',
      followers REAL NOT NULL DEFAULT 0, socials TEXT NOT NULL DEFAULT '{}',
      portfolio TEXT NOT NULL DEFAULT '[]', rating REAL NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL, updatedAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS brands (
      id TEXT PRIMARY KEY, user TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      companyName TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', website TEXT NOT NULL DEFAULT '',
      industry TEXT NOT NULL DEFAULT '', location TEXT NOT NULL DEFAULT '', rating REAL NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL, updatedAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS campaigns (
      id TEXT PRIMARY KEY, brand TEXT NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
      title TEXT NOT NULL, description TEXT NOT NULL, niche TEXT NOT NULL, budget REAL NOT NULL CHECK(budget >= 0),
      platform TEXT NOT NULL, audience TEXT NOT NULL DEFAULT '', requirements TEXT NOT NULL DEFAULT '',
      deadline TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'completed', 'closed')),
      createdAt TEXT NOT NULL, updatedAt TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS campaigns_brand_idx ON campaigns(brand);
    CREATE INDEX IF NOT EXISTS campaigns_status_deadline_idx ON campaigns(status, deadline);
    CREATE TABLE IF NOT EXISTS applications (
      id TEXT PRIMARY KEY, campaign TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
      creator TEXT NOT NULL REFERENCES creators(id) ON DELETE CASCADE, pitch TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'shortlisted', 'accepted', 'rejected')),
      createdAt TEXT NOT NULL, updatedAt TEXT NOT NULL, UNIQUE(campaign, creator)
    );
    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY, campaign TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
      author TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      recipient TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5), feedback TEXT NOT NULL,
      createdAt TEXT NOT NULL, updatedAt TEXT NOT NULL, UNIQUE(campaign, author, recipient)
    );
  `);
  console.log(`SQLite connected: ${databasePath}`);
}

export function getDB() {
  if (!database) throw new Error("Database is not connected. Start the API through server.js.");
  return database;
}
