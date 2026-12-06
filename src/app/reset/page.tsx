'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function ResetPage() {
  const [password, setPassword] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const token = new URLSearchParams(window.location.search).get('token') || '';
    try {
      const res = await fetch('/api/auth/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      if (res.ok) setDone(true);
      else setError((await res.json()).error || 'خطا');
    } catch {
      setError('خطای شبکه');
    }
    setLoading(false);
  }

  return (
    <main>
      <header className="topbar">
        <Link className="brand" href="/">
          <span className="brand-mark" aria-hidden>B</span>
          <span>BeyondAI</span>
        </Link>
        <Link href="/login" className="auth-link">ورود</Link>
      </header>
      <div className="auth-page">
        <h1>رمز عبور جدید</h1>
        {done ? (
          <p role="status">رمز عبور عوض شد. <Link href="/login">وارد شوید</Link></p>
        ) : (
          <form onSubmit={onSubmit}>
            <div className="form-field">
              <label htmlFor="password">رمز جدید (حداقل ۸ کاراکتر)</label>
              <input id="password" type="password" dir="ltr" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
            </div>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="primary" type="submit" disabled={loading} style={{ width: '100%' }}>
              {loading ? '...' : 'ذخیره رمز جدید'}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
