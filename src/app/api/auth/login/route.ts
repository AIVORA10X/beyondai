import { NextRequest, NextResponse } from 'next/server';
import { clientIp, rateLimit, TOO_MANY } from '@/lib/ratelimit';
import { findUserByEmail, verifyPassword, setSessionCookie } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password } = body;
    const ip = await clientIp();
    if (!(await rateLimit(`login:ip:${ip}`, 15, 600)) || !(await rateLimit(`login:em:${String(email).toLowerCase()}`, 8, 600))) {
      return NextResponse.json({ error: TOO_MANY }, { status: 429 });
    }
    if (!email || !password) {
      return NextResponse.json({ error: 'ایمیل و رمز عبور الزامی هستند.' }, { status: 400 });
    }
    const user = await findUserByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json({ error: 'ایمیل یا رمز عبور اشتباه است.' }, { status: 401 });
    }
    await setSessionCookie(user.id);
    const { passwordHash, ...safe } = user;
    return NextResponse.json({ user: safe });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'خطای سرور.' }, { status: 500 });
  }
}
