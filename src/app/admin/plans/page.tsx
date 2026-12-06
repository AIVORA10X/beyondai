import { requireAdminPage } from '@/lib/auth';
import { getAdminPlans } from '@/lib/plans-db';
import { getProducts } from '@/lib/catalog';
import { AdminHeader } from '@/components/AdminHeader';
import { AdminNav } from '@/components/AdminNav';
import { PlanEditor } from '@/components/PlanEditor';

export const dynamic = 'force-dynamic';

export default async function AdminPlansPage() {
  const user = await requireAdminPage();
  const [plans, products] = await Promise.all([getAdminPlans(), getProducts()]);
  return (
    <main>
      <AdminHeader name={user.name} />
      <section className="dash admin-layout">
        <h1>پلن‌ها و قیمت‌ها</h1>
        <p style={{ color: 'var(--muted)' }}>پلن‌های هر محصول را ویرایش کنید. تحویل خودکار از موجودی استفاده می‌کند.</p>
        <AdminNav active="/admin/plans" />
        <PlanEditor plans={plans} products={products} />
      </section>
    </main>
  );
}
