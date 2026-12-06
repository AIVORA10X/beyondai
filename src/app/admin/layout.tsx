export const metadata = { title: 'پنل مدیریت', robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="admin-site">{children}</div>;
}
