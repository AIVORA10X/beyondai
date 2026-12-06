import { NextRequest, NextResponse } from 'next/server';
import { getCurrentAdmin } from '@/lib/auth';
import { addStock } from '@/lib/plans-db';

export async function POST(req: NextRequest) {
  if (!(await getCurrentAdmin())) return NextResponse.json({ error: 'دسترسی ندارید' }, { status: 401 });
  const b = await req.json();
  const lines = String(b.lines || '').split('\n');
  if (!b.productId || !b.planId || lines.every((l) => !l.trim())) {
    return NextResponse.json({ error: 'پلن را انتخاب و حداقل یک خط وارد کنید.' }, { status: 400 });
  }
  const n = await addStock(String(b.productId), String(b.planId), lines.slice(0, 500));
  return NextResponse.json({ ok: true, added: n });
}
