import { DEFAULT_PRODUCTS, getProducts } from '@/lib/catalog';
import { getPlansMap } from '@/lib/plans-db';
import { PRODUCT_PLANS } from '@/lib/plans';
import OrderClient from './OrderClient';

export const dynamic = 'force-dynamic';

export default async function OrderPage() {
  let products = DEFAULT_PRODUCTS;
  try {
    const fromDb = await getProducts();
    if (fromDb.length > 0) products = fromDb;
  } catch {
    /* دیتابیس در دسترس نیست؛ کاتالوگ پیش‌فرض */
  }
  let plans = PRODUCT_PLANS;
  try {
    plans = await getPlansMap();
  } catch {
    /* پلن‌های پیش‌فرض */
  }
  return <OrderClient products={products} plansByProduct={plans} />;
}
