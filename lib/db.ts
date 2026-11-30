// Neon in production; an embedded Postgres (PGlite, stored in .data/) when no
// DATABASE_URL is set, so the project runs locally without any account.

type Row = Record<string, unknown>;
type Query = (text: string, params?: unknown[]) => Promise<Row[]>;

const globalForDb = globalThis as unknown as { query?: Promise<Query> };

async function connect(): Promise<Query> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { neon } = await import("@neondatabase/serverless");
    const sql = neon(url);
    return (text, params = []) => sql.query(text, params) as Promise<Row[]>;
  }
  if (process.env.VERCEL) throw new Error("DATABASE_URL is not set");
  const { PGlite } = await import("@electric-sql/pglite");
  const db = await PGlite.create("./.data");
  return async (text, params = []) => (await db.query<Row>(text, params)).rows;
}

export async function query<T extends Row = Row>(text: string, params?: unknown[]): Promise<T[]> {
  globalForDb.query ??= connect();
  return (await (await globalForDb.query)(text, params)) as T[];
}

const SCHEMA = [
  `create table if not exists users (
    id text primary key check (id in ('a', 'b')),
    name text not null,
    password_hash text not null
  )`,
  `create table if not exists sessions (
    token_hash text primary key,
    user_id text not null references users(id) on delete cascade,
    expires_at timestamptz not null
  )`,
  `create table if not exists login_attempts (
    id bigint generated always as identity primary key,
    ip text not null,
    user_id text not null,
    attempted_at timestamptz not null default now()
  )`,
  `create index if not exists login_attempts_at on login_attempts (attempted_at)`,
  `create table if not exists budgets (
    category text not null check (category in ('loisirs', 'courses', 'transport', 'imprevus')),
    effective_week date not null,
    amount integer not null check (amount between 0 and 999999),
    primary key (category, effective_week)
  )`,
  `create table if not exists expenses (
    id uuid primary key,
    user_id text not null references users(id),
    category text not null check (category in ('loisirs', 'courses', 'transport', 'imprevus')),
    amount integer not null check (amount between 1 and 999999),
    note text not null default '' check (char_length(note) <= 80),
    spent_on date not null,
    created_at timestamptz not null default now()
  )`,
  `create index if not exists expenses_spent_on on expenses (spent_on)`,
];

export async function migrate(): Promise<void> {
  for (const statement of SCHEMA) await query(statement);
}
