import { NextRequest, NextResponse } from 'next/server';
import { getPaymentByAuthority, markPaymentPaid } from '@/lib/payments';
import { getOrderById, updateOrder } from '@/lib/orders';
import { isZarinpalEnabled, verifyZarinpalPayment } from '@/lib/payment';
import { notifyAdmin, notifyCustomer } from '@/lib/notify';
import { SITE } from '@/lib/site';
import { claimStock } from '@/lib/plans-db';
import { getCurrentUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const authority = req.nextUrl.searchParams.get('Authority') || req.nextUrl.searchParams.get('authority');
  const status = req.nextUrl.searchParams.get('Status') || req.nextUrl.searchParams.get('status');
  const origin = process.env.NEXT_PUBLIC_SITE_URL || `https://${SITE.domain}`;

  if (!authority) {
    return NextResponse.redirect(`${origin}/account?pay=fail`);
  }

  const payment = await getPaymentByAuthority(authority);
  if (!payment) {
    return NextResponse.redirect(`${origin}/account?pay=fail`);
  }

  if (payment.status === 'paid') {
    return NextResponse.redirect(`${origin}/account?pay=ok`);
  }

  if (payment.gateway === 'mock') {
    const mockAllowed = process.env.NODE_ENV !== 'production' || process.env.ALLOW_MOCK_PAY === '1';
    const user = await getCurrentUser();
    if (isZarinpalEnabled() || !mockAllowed || !user || user.id !== payment.userId) {
      return NextResponse.redirect(`${origin}/account?pay=fail`);
    }
  }

  const orderCheck = await getOrderById(payment.orderId);
  if (!orderCheck || orderCheck.amount !== payment.amount) {
    return NextResponse.redirect(`${origin}/account?pay=fail`);
  }

  if (status && status.toLowerCase() !== 'ok' && status.toLowerCase() !== 'success') {
    return NextResponse.redirect(`${origin}/account?pay=cancel`);
  }

  let refId = `MOCK-${Date.now()}`;

  if (payment.gateway === 'zarinpal' && isZarinpalEnabled()) {
    const verified = await verifyZarinpalPayment({
      authority,
      amountTomans: payment.amount,
    });
    if (!verified.ok) {
      return NextResponse.redirect(`${origin}/account?pay=fail`);
    }
    refId = verified.refId;
  }

  await markPaymentPaid(authority, refId);
  const order = await getOrderById(payment.orderId);
  if (order) {
    await updateOrder(order.id, order.status === 'awaiting_payment' ? { status: 'paid', paymentStatus: 'paid' } : { paymentStatus: 'paid' });
    const delivered = await claimStock(order);
    if (delivered) {
      await updateOrder(order.id, { status: 'completed', deliveryInfo: delivered });
      await notifyCustomer(order.userEmail, {
        type: 'order_created',
        title: `سفارش ${order.id} تحویل شد`,
        body: 'پرداخت انجام شد و اطلاعات اکانت در صفحه‌ی سفارش شما در سایت آماده است.',
        orderId: order.id,
      });
    }
    await notifyAdmin({
      type: 'order_created',
      title: `پرداخت موفق ${order.id}`,
      body: `سفارش ${order.id} پرداخت شد. مبلغ: ${order.amount} | ref: ${refId}`,
      orderId: order.id,
      userEmail: order.userEmail,
    });
    await notifyCustomer(order.userEmail, {
      type: 'order_created',
      title: `پرداخت سفارش ${order.id} موفق بود`,
      body: `پرداخت شما ثبت شد. کد پیگیری: ${refId}. تیم در حال آماده‌سازی تحویل است.`,
      orderId: order.id,
    });
  }

  return NextResponse.redirect(`${origin}/account?pay=ok&ref=${refId}`);
}
