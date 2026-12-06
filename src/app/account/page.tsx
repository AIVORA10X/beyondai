import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { getOrdersByUser, orderStatusText } from '@/lib/orders';
import { getTicketsByUser } from '@/lib/tickets';
import { PayButton } from '@/components/PayButton';
import { PayFlow } from '@/components/PayFlow';

const DONE = ['completed', 'rejected', 'cancelled'];

export default async function AccountHome({
  searchParams,
}: {
  searchParams: Promise<{ pay?: string; ref?: string; ordered?: string; verified?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  const sp = await searchParams;
  const [orders, tickets] = await Promise.all([getOrdersByUser(user.id), getTicketsByUser(user.id)]);
  const active = orders.filter((o) => !DONE.includes(o.status));
  const needPay = orders.filter((o) => o.status === 'awaiting_payment' && o.paymentStatus !== 'paid');
  const answered = tickets.filter((t) => t.status === 'answered').length;

  return (
    <>
      <h1>سلام، {user.name}</h1>

      {sp.verified === '1' && <div className="trust-box" role="status"><strong>ایمیل شما تأیید شد.</strong></div>}
      {sp.verified === '0' && <div className="trust-box" role="alert">لینک تأیید نامعتبر است یا منقضی شده. از بالای صفحه دوباره درخواست بدهید.</div>}
      {sp.pay === 'ok' && (
        <div className="trust-box" role="status">
          <strong style={{ color: 'var(--ok)' }}>پرداخت ثبت شد</strong>
          {sp.ref ? <p style={{ fontSize: 13 }}>کد پیگیری: <span dir="ltr">{sp.ref}</span></p> : null}
        </div>
      )}
      {sp.pay === 'fail' && (
        <div className="trust-box" role="alert">
          <strong style={{ color: 'var(--bad)' }}>پرداخت ناموفق بود</strong>
          <p style={{ fontSize: 13 }}>دوباره از دکمه‌ی پرداخت امتحان کنید یا تیکت بزنید.</p>
        </div>
      )}
      {sp.pay === 'cancel' && <div className="trust-box" role="status">پرداخت لغو شد. سفارش شما هنوز منتظر پرداخت است.</div>}
      {sp.ordered === '1' && <div className="trust-box" role="status"><strong>سفارش ثبت شد.</strong> بعد از بررسی، مبلغ نهایی برایتان اعلام می‌شود.</div>}

      <div className="stats-grid">
        <div className="stat-card"><span className="stat-label">سفارش در جریان</span><strong>{active.length.toLocaleString('fa-IR')}</strong></div>
        <div className="stat-card"><span className="stat-label">منتظر پرداخت</span><strong>{needPay.length.toLocaleString('fa-IR')}</strong></div>
        <div className="stat-card"><span className="stat-label">کل سفارش‌ها</span><strong>{orders.length.toLocaleString('fa-IR')}</strong></div>
        <div className="stat-card"><span className="stat-label">تیکت پاسخ‌داده‌شده</span><strong>{answered.toLocaleString('fa-IR')}</strong></div>
      </div>

      {needPay.length > 0 && (
        <>
          <h2 className="dash-title">نیاز به پرداخت</h2>
          {needPay.map((o) => (
            <div className="trust-box" key={o.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
              <span>
                {o.productName}{o.planNote ? ` (${o.planNote})` : ''}: <strong>{o.amount.toLocaleString('fa-IR')} تومان</strong>
              </span>
              <PayButton orderId={o.id} />
            </div>
          ))}
        </>
      )}

      <h2 className="dash-title">سفارش‌های در جریان</h2>
      {active.length === 0 ? (
        <p className="empty">سفارش فعالی ندارید. <Link href="/#products">محصولات را ببینید</Link></p>
      ) : (
        active.map((o) => (
          <article className="admin-order-card" key={o.id}>
            <div className="ticket-head">
              <strong>{o.productName}{o.planNote ? ` (${o.planNote})` : ''}</strong>
              <span className="status-pill">{orderStatusText[o.status]}</span>
            </div>
            <PayFlow status={o.status} />
            <Link href={`/orders/${o.id}`} style={{ fontSize: 13 }}>جزئیات {o.id}</Link>
          </article>
        ))
      )}
    </>
  );
}
