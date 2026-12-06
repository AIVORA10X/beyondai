import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { ensureSchema, getSql } from '@/lib/db';
import { siteUrl } from '@/lib/site';

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token') || '';
  const hash = crypto.createHash('sha256').update(token).digest('hex');
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`DELETE FROM email_verifications WHERE token_hash = ${hash} AND expires_at > NOW() RETURNING user_id`;
  if (!rows[0]) return NextResponse.redirect(`${siteUrl()}/account?verified=0`);
  await sql`UPDATE users SET email_verified = TRUE WHERE id = ${String(rows[0].user_id)}`;
  return NextResponse.redirect(`${siteUrl()}/account?verified=1`);
}
