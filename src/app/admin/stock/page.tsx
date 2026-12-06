import { requireAdminPage } from '@/lib/auth';
import { getProducts } from '@/lib/catalog';
import { getAdminPlans } from '@/lib/plans-db';
import { AdminHeader } from '@/components/AdminHeader';
import { AdminNav } from '@/components/AdminNav';
import { StockForm } from '@/components/StockForm';

export const dynamic = 'force-dynamic';

export default async function AdminStockPage() {
  const user = await requireAdminPage();
  const [products, plans] = await Promise.all([getProducts(), getAdminPlans()]);
  const auto = plans.filter((p) => p.auto);
  return (
    <main>
      <AdminHeader name={user.name} />
      <section className="dash admin-layout">
        <h1>موجودی اکانت‌ها</h1>
        <AdminNav active="/admin/stock" />
        {auto.length === 0 ? (
          <p className="empty">هیچ پلنی روی «تحویل خودکار» نیست. از بخش «پلن‌ها» فعالش کنید.</p>
        ) : (
          auto.map((pl) => (
            <article key={pl.productId + pl.id} className="admin-order-card">
              <div className="ticket-head">
                <strong>{products.find((p) => p.id === pl.productId)?.name} · {pl.label}</strong>
                <span className="status-pill">موجود: {pl.available.toLocaleString('fa-IR')} · فروخته‌شده: {pl.sold.toLocaleString('fa-IR')}</span>
              </div>
              {pl.available <= 2 && <p className="form-error" role="status">موجودی کم است. با تمام شدنش پلن در سایت «ناموجود» می‌شود.</p>}
              <StockForm productId={pl.productId} planId={pl.id} />
            </article>
          ))
        )}
      </section>
    </main>
  );
}
