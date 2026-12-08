import Link from 'next/link';
import { requireAdminPage } from '@/lib/auth';
import { getOrders } from '@/lib/orders';
import { getTickets } from '@/lib/tickets';
import { Header } from '@/components/Header';
import { AdminNav } from '@/components/AdminNav';

export default async function AdminHomePage() {
  const user = await requireAdminPage();
  const [orders, tickets] = await Promise.all([getOrders(), getTickets()]);

  const needReview = orders.filter((o) => o.status === 'pending_review').length;
  const awaitingPay = orders.filter((o) => o.status === 'awaiting_payment').length;
  const paid = orders.filter((o) => o.status === 'paid' || o.paymentStatus === 'paid').length;
  const inProgress = orders.filter((o) => o.status === 'in_progress').length;
  const openTickets = tickets.filter((t) => t.status === 'open').length;

  return (
    <main>
      <Header />
      <section className="dash admin-layout">
        <div className="eyebrow">
          <span />
          پنل ادمین BeyondAI
        </div>
        <h1>مدیریت سایت</h1>
        <p style={{ color: 'var(--muted)', marginBottom: 12 }}>
          سلام {user.name} — فقط تنظیمات محصولات، سفارش‌ها و تیکت‌ها.
        </p>
        <AdminNav active="/admin" />

        <div className="stats-grid" style={{ marginTop: 24 }}>
          <Link href="/admin/orders" className="stat-card">
            <span className="stat-label">نیاز به بررسی</span>
            <strong>{needReview}</strong>
          </Link>
          <Link href="/admin/orders" className="stat-card">
            <span className="stat-label">منتظر پرداخت</span>
            <strong>{awaitingPay}</strong>
          </Link>
          <Link href="/admin/orders" className="stat-card">
            <span className="stat-label">پرداخت‌شده</span>
            <strong>{paid}</strong>
          </Link>
          <Link href="/admin/orders" className="stat-card">
            <span className="stat-label">در حال انجام</span>
            <strong>{inProgress}</strong>
          </Link>
          <Link href="/admin/tickets" className="stat-card">
            <span className="stat-label">تیکت باز</span>
            <strong>{openTickets}</strong>
          </Link>
        </div>

        <div className="admin-quick" style={{ marginTop: 20, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link href="/admin/orders" className="primary">
            سفارش‌ها
          </Link>
          <Link href="/admin/products" className="secondary-btn">
            محصولات و تنظیمات
          </Link>
          <Link href="/admin/tickets" className="secondary-btn">
            تیکت‌ها
          </Link>
        </div>
      </section>
    </main>
  );
}
