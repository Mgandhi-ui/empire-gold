import type { MetadataRoute } from 'next';
import { headers } from 'next/headers';
// Only the live site is open to search engines; the back office and staging are closed.
export default function robots(): MetadataRoute.Robots {
  const host = headers().get('host') ?? '';
  const closed = host.startsWith('back.') || process.env.VERCEL_ENV !== 'production';
  return closed ? { rules: { userAgent: '*', disallow: '/' } }
    : { rules: { userAgent: '*', allow: '/', disallow: ['/api/'] }, sitemap: 'https://empiregoldmazgaon.com/sitemap.xml', host: 'https://empiregoldmazgaon.com' };
}
