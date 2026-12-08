import Link from 'next/link';

const links = [
  { href: '/admin', label: 'خلاصه' },
  { href: '/admin/orders', label: 'سفارش‌ها' },
  { href: '/admin/plans', label: 'پلن و قیمت' },
  { href: '/admin/stock', label: 'موجودی' },
  { href: '/admin/tickets', label: 'تیکت‌ها' },
];

export function AdminNav({ active }: { active: string }) {
  return (
    <nav className="admin-nav">
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className={active === l.href ? 'admin-nav-item active' : 'admin-nav-item'}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
