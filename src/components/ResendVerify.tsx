'use client';

import { useState } from 'react';

export function ResendVerify() {
  const [msg, setMsg] = useState('');
  async function go() {
    const res = await fetch('/api/account/resend', { method: 'POST' });
    setMsg(res.ok ? 'لینک دوباره ارسال شد.' : (await res.json()).error || 'خطا');
  }
  return (
    <>
      <button type="button" className="secondary-btn" onClick={go}>ارسال دوباره‌ی لینک</button>
      {msg && <span className="admin-save-msg" role="status"> {msg}</span>}
    </>
  );
}
