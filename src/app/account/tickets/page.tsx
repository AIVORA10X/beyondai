import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { getTicketsByUser } from '@/lib/tickets';
import { TicketForm } from '@/components/TicketForm';

const LABEL = { open: 'باز', answered: 'پاسخ‌داده‌شده', closed: 'بسته' } as const;

export default async function AccountTickets() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  const tickets = await getTicketsByUser(user.id);
  return (
    <>
      <h1>پشتیبانی</h1>
      <h2 className="dash-title">تیکت جدید</h2>
      <TicketForm />
      <h2 className="dash-title">تیکت‌های من</h2>
      {tickets.length === 0 ? (
        <p className="empty">هنوز تیکتی نفرستاده‌اید.</p>
      ) : (
        <div className="ticket-list">
          {tickets.map((t) => (
            <div className="ticket-card" key={t.id}>
              <div className="ticket-head">
                <strong>{t.subject}</strong>
                <span className="status-pill">{LABEL[t.status]}</span>
              </div>
              <p>{t.message}</p>
              {t.reply && <p className="ticket-reply">پاسخ تیم: {t.reply}</p>}
              <small dir="ltr">{t.id} · {new Date(t.createdAt).toLocaleString('fa-IR')}</small>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
