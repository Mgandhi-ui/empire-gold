import type { Metadata } from 'next';
import KitClient from './KitClient';

// Private sharing kit for brokers and the sales team. Not linked from the site, not in the sitemap, not indexed.
export const metadata: Metadata = {
  title: 'Sharing kit',
  description: 'Messages, images and clips for sharing Empire Gold, Mazgaon on WhatsApp.',
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: { canonical: null },
};

export default function Kit() {
  return <KitClient />;
}
