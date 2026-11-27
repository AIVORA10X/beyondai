import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { getOrderById, orderStatusText } from '@/lib/orders';
import { Header } from '@/components/Header';
import { SiteFooter } from '@/components/SiteFooter';
import { PayButton } from '@/components/PayButton';

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const { id } = await params;
  const order = await getOrderById(id);
  if (!order) notFound();
  if (order.userId !== user.id && user.role !== 'admin') redirect('/dashboard');

  const canPay = order.status === 'awaiting_payment' && order.paymentStatus !== 'paid';

  return (
    <main>
      <Header />
      <section className="dash" style={{ maxWidth: 720 }}>
        <div className="eyebrow">
          <span />
          جزئیات سفارش
        </div>
        <h1 style={{ fontSize: '1.4rem' }} dir="ltr">
          {order.id}
        </h1>

        <div className="trust-box" style={{ marginTop: 16 }}>
          <p>
            <strong>محصول:</strong> {order.productName}
          </p>
          <p>
            <strong>وضعیت:</strong>{' '}
            <span className="status-pill">{orderStatusText[order.status]}</span>
          </p>
          <p>
            <strong>مبلغ:</strong>{' '}
            {order.amount
              ? order.amount.toLocaleString('fa-IR') + ' تومان'
              : 'پس از بررسی اعلام می‌شود'}
          </p>
          <p>
            <strong>پرداخت:</strong> {order.paymentStatus}
          </p>
          {order.planNote ? (
            <p>
              <strong>پلن:</strong> {order.planNote}
            </p>
          ) : null}
          {order.userNote ? (
            <p>
              <strong>یادداشت شما:</strong> {order.userNote}
            </p>
          ) : null}
          {order.teamNote ? (
            <p>
              <strong>پیام تیم:</strong> {order.teamNote}
            </p>
          ) : null}
          {order.deliveryInfo ? (
            <div
              style={{
                marginTop: 12,
                padding: 12,
                borderRadius: 12,
                background: 'rgba(16,185,129,0.08)',
                border: '1px solid rgba(16,185,129,0.25)',
              }}
            >
              <strong style={{ color: 'var(--ok)' }}>اطلاعات تحویل</strong>
              <p style={{ marginTop: 6, whiteSpace: 'pre-wrap' }}>{order.deliveryInfo}</p>
            </div>
          ) : null}
          <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 12 }}>
            ثبت: {new Date(order.createdAt).toLocaleString('fa-IR')}
          </p>
        </div>

        <div className="dash-actions" style={{ marginTop: 20 }}>
          {canPay ? <PayButton orderId={order.id} /> : null}
          <Link href="/dashboard" className="secondary-btn">
            بازگشت به داشبورد
          </Link>
          <Link href="/support" className="secondary-btn">
            پشتیبانی
          </Link>
        </div>

        <ol style={{ marginTop: 28, color: 'var(--muted)', fontSize: 14, lineHeight: 1.8 }}>
          <li>ثبت سفارش</li>
          <li>بررسی و اعلام مبلغ توسط تیم</li>
          <li>پرداخت</li>
          <li>تحویل و تکمیل</li>
        </ol>
      </section>
      <SiteFooter />
    </main>
  );
}
