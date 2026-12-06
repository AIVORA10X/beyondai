import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { findUserByEmail } from '@/lib/auth';
import { ensureSchema, getSql } from '@/lib/db';
import { notifyCustomer } from '@/lib/notify';
import { siteUrl } from '@/lib/site';
import { clientIp, rateLimit, TOO_MANY } from '@/lib/ratelimit';

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    const ip = await clientIp();
    if (!(await rateLimit(`forgot:ip:${ip}`, 5, 3600)) || !(await rateLimit(`forgot:em:${String(email).toLowerCase()}`, 3, 3600))) {
      return NextResponse.json({ error: TOO_MANY }, { status: 429 });
    }
    const user = email ? await findUserByEmail(String(email)) : undefined;
    if (user) {
      await ensureSchema();
      const sql = getSql();
      const token = crypto.randomBytes(32).toString('hex');
      const hash = crypto.createHash('sha256').update(token).digest('hex');
      await sql`INSERT INTO password_resets (token_hash, user_id, expires_at) VALUES (${hash}, ${user.id}, NOW() + INTERVAL '30 minutes')`;
      await notifyCustomer(user.email, {
        type: 'account',
        title: 'بازیابی رمز عبور BeyondAI',
        body: `برای انتخاب رمز جدید این لینک را باز کنید (۳۰ دقیقه اعتبار دارد):\n${siteUrl()}/reset?token=${token}\nاگر شما درخواست نکرده‌اید، این ایمیل را نادیده بگیرید.`,
      });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'خطای سرور.' }, { status: 500 });
  }
}
