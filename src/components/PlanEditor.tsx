'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { AdminPlan } from '@/lib/plans-db';

type Row = Pick<AdminPlan, 'productId' | 'id' | 'label' | 'amount' | 'active' | 'auto'>;

function PlanRow({ row, isNew, onDone }: { row: Row; isNew?: boolean; onDone: () => void }) {
  const [r, setR] = useState(row);
  const [msg, setMsg] = useState('');
  async function save() {
    const res = await fetch('/api/admin/plans', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(r) });
    setMsg(res.ok ? 'ذخیره شد' : (await res.json()).error || 'خطا');
    if (res.ok) onDone();
  }
  async function remove() {
    if (!confirm('این پلن حذف شود؟')) return;
    await fetch('/api/admin/plans', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ productId: r.productId, id: r.id }) });
    onDone();
  }
  return (
    <div className="admin-form-row" style={{ alignItems: 'end' }}>
      <label>پلن<input value={r.label} onChange={(e) => setR({ ...r, label: e.target.value })} placeholder="مثلاً یک‌ماهه" /></label>
      <label>مبلغ (تومان)<input type="number" min={0} value={r.amount} onChange={(e) => setR({ ...r, amount: Number(e.target.value) })} /></label>
      <label style={{ flex: 'none' }}><span>فعال</span><input type="checkbox" checked={r.active} onChange={(e) => setR({ ...r, active: e.target.checked })} /></label>
      <label style={{ flex: 'none' }}><span>تحویل خودکار</span><input type="checkbox" checked={r.auto} onChange={(e) => setR({ ...r, auto: e.target.checked })} /></label>
      <button type="button" className="primary" onClick={save}>{isNew ? 'افزودن' : 'ذخیره'}</button>
      {!isNew && <button type="button" className="secondary-btn" onClick={remove}>حذف</button>}
      {msg && <span className="admin-save-msg" role="status">{msg}</span>}
    </div>
  );
}

export function PlanEditor({ productId, plans }: { productId: string; plans: AdminPlan[] }) {
  const router = useRouter();
  const [draftId, setDraftId] = useState(() => `p${Date.now().toString(36)}`);
  const done = () => {
    setDraftId(`p${Date.now().toString(36)}`);
    router.refresh();
  };
  return (
    <div>
      {plans.map((p) => (
        <PlanRow key={p.id + p.label + p.amount + String(p.active) + String(p.auto)} row={p} onDone={done} />
      ))}
      <PlanRow key={draftId} isNew row={{ productId, id: draftId, label: '', amount: 0, active: true, auto: false }} onDone={done} />
    </div>
  );
}
