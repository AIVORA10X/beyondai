import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import {
  getOrderById,
  getOrders,
  updateOrder,
  orderStatusText,
  type OrderStatus,
  type PaymentStatus,
} from '@/lib/orders';
import { notifyCustomer } from '@/lib/notify';

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }
  return NextResponse.json({ orders: await getOrders() });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }
  try {
    const body = await req.json();
    const { id, status, teamNote, amount, paymentStatus, deliveryInfo } = body;
    if (!id) return NextResponse.json({ error: 'id الزامی' }, { status: 400 });

    const before = await getOrderById(id);
    const order = await updateOrder(id, {
      status: status as OrderStatus | undefined,
      teamNote,
      amount,
      paymentStatus: paymentStatus as PaymentStatus | undefined,
      deliveryInfo,
    });
    if (!order) return NextResponse.json({ error: 'یافت نشد' }, { status: 404 });

    // اعلان به مشتری هنگام تغییر وضعیت مهم
    if (before && status && status !== before.status) {
      let title = `به‌روزرسانی سفارش ${order.id}`;
      let bodyText = `وضعیت سفارش شما: ${orderStatusText[order.status]}`;
      if (status === 'awaiting_payment') {
        title = `سفارش ${order.id} آماده پرداخت است`;
        bodyText = `مبلغ نهایی: ${order.amount.toLocaleString('fa-IR')} تومان. از داشبورد پرداخت کنید.`;
      } else if (status === 'completed') {
        title = `سفارش ${order.id} تکمیل شد`;
        bodyText = order.deliveryInfo
          ? `تحویل انجام شد.\n${order.deliveryInfo}`
          : 'سفارش شما تکمیل شد.';
      } else if (status === 'rejected') {
        title = `سفارش ${order.id} رد شد`;
        bodyText = order.teamNote || 'سفارش رد شد. در صورت نیاز تیکت بزنید.';
      }
      await notifyCustomer(order.userEmail, {
        type: 'order_created',
        title,
        body: bodyText,
        orderId: order.id,
      });
    }

    return NextResponse.json({ order });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'خطای سرور' }, { status: 500 });
  }
}
