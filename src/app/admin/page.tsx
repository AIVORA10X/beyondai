import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { getOrders } from '@/lib/orders';
import { getTickets } from '@/lib/tickets';
import { getProducts } from '@/lib/catalog';
import { Header } from '@/components/Header';
import { AdminNav } from '@/components/AdminNav';

export default async function AdminHomePage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  if (user.role !== 'admin') redirect('/dashboard');

  const [orders, tickets, products] = await Promise.all([
    getOrders(),
    getTickets(),
    getProducts(),
  ]);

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
          سلام {user.name} — مسیر کار سفارش‌ها را از اینجا دنبال کنید.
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
          <Link href="/admin/products" className="stat-card">
            <span className="stat-label">محصولات</span>
            <strong>{products.length}</strong>
          </Link>
        </div>

        <div className="trust-box" style={{ marginTop: 24 }}>
          <strong>مسیر استاندارد هر سفارش</strong>
          <ol style={{ marginTop: 10, paddingRight: 18, color: 'var(--muted)', fontSize: 14, lineHeight: 1.9 }}>
            <li>سفارش جدید → وضعیت «در انتظار بررسی»</li>
            <li>مبلغ را وارد کنید و وضعیت را «منتظر پرداخت» کنید</li>
            <li>مشتری پرداخت می‌کند → «پرداخت‌شده»</li>
            <li>کار را انجام دهید → «در حال انجام»</li>
            <li>اطلاعات تحویل را بنویسید و «تکمیل‌شده» کنید</li>
          </ol>
        </div>

        <div className="admin-quick" style={{ marginTop: 20 }}>
          <Link href="/admin/orders" className="primary">
            مدیریت سفارش‌ها
          </Link>
          <Link href="/admin/products" className="secondary-btn">
            قیمت‌ها
          </Link>
          <Link href="/admin/tickets" className="secondary-btn">
            تیکت‌ها
          </Link>
        </div>
      </section>
    </main>
  );
}
