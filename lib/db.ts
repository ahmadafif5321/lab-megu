import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { randomUUID } from "node:crypto";
import type { SubmissionInput } from "./validation";

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (db) return db;
  const path = resolve(process.env.DATABASE_PATH ?? "./data/submissions.db");
  mkdirSync(dirname(path), { recursive: true });
  db = new Database(path);
  db.pragma("journal_mode = WAL");
  db.exec(`CREATE TABLE IF NOT EXISTS submissions (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    company TEXT,
    problem TEXT NOT NULL,
    current_tools TEXT,
    desired_outcome TEXT,
    source TEXT NOT NULL DEFAULT 'lab.megu.my',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`);
  return db;
}

export function insertSubmission(input: SubmissionInput): { id: string } {
  const id = randomUUID();
  getDb().prepare(
    `INSERT INTO submissions (id, name, email, company, problem, current_tools, desired_outcome)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(id, input.name, input.email, input.company || null, input.problem,
        input.currentTools || null, input.desiredOutcome || null);
  return { id };
}
