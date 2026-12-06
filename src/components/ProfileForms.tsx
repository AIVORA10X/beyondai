'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

async function send(url: string, body: object): Promise<string> {
  try {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const data = await res.json();
    return res.ok ? 'ذخیره شد.' : data.error || 'خطا';
  } catch {
    return 'خطای شبکه';
  }
}

export function ProfileForms({ name: initial, email }: { name: string; email: string }) {
  const router = useRouter();
  const [name, setName] = useState(initial);
  const [cur, setCur] = useState('');
  const [next, setNext] = useState('');
  const [m1, setM1] = useState('');
  const [m2, setM2] = useState('');

  return (
    <>
      <form
        className="trust-box"
        onSubmit={async (e) => {
          e.preventDefault();
          setM1(await send('/api/account/profile', { name }));
          router.refresh();
        }}
      >
        <div className="form-field">
          <label>نام</label>
          <input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={80} />
        </div>
        <div className="form-field">
          <label>ایمیل (قابل تغییر نیست)</label>
          <input value={email} dir="ltr" readOnly />
        </div>
        <button className="primary" type="submit">ذخیره نام</button>
        {m1 && <span className="admin-save-msg" role="status"> {m1}</span>}
      </form>

      <h2 className="dash-title">تغییر رمز عبور</h2>
      <form
        className="trust-box"
        onSubmit={async (e) => {
          e.preventDefault();
          const r = await send('/api/account/password', { current: cur, next });
          setM2(r);
          if (r === 'ذخیره شد.') {
            setCur('');
            setNext('');
          }
        }}
      >
        <div className="form-field">
          <label>رمز فعلی</label>
          <input type="password" dir="ltr" value={cur} onChange={(e) => setCur(e.target.value)} required autoComplete="current-password" />
        </div>
        <div className="form-field">
          <label>رمز جدید (حداقل ۸ کاراکتر)</label>
          <input type="password" dir="ltr" value={next} onChange={(e) => setNext(e.target.value)} required minLength={8} autoComplete="new-password" />
        </div>
        <button className="primary" type="submit">تغییر رمز</button>
        {m2 && <span className="admin-save-msg" role="status"> {m2}</span>}
      </form>
    </>
  );
}
