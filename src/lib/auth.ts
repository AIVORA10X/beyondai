import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import crypto from 'crypto';
import { ensureSchema, getSql } from './db';

export type UserRole = 'user' | 'admin';

export type User = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  emailVerified: boolean;
  createdAt: string;
};

function sessionSecret(): string {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 16) return s;
  if (process.env.NODE_ENV === 'production') throw new Error('SESSION_SECRET is not set');
  return 'dev-only-secret-not-for-production';
}

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || '')
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

function isAdminEmail(email: string): boolean {
  return ADMIN_EMAILS.includes(email.trim().toLowerCase());
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  const hashBuffer = Buffer.from(hash, 'hex');
  const test = crypto.scryptSync(password, salt, 64);
  try {
    return crypto.timingSafeEqual(hashBuffer, test);
  } catch {
    return false;
  }
}

function mapUser(row: Record<string, unknown>): User {
  const email = String(row.email);
  let role = (row.role as UserRole) || 'user';
  if (isAdminEmail(email)) role = 'admin';
  return {
    id: String(row.id),
    name: String(row.name),
    email,
    passwordHash: String(row.password_hash),
    emailVerified: row.email_verified !== false,
    role,
    createdAt: new Date(String(row.created_at)).toISOString(),
  };
}

async function ensureAdminRole(user: User): Promise<User> {
  if (!isAdminEmail(user.email) || user.role === 'admin') return user;
  try {
    const sql = getSql();
    await sql`UPDATE users SET role = 'admin' WHERE id = ${user.id}`;
  } catch {
    /* ignore */
  }
  return { ...user, role: 'admin' };
}

export async function createUser(
  name: string,
  email: string,
  password: string
): Promise<{ ok: true; user: Omit<User, 'passwordHash'> } | { ok: false; error: string }> {
  await ensureSchema();
  const sql = getSql();
  const normalized = email.trim().toLowerCase();
  if (password.length < 8) return { ok: false, error: 'رمز عبور باید حداقل ۸ کاراکتر باشد.' };
  if (!name.trim() || name.trim().length < 2) return { ok: false, error: 'نام باید حداقل ۲ کاراکتر باشد.' };
  const existing = await sql`SELECT id FROM users WHERE email = ${normalized} LIMIT 1`;
  if (existing.length > 0) return { ok: false, error: 'این ایمیل قبلاً ثبت شده است.' };
  const role: UserRole = isAdminEmail(normalized) ? 'admin' : 'user';
  const id = crypto.randomUUID();
  const passwordHash = hashPassword(password);
  const rows = await sql`
    INSERT INTO users (id, name, email, password_hash, role, email_verified)
    VALUES (${id}, ${name.trim()}, ${normalized}, ${passwordHash}, ${role}, ${!process.env.RESEND_API_KEY})
    RETURNING id, name, email, password_hash, role, created_at, email_verified
  `;
  const user = mapUser(rows[0] as Record<string, unknown>);
  const { passwordHash: _, ...safe } = user;
  return { ok: true, user: safe };
}

export async function findUserByEmail(email: string): Promise<User | undefined> {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT id, name, email, password_hash, role, created_at, email_verified
    FROM users WHERE email = ${email.trim().toLowerCase()} LIMIT 1
  `;
  if (!rows[0]) return undefined;
  return ensureAdminRole(mapUser(rows[0] as Record<string, unknown>));
}

function sign(value: string): string {
  return crypto.createHmac('sha256', sessionSecret()).update(value).digest('hex');
}

export type SessionKind = 'user' | 'admin';

const COOKIES = { user: 'beyondai_session', admin: 'beyondai_admin' } as const;
const MAX_AGE = { user: 30 * 24 * 60 * 60, admin: 8 * 60 * 60 } as const;

export function createSessionToken(userId: string, kind: SessionKind = 'user'): string {
  const payload = `${kind}.${userId}.${Date.now()}`;
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string, kind: SessionKind = 'user'): string | null {
  const parts = token.split('.');
  if (parts.length !== 4 || parts[0] !== kind) return null;
  const [k, userId, ts, signature] = parts;
  const payload = `${k}.${userId}.${ts}`;
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) return null;
  if (Date.now() - Number(ts) > MAX_AGE[kind] * 1000) return null;
  return userId;
}

export async function setSessionCookie(userId: string, kind: SessionKind = 'user') {
  const cookieStore = await cookies();
  cookieStore.set(COOKIES[kind], createSessionToken(userId, kind), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: kind === 'admin' ? 'strict' : 'lax',
    path: '/',
    maxAge: MAX_AGE[kind],
  });
}

export async function clearSessionCookie(kind: SessionKind = 'user') {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIES[kind]);
}

async function userFromCookie(kind: SessionKind): Promise<User | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIES[kind])?.value;
  if (!token) return null;
  const userId = verifySessionToken(token, kind);
  if (!userId) return null;
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`
    SELECT id, name, email, password_hash, role, created_at, email_verified
    FROM users WHERE id = ${userId} LIMIT 1
  `;
  if (!rows[0]) return null;
  return mapUser(rows[0] as Record<string, unknown>);
}

export async function getCurrentUser(): Promise<Omit<User, 'passwordHash'> | null> {
  const u = await userFromCookie('user');
  if (!u) return null;
  const { passwordHash: _p, ...safe } = u;
  return { ...safe, role: 'user' };
}

export async function getCurrentAdmin(): Promise<Omit<User, 'passwordHash'> | null> {
  const u = await userFromCookie('admin');
  if (!u || u.role !== 'admin') return null;
  const { passwordHash: _p, ...safe } = u;
  return safe;
}

export async function requireAdmin(): Promise<Omit<User, 'passwordHash'>> {
  const admin = await getCurrentAdmin();
  if (!admin) throw new Error('UNAUTHORIZED_ADMIN');
  return admin;
}

export async function requireAdminPage(): Promise<Omit<User, 'passwordHash'>> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect('/admin/login');
  return admin;
}

export async function updateUserName(
  userId: string,
  name: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const n = name.trim();
  if (n.length < 2 || n.length > 80) return { ok: false, error: 'نام باید بین ۲ تا ۸۰ کاراکتر باشد.' };
  await ensureSchema();
  const sql = getSql();
  await sql`UPDATE users SET name = ${n} WHERE id = ${userId}`;
  return { ok: true };
}

export async function changePassword(
  userId: string,
  current: string,
  next: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (next.length < 8) return { ok: false, error: 'رمز جدید باید حداقل ۸ کاراکتر باشد.' };
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`SELECT password_hash FROM users WHERE id = ${userId} LIMIT 1`;
  if (!rows[0] || !verifyPassword(current, String(rows[0].password_hash))) {
    return { ok: false, error: 'رمز فعلی اشتباه است.' };
  }
  await sql`UPDATE users SET password_hash = ${hashPassword(next)} WHERE id = ${userId}`;
  return { ok: true };
}
