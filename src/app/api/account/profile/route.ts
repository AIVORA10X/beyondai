import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser, updateUserName } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'وارد شوید' }, { status: 401 });
  const { name } = await req.json();
  const r = await updateUserName(user.id, String(name || ''));
  return r.ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: r.error }, { status: 400 });
}
