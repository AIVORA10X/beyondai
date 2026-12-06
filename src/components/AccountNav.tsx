'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/account', label: 'نمای کلی' },
  { href: '/account/orders', label: 'سفارش‌ها' },
  { href: '/account/tickets', label: 'پشتیبانی' },
  { href: '/account/profile', label: 'پروفایل و رمز عبور' },
];

export function AccountNav() {
  const path = usePathname();
  return (
    <nav className="account-nav" aria-label="حساب کاربری">
      {LINKS.map((l) => (
        <Link key={l.href} href={l.href} aria-current={path === l.href ? 'page' : undefined}>
          {l.label}
        </Link>
      ))}
      <Link href="/order" className="account-new">
        سفارش جدید
      </Link>
    </nav>
  );
}
