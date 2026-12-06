import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return ['', '/register', '/login', '/contact', '/terms', '/privacy'].map((p) => ({ url: `${base}${p}` }));
}
