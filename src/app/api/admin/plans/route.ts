import { NextRequest, NextResponse } from 'next/server';
import { getCurrentAdmin } from '@/lib/auth';
import { upsertPlan, deletePlan } from '@/lib/plans-db';

export async function POST(req: NextRequest) {
  if (!(await getCurrentAdmin())) return NextResponse.json({ error: 'دسترسی ندارید' }, { status: 401 });
  const b = await req.json();
  const label = String(b.label || '').trim();
  const amount = Math.round(Number(b.amount));
  if (!b.productId || !b.id || !label || !(amount >= 0)) {
    return NextResponse.json({ error: 'نام پلن و مبلغ را درست وارد کنید.' }, { status: 400 });
  }
  await upsertPlan({ productId: String(b.productId), id: String(b.id), label, amount, active: !!b.active, auto: !!b.auto });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  if (!(await getCurrentAdmin())) return NextResponse.json({ error: 'دسترسی ندارید' }, { status: 401 });
  const b = await req.json();
  await deletePlan(String(b.productId), String(b.id));
  return NextResponse.json({ ok: true });
}
