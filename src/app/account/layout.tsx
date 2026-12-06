import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { Header } from '@/components/Header';
import { ResendVerify } from '@/components/ResendVerify';
import { AccountNav } from '@/components/AccountNav';

export const metadata = { robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect('/login?next=/account');
  return (
    <main>
      <Header />
      <div className="account-shell">
        <aside>
          <div className="account-me">
            <div className="avatar" aria-hidden>{user.name.slice(0, 1)}</div>
            <div>
              <strong>{user.name}</strong>
              <span dir="ltr">{user.email}</span>
            </div>
          </div>
          <AccountNav />
        </aside>
        <section className="account-main">
          {!user.emailVerified && (
            <div className="trust-box" role="status">
              <strong>ایمیل شما هنوز تأیید نشده است.</strong>
              <p style={{ fontSize: 13 }}>برای ثبت سفارش، لینکی که به <span dir="ltr">{user.email}</span> فرستادیم را باز کنید.</p>
              <ResendVerify />
            </div>
          )}
          {children}
        </section>
      </div>
    </main>
  );
}
