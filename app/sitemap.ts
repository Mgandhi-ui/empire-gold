import type { MetadataRoute } from 'next';
export default function sitemap(): MetadataRoute.Sitemap {
  const s = 'https://empiregoldmazgaon.com';
  const now = new Date();
  return [
    { url: `${s}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${s}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.2 },
  ];
}
