import { headers } from 'next/headers';
import { ensureSchema, getSql } from './db';

export async function clientIp(): Promise<string> {
  const h = await headers();
  return (h.get('x-forwarded-for') || '').split(',')[0].trim() || h.get('x-real-ip') || 'unknown';
}

/** true یعنی مجاز است. شمارش در دیتابیس است تا روی Vercel هم کار کند. */
export async function rateLimit(key: string, max: number, windowSec: number): Promise<boolean> {
  await ensureSchema();
  const sql = getSql();
  if (Math.random() < 0.02) await sql`DELETE FROM rate_limits WHERE ts < NOW() - INTERVAL '1 day'`;
  const rows = await sql`
    SELECT COUNT(*)::int AS c FROM rate_limits
    WHERE key = ${key} AND ts > NOW() - make_interval(secs => ${windowSec}::int)`;
  if (Number(rows[0]?.c || 0) >= max) return false;
  await sql`INSERT INTO rate_limits (key) VALUES (${key})`;
  return true;
}

export const TOO_MANY = 'تعداد تلاش‌ها زیاد است. چند دقیقه بعد دوباره امتحان کنید.';
