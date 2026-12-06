import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { getOrdersByUser, orderStatusText } from '@/lib/orders';
import { paymentStatusText } from '@/components/PayFlow';
import { PayButton } from '@/components/PayButton';

export default async function AccountOrders() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  const orders = await getOrdersByUser(user.id);
  return (
    <>
      <h1>سفارش‌ها</h1>
      {orders.length === 0 ? (
        <p className="empty">هنوز سفارشی ندارید. <Link href="/#products">اولین سفارش را ثبت کنید</Link></p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr><th>کد</th><th>محصول</th><th>مبلغ</th><th>وضعیت</th><th>پرداخت</th><th></th></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td dir="ltr"><Link href={`/orders/${o.id}`}>{o.id}</Link></td>
                  <td>{o.productName}{o.planNote ? ` (${o.planNote})` : ''}</td>
                  <td>{o.amount ? o.amount.toLocaleString('fa-IR') + ' تومان' : '—'}</td>
                  <td><span className="status-pill">{orderStatusText[o.status]}</span></td>
                  <td>{paymentStatusText[o.paymentStatus]}</td>
                  <td>
                    {o.status === 'awaiting_payment' && o.paymentStatus !== 'paid' ? <PayButton orderId={o.id} /> : <Link href={`/orders/${o.id}`}>جزئیات</Link>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
