import { requireAdminPage } from '@/lib/auth';
import { getProducts } from '@/lib/catalog';
import { getAdminPlans } from '@/lib/plans-db';
import { AdminHeader } from '@/components/AdminHeader';
import { AdminNav } from '@/components/AdminNav';
import { PlanEditor } from '@/components/PlanEditor';
import { StockForm } from '@/components/StockForm';

export const dynamic = 'force-dynamic';

export default async function AdminProductsPage() {
  const user = await requireAdminPage();
  const [products, plans] = await Promise.all([getProducts(), getAdminPlans()]);
  const autoPlans = plans.filter((p) => p.auto);

  return (
    <main>
      <AdminHeader name={user.name} />
      <section className="dash admin-layout">
        <h1>محصولات و تنظیمات</h1>
        <p style={{ color: 'var(--muted)', marginBottom: 12 }}>
          قیمت پلن‌ها، تحویل خودکار و موجودی اکانت‌ها را اینجا مدیریت کنید.
        </p>
        <AdminNav active="/admin/products" />

        <h2 className="dash-title">پلن‌ها و قیمت</h2>
        <p className="note" style={{ marginBottom: 16 }}>
          اگر «تحویل خودکار» فعال باشد، بعد از پرداخت یک اکانت از موجودی برداشته می‌شود.
        </p>
        {products.map((p) => (
          <article key={p.id} className="admin-order-card">
            <h3 style={{ marginTop: 0 }}>{p.name}</h3>
            <PlanEditor productId={p.id} plans={plans.filter((x) => x.productId === p.id)} />
          </article>
        ))}

        <h2 className="dash-title">موجودی اکانت‌ها</h2>
        {autoPlans.length === 0 ? (
          <p className="empty">هنوز پلنی روی تحویل خودکار نیست. در بخش بالا فعال کنید.</p>
        ) : (
          autoPlans.map((pl) => (
            <article key={pl.productId + pl.id} className="admin-order-card">
              <div className="ticket-head">
                <strong>
                  {products.find((p) => p.id === pl.productId)?.name} · {pl.label}
                </strong>
                <span className="status-pill">
                  موجود: {pl.available.toLocaleString('fa-IR')} · فروخته‌شده:{' '}
                  {pl.sold.toLocaleString('fa-IR')}
                </span>
              </div>
              {pl.available <= 2 ? (
                <p className="form-error" role="status">
                  موجودی کم است. با تمام شدنش پلن در سایت «ناموجود» می‌شود.
                </p>
              ) : null}
              <StockForm productId={pl.productId} planId={pl.id} />
            </article>
          ))
        )}
      </section>
    </main>
  );
}
