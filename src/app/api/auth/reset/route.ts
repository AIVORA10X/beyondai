import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { hashPassword } from '@/lib/auth';
import { ensureSchema, getSql } from '@/lib/db';
import { clientIp, rateLimit, TOO_MANY } from '@/lib/ratelimit';

export async function POST(req: NextRequest) {
  try {
    const { token, password } = await req.json();
    if (!(await rateLimit(`reset:ip:${await clientIp()}`, 10, 3600))) {
      return NextResponse.json({ error: TOO_MANY }, { status: 429 });
    }
    if (typeof token !== 'string' || typeof password !== 'string' || password.length < 8) {
      return NextResponse.json({ error: 'رمز جدید باید حداقل ۸ کاراکتر باشد.' }, { status: 400 });
    }
    await ensureSchema();
    const sql = getSql();
    const hash = crypto.createHash('sha256').update(token).digest('hex');
    const rows = await sql`
      UPDATE password_resets SET used = TRUE
      WHERE token_hash = ${hash} AND used = FALSE AND expires_at > NOW()
      RETURNING user_id`;
    if (!rows[0]) return NextResponse.json({ error: 'لینک نامعتبر است یا منقضی شده. دوباره درخواست بدهید.' }, { status: 400 });
    await sql`UPDATE users SET password_hash = ${hashPassword(password)} WHERE id = ${String(rows[0].user_id)}`;
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'خطای سرور.' }, { status: 500 });
  }
}
