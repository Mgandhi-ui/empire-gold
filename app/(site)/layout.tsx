import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import './site.css';
import { P } from '@/lib/project';
import Track from './_c/Track';

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://empiregoldmazgaon.com';
const TITLE = '1 RK and 1 BHK Flats in Mazgaon, Mumbai | Empire Gold';
const DESC = 'Empire Gold, Dockyard Road, Mazgaon: 1 RK and 1 BHK flats handed over fully done up, with a full amenities floor and a namaz centre. Booking open on floors 9 to 15. MahaRERA P51900008690.';
const LIVE = process.env.VERCEL_ENV === 'production';
export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: TITLE, template: '%s | Empire Gold, Mazgaon' },
  description: DESC,
  keywords: ['flats in Mazgaon', '1 RK in Mazgaon', '1 BHK in Mazgaon', 'Dockyard Road flats', 'new flats South Mumbai', 'Empire Gold Mazgaon', 'flats near Dockyard Road station', 'Muslim housing Mazgaon', 'MahaRERA P51900008690'],
  alternates: { canonical: '/' },
  applicationName: 'Empire Gold',
  category: 'real estate',
  // staging must never be indexed; only the live site is
  robots: LIVE ? { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large' } } : { index: false, follow: false },
  openGraph: { type: 'website', url: '/', siteName: 'Empire Gold, Mazgaon', title: TITLE, description: DESC, locale: 'en_IN',
    images: [{ url: '/og-night.jpg', width: 1200, height: 630, alt: 'Empire Gold, a fifteen-storey building on Dockyard Road, Mazgaon' }] },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESC, images: ['/og-night.jpg'] },
  formatDetection: { telephone: false },
  // Search Console / Bing ownership tags, set in Vercel when the accounts are ready
  verification: { google: process.env.NEXT_PUBLIC_GSC_VERIFY || undefined, other: process.env.NEXT_PUBLIC_BING_VERIFY ? { 'msvalidate.01': process.env.NEXT_PUBLIC_BING_VERIFY } : undefined },
};
export const viewport: Viewport = { themeColor: '#FFFFFF', width: 'device-width', initialScale: 1 };

const PIXEL = process.env.NEXT_PUBLIC_META_PIXEL_ID;
const GA = process.env.NEXT_PUBLIC_GA_ID;

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const org = { '@type': 'Organization', '@id': `${SITE}/#developer`, name: P.developer.replace(/\.$/, ''), url: SITE };
  const place = { '@type': 'PostalAddress', streetAddress: '51C, Dockyard Road, Mazgaon', addressLocality: 'Mumbai', postalCode: '400010', addressRegion: 'Maharashtra', addressCountry: 'IN' };
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebSite', '@id': `${SITE}/#website`, url: SITE, name: 'Empire Gold, Mazgaon', inLanguage: 'en-IN', publisher: { '@id': `${SITE}/#developer` } },
    org,
    { '@type': 'ApartmentComplex', '@id': `${SITE}/#building`, name: 'Empire Gold', url: SITE, image: `${SITE}/og-night.jpg`,
      description: '15-storey residential building on Dockyard Road, Mazgaon, Mumbai. 1 RK and 1 BHK flats handed over fully done up, a full amenities floor and a namaz centre. MahaRERA P51900008690.',
      address: place, hasMap: P.mapsUrl, telephone: P.phones[0], numberOfAccommodationUnits: 35,
      containsPlace: [
        { '@type': 'Apartment', name: '1 RK, flats 01 and 02', numberOfRooms: 1, floorSize: { '@type': 'QuantitativeValue', value: 298, unitCode: 'FTK' } },
        { '@type': 'Apartment', name: '1 BHK large, flat 03', numberOfRooms: 2, floorSize: { '@type': 'QuantitativeValue', value: 488, unitCode: 'FTK' } },
        { '@type': 'Apartment', name: '1 BHK, flat 04', numberOfRooms: 2, floorSize: { '@type': 'QuantitativeValue', value: 442, unitCode: 'FTK' } },
        { '@type': 'Apartment', name: '1 RK, flat 05', numberOfRooms: 1, floorSize: { '@type': 'QuantitativeValue', value: 296, unitCode: 'FTK' } },
      ],
      amenityFeature: ['Namaz and learning centre', 'Fitness centre', 'Society office', 'Covered refuge area', 'Automated puzzle and/or stack car parking', 'Visitor parking', 'Manned security and CCTV', 'Gated private compound']
        .map((name) => ({ '@type': 'LocationFeatureSpecification', name, value: true })),
      containedInPlace: { '@type': 'Place', name: 'Mazgaon, Mumbai' }, developer: { '@id': `${SITE}/#developer` } },
  ] };
  return (
    <html lang="en-IN">
      <head>
        {/* fonts are served from the site itself, so nothing waits on another server */}
        <link rel="preload" href="/fonts/figtree-400.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/fonts/newsreader-400.woff2" as="font" type="font/woff2" crossOrigin="" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      </head>
      <body>
        {children}
        <Track />
        {PIXEL && /^\d{6,20}$/.test(PIXEL) && (
          <Script id="meta-pixel" strategy="afterInteractive">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${PIXEL}');fbq('track','PageView');`}</Script>
        )}
        {GA && /^G-[A-Z0-9]+$/.test(GA) && (<>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA}`} strategy="afterInteractive" />
          <Script id="ga" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA}');`}</Script>
        </>)}
      </body>
    </html>
  );
}
