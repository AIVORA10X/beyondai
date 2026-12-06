'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (res.ok) {
        router.push('/admin');
        router.refresh();
        return;
      }
      setError((await res.json()).error || 'خطا');
    } catch {
      setError('خطای شبکه');
    }
    setLoading(false);
  }

  return (
    <main className="admin-site">
      <div className="auth-page" style={{ maxWidth: 400 }}>
        <h1 style={{ fontSize: '1.3rem' }}>ورود به پنل مدیریت</h1>
        <p style={{ color: 'var(--muted)', fontSize: 14 }}>این بخش جدا از حساب مشتریان است.</p>
        <form onSubmit={onSubmit}>
          <div className="form-field">
            <label>ایمیل</label>
            <input type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
          </div>
          <div className="form-field">
            <label>رمز عبور</label>
            <input type="password" dir="ltr" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary" type="submit" disabled={loading} style={{ width: '100%' }}>
            {loading ? '...' : 'ورود'}
          </button>
        </form>
      </div>
    </main>
  );
}
