import type { Metadata, Viewport } from 'next';
import { siteUrl } from '@/lib/site';
import './globals.css';
import './admin-styles.css';
import './layout-extras.css';
import './mobile.css';
import './legal.css';
import './home.css';
import '../components/SideDecor.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  openGraph: { siteName: 'BeyondAI', locale: 'fa_IR', type: 'website' },
  title: {
    default: 'BeyondAI | ابزارهای هوش مصنوعی',
    template: '%s | BeyondAI',
  },
  description:
    'پلتفرم فارسی تهیه امن و شفاف ابزارهای هوش مصنوعی — سفارش، پیگیری، پشتیبانی',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
