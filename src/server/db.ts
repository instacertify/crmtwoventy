import fs from "fs";
import path from "path";
import { DatabaseSync } from "node:sqlite";
import { databasePath } from "./env";

export type SqlParam = string | number | null | bigint;

let current: DatabaseSync | null = null;

export function migrate(db: DatabaseSync) {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    id TEXT PRIMARY KEY,
    applied_at TEXT NOT NULL
  )`);
  const dir = path.join(process.cwd(), "migrations");
  const files = fs.readdirSync(dir).filter((file) => file.endsWith(".sql")).sort();
  const appliedRows = db.prepare("SELECT id FROM schema_migrations").all() as { id: string }[];
  const applied = new Set(appliedRows.map((row) => row.id));
  for (const file of files) {
    if (applied.has(file)) continue;
    const sql = fs.readFileSync(path.join(dir, file), "utf8");
    db.exec("BEGIN");
    try {
      db.exec(sql);
      db.prepare("INSERT INTO schema_migrations (id, applied_at) VALUES (?, ?)").run(file, new Date().toISOString());
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }
}

export function getDb() {
  if (!current) {
    const file = databasePath();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const db = new DatabaseSync(file);
    db.exec("PRAGMA foreign_keys = ON");
    current = db;
    migrate(db);
  }
  return current;
}

export function resetDb() {
  current?.close();
  current = null;
}

export function all<T>(sql: string, params: SqlParam[] = []) {
  return getDb().prepare(sql).all(...params) as T[];
}

export function get<T>(sql: string, params: SqlParam[] = []) {
  return getDb().prepare(sql).get(...params) as T | undefined;
}

export function run(sql: string, params: SqlParam[] = []) {
  return getDb().prepare(sql).run(...params);
}

export function transaction<T>(fn: () => T): T {
  const db = getDb();
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function appliedMigrations() {
  return all<{ id: string; applied_at: string }>("SELECT id, applied_at FROM schema_migrations ORDER BY id");
}
