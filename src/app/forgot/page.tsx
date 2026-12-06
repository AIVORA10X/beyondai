'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function ForgotPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/forgot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (res.ok) setSent(true);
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
        <h1>بازیابی رمز عبور</h1>
        {sent ? (
          <p role="status">اگر این ایمیل حساب داشته باشد، لینک بازیابی تا چند دقیقه‌ی دیگر برایش ارسال می‌شود. پوشه‌ی اسپم را هم نگاه کنید.</p>
        ) : (
          <form onSubmit={onSubmit}>
            <div className="form-field">
              <label htmlFor="email">ایمیل حساب</label>
              <input id="email" type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="primary" type="submit" disabled={loading} style={{ width: '100%' }}>
              {loading ? '...' : 'ارسال لینک بازیابی'}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
