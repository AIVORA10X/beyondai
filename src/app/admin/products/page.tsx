import { redirect } from 'next/navigation';

/** صفحه محصولات از پنل ادمین حذف شد؛ مدیریت از پلن و موجودی */
export default function AdminProductsRemoved() {
  redirect('/admin/plans');
}
