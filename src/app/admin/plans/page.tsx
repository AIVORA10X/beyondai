import { requireAdminPage } from '@/lib/auth';
import { getProducts } from '@/lib/catalog';
import { getAdminPlans } from '@/lib/plans-db';
import { AdminHeader } from '@/components/AdminHeader';
import { AdminNav } from '@/components/AdminNav';
import { PlanEditor } from '@/components/PlanEditor';

export const dynamic = 'force-dynamic';

export default async function AdminPlansPage() {
  const user = await requireAdminPage();
  const [products, plans] = await Promise.all([getProducts(), getAdminPlans()]);
  return (
    <main>
      <AdminHeader name={user.name} />
      <section className="dash admin-layout">
        <h1>پلن‌ها و قیمت</h1>
        <AdminNav active="/admin/plans" />
        <p className="note">پلن «تحویل خودکار» بعد از پرداخت، یک اکانت از موجودی برمی‌دارد و سفارش را تکمیل می‌کند. موجودی در بخش «موجودی اکانت‌ها» اضافه می‌شود.</p>
        {products.map((p) => (
          <article key={p.id} className="admin-order-card">
            <h2 style={{ marginTop: 0 }}>{p.name}</h2>
            <PlanEditor productId={p.id} plans={plans.filter((x) => x.productId === p.id)} />
          </article>
        ))}
      </section>
    </main>
  );
}
