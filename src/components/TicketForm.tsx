'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function TicketForm() {
  const router = useRouter();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg('');
    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, message }),
      });
      if (res.ok) {
        setSubject('');
        setMessage('');
        setMsg('تیکت ارسال شد.');
        router.refresh();
      } else {
        setMsg((await res.json()).error || 'خطا');
      }
    } catch {
      setMsg('خطای شبکه');
    }
    setLoading(false);
  }

  return (
    <form onSubmit={onSubmit} className="trust-box">
      <div className="form-field">
        <label>موضوع</label>
        <input value={subject} onChange={(e) => setSubject(e.target.value)} required maxLength={120} placeholder="مثلاً مشکل سفارش" />
      </div>
      <div className="form-field">
        <label>پیام</label>
        <textarea rows={4} value={message} onChange={(e) => setMessage(e.target.value)} required maxLength={3000} />
      </div>
      <button className="primary" type="submit" disabled={loading}>{loading ? '...' : 'ارسال تیکت'}</button>
      {msg && <span className="admin-save-msg" role="status"> {msg}</span>}
    </form>
  );
}
