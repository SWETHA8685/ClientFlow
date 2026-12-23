
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import initSqlJs, { type Database, type SqlJsStatic } from "sql.js";

let SQL: SqlJsStatic;
let db: Database;
let databasePath = "";

export async function connectDatabase(): Promise<void> {
  SQL = await initSqlJs();

  databasePath = path.resolve(
    process.cwd(),
    process.env.DB_PATH ?? "./data/clientflow.sqlite"
  );

  fs.mkdirSync(path.dirname(databasePath), { recursive: true });

  if (fs.existsSync(databasePath)) {
    const fileBuffer = fs.readFileSync(databasePath);
    db = new SQL.Database(new Uint8Array(fileBuffer));
  } else {
    db = new SQL.Database();
  }

  db.run("PRAGMA foreign_keys = ON");

  db.run(`
    CREATE TABLE IF NOT EXISTS clients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT,
      company TEXT,
      phone TEXT,
      status TEXT NOT NULL DEFAULT 'Lead',
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      client_id INTEGER,
      status TEXT NOT NULL DEFAULT 'Pending',
      priority TEXT NOT NULL DEFAULT 'Medium',
      due_date TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE SET NULL
    )
  `);

  saveDatabase();
}

function ensureConnected(): void {
  if (!db) {
    throw new Error(
      "Database is not connected. Call connectDatabase() first."
    );
  }
}

function saveDatabase(): void {
  ensureConnected();

  const data = db.export();
  fs.writeFileSync(databasePath, Buffer.from(data));
}

export function queryAll<T>(
  sql: string,
  params: unknown[] = []
): T[] {
  ensureConnected();

  const statement = db.prepare(sql);

  try {
    const safeParams = params.map((value) => {
      if (typeof value === "boolean") {
        return value ? 1 : 0;
      }

      return value as string | number | null | Uint8Array;
    });

    statement.bind(safeParams);

    const rows: T[] = [];

    while (statement.step()) {
      rows.push(statement.getAsObject() as T);
    }

    return rows;
  } finally {
    statement.free();
  }
}

export function queryOne<T>(
  sql: string,
  params: unknown[] = []
): T | undefined {
  return queryAll<T>(sql, params)[0];
}

export function execute(
  sql: string,
  params: unknown[] = []
): number {
  ensureConnected();

  const safeParams = params.map((value) => {
    if (typeof value === "boolean") {
      return value ? 1 : 0;
    }

    return value as string | number | null | Uint8Array;
  });

  db.run(sql, safeParams);

  const changedRows = db.getRowsModified();

  saveDatabase();

  return changedRows;
}

export function getLastInsertId(): number {
  const row = queryOne<{ id: number }>(
    "SELECT last_insert_rowid() AS id"
  );

  return Number(row?.id ?? 0);
}
