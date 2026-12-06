import { NextRequest, NextResponse } from 'next/server';
import { clientIp, rateLimit, TOO_MANY } from '@/lib/ratelimit';
import { findUserByEmail, verifyPassword, setSessionCookie } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    if (!(await rateLimit(`alogin:ip:${await clientIp()}`, 6, 600))) {
      return NextResponse.json({ error: TOO_MANY }, { status: 429 });
    }
    const user = email && password ? await findUserByEmail(String(email)) : undefined;
    if (!user || user.role !== 'admin' || !verifyPassword(String(password), user.passwordHash)) {
      return NextResponse.json({ error: 'ایمیل یا رمز عبور اشتباه است.' }, { status: 401 });
    }
    await setSessionCookie(user.id, 'admin');
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'خطای سرور.' }, { status: 500 });
  }
}
