import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { sendVerificationEmail } from '@/lib/verify';
import { rateLimit, TOO_MANY } from '@/lib/ratelimit';

export async function POST() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'وارد شوید' }, { status: 401 });
  if (user.emailVerified) return NextResponse.json({ ok: true });
  if (!(await rateLimit(`resend:${user.id}`, 3, 3600))) return NextResponse.json({ error: TOO_MANY }, { status: 429 });
  await sendVerificationEmail(user.id, user.email);
  return NextResponse.json({ ok: true });
}
