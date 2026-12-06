'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function StockForm({ productId, planId }: { productId: string; planId: string }) {
  const router = useRouter();
  const [lines, setLines] = useState('');
  const [msg, setMsg] = useState('');
  async function add() {
    const res = await fetch('/api/admin/stock', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ productId, planId, lines }) });
    const d = await res.json();
    setMsg(res.ok ? `${d.added} مورد اضافه شد` : d.error || 'خطا');
    if (res.ok) {
      setLines('');
      router.refresh();
    }
  }
  return (
    <div>
      <textarea rows={3} dir="ltr" value={lines} onChange={(e) => setLines(e.target.value)} placeholder="هر خط یک اکانت: email:password یا لینک دعوت" style={{ width: '100%', borderRadius: 12, padding: 10, fontFamily: 'inherit' }} />
      <button type="button" className="primary" onClick={add} style={{ marginTop: 8 }}>افزودن به موجودی</button>
      {msg && <span className="admin-save-msg" role="status"> {msg}</span>}
    </div>
  );
}
