import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser, changePassword } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'وارد شوید' }, { status: 401 });
  const { current, next } = await req.json();
  const r = await changePassword(user.id, String(current || ''), String(next || ''));
  return r.ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: r.error }, { status: 400 });
}
