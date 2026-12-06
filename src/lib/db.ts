import { neon } from '@neondatabase/serverless';

export function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set');
  return neon(url);
}

let migrated = false;

export async function ensureSchema() {
  if (migrated) return;
  const sql = getSql();
  await sql`CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'user',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
  await sql`CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id),
    user_name TEXT NOT NULL, user_email TEXT NOT NULL,
    product_id TEXT NOT NULL, product_name TEXT NOT NULL,
    plan_note TEXT DEFAULT '', user_note TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'pending_review',
    payment_status TEXT NOT NULL DEFAULT 'none', amount INTEGER NOT NULL DEFAULT 0,
    team_note TEXT, delivery_info TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
  await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivery_info TEXT`;
  await sql`CREATE TABLE IF NOT EXISTS tickets (
    id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id),
    user_name TEXT NOT NULL, user_email TEXT NOT NULL,
    subject TEXT NOT NULL, message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open', reply TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
  await sql`CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL DEFAULT '',
    short_desc TEXT NOT NULL DEFAULT '', description TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'active', price_label TEXT NOT NULL DEFAULT '',
    amount INTEGER NOT NULL DEFAULT 0, delivery_note TEXT NOT NULL DEFAULT '',
    features JSONB NOT NULL DEFAULT '[]', tag TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
  await sql`CREATE TABLE IF NOT EXISTS payments (
    id TEXT PRIMARY KEY,
    order_id TEXT NOT NULL REFERENCES orders(id),
    user_id TEXT NOT NULL,
    amount INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    authority TEXT,
    ref_id TEXT,
    gateway TEXT NOT NULL DEFAULT 'mock',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    paid_at TIMESTAMPTZ
  )`;
  await sql`CREATE TABLE IF NOT EXISTS rate_limits (
    id BIGSERIAL PRIMARY KEY, key TEXT NOT NULL, ts TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
  await sql`CREATE INDEX IF NOT EXISTS rate_limits_key_ts ON rate_limits (key, ts)`;
  await sql`CREATE TABLE IF NOT EXISTS password_resets (
    token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id),
    expires_at TIMESTAMPTZ NOT NULL, used BOOLEAN NOT NULL DEFAULT FALSE)`;
  await sql`CREATE TABLE IF NOT EXISTS plans (
    product_id TEXT NOT NULL, id TEXT NOT NULL, label TEXT NOT NULL, amount INT NOT NULL DEFAULT 0,
    active BOOLEAN NOT NULL DEFAULT TRUE, auto BOOLEAN NOT NULL DEFAULT FALSE, sort INT NOT NULL DEFAULT 0,
    PRIMARY KEY (product_id, id))`;
  await sql`CREATE TABLE IF NOT EXISTS stock (
    id BIGSERIAL PRIMARY KEY, product_id TEXT NOT NULL, plan_id TEXT NOT NULL, payload TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'available', order_id TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), sold_at TIMESTAMPTZ)`;
  await sql`CREATE INDEX IF NOT EXISTS stock_lookup ON stock (product_id, plan_id, status)`;
  await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS plan_id TEXT`;
  await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified BOOLEAN NOT NULL DEFAULT TRUE`;
  await sql`CREATE TABLE IF NOT EXISTS email_verifications (
    token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), expires_at TIMESTAMPTZ NOT NULL)`;
  migrated = true;
}
