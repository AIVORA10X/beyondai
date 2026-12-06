import Link from 'next/link';
import { AdminLogoutButton } from './AdminLogoutButton';

export function AdminHeader({ name }: { name: string }) {
  return (
    <header className="admin-topbar">
      <Link className="brand" href="/admin">
        <span className="brand-mark" aria-hidden>B</span>
        <span>BeyondAI · مدیریت</span>
      </Link>
      <div className="admin-topbar-user">
        <span>{name}</span>
        <AdminLogoutButton />
      </div>
    </header>
  );
}
