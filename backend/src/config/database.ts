import "dotenv/config";
import { Pool } from "pg";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing from the environment variables.");
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

export async function connectDatabase(): Promise<void> {
  try {
    // Check the PostgreSQL connection
    await pool.query("SELECT 1");

    console.log("PostgreSQL database connected successfully.");

    // Create clients table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS clients (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT,
        company TEXT,
        phone TEXT,
        status TEXT NOT NULL DEFAULT 'Lead',
        notes TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create tasks table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT,
        client_id INTEGER REFERENCES clients(id) ON DELETE SET NULL,
        status TEXT NOT NULL DEFAULT 'Pending',
        priority TEXT NOT NULL DEFAULT 'Medium',
        due_date DATE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log("Database tables are ready.");
  } catch (error) {
    console.error("PostgreSQL connection failed:", error);
    throw error;
  }
}

export async function queryAll<T>(
  sql: string,
  params: unknown[] = []
): Promise<T[]> {
  const result = await pool.query(sql, params as any[]);
  return result.rows as T[];
}

export async function queryOne<T>(
  sql: string,
  params: unknown[] = []
): Promise<T | undefined> {
  const result = await pool.query(sql, params as any[]);
  return result.rows[0] as T | undefined;
}

export async function execute(
  sql: string,
  params: unknown[] = []
): Promise<number> {
  const result = await pool.query(sql, params as any[]);
  return result.rowCount ?? 0;
}