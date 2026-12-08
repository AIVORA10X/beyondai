import { redirect } from 'next/navigation';

export default function AdminStockRedirect() {
  redirect('/admin/products');
}
