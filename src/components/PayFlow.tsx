import type { Order, OrderStatus } from '@/lib/orders';

const STEPS = ['ثبت سفارش', 'بررسی و اعلام مبلغ', 'پرداخت', 'تحویل'] as const;

export const paymentStatusText: Record<Order['paymentStatus'], string> = {
  none: 'هنوز پرداختی ثبت نشده',
  pending: 'در انتظار تأیید درگاه',
  paid: 'پرداخت شد',
  failed: 'ناموفق',
};

function stageOf(status: OrderStatus): number {
  if (status === 'completed') return 4;
  if (status === 'paid' || status === 'in_progress' || status === 'awaiting_user') return 3;
  if (status === 'awaiting_payment') return 2;
  if (status === 'pending_review') return 1;
  return -1;
}

const HINTS: Partial<Record<OrderStatus, string>> = {
  pending_review: 'تیم سفارش را بررسی می‌کند و مبلغ نهایی را اعلام می‌کند.',
  awaiting_payment: 'مبلغ اعلام شد. با دکمه‌ی پرداخت به درگاه زرین‌پال می‌روید.',
  paid: 'پرداخت ثبت شد و تیم تحویل را شروع می‌کند.',
  in_progress: 'تیم در حال تحویل است.',
  awaiting_user: 'تیم برای ادامه به پاسخ شما نیاز دارد. تیکت بزنید.',
  completed: 'سفارش تحویل شد. اطلاعات تحویل پایین همین صفحه است.',
};

export function PayFlow({ status }: { status: OrderStatus }) {
  const stage = stageOf(status);
  if (stage < 0) {
    return (
      <div className="track" role="status">
        <b>{status === 'rejected' ? 'سفارش رد شد' : 'سفارش لغو شد'}</b>
        <p>برای پیگیری از بخش پشتیبانی تیکت بزنید.</p>
      </div>
    );
  }
  return (
    <div className="track">
      <ol aria-label="مراحل سفارش">
        {STEPS.map((label, i) => (
          <li key={label} className={i < stage ? 'done' : i === stage ? 'now' : ''} aria-current={i === stage ? 'step' : undefined}>
            {label}
          </li>
        ))}
      </ol>
      {HINTS[status] ? <p>{HINTS[status]}</p> : null}
    </div>
  );
}
