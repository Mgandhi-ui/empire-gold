'use client';
// Phone menu: closes itself when a link is tapped.
import Link from 'next/link';
import { useRef } from 'react';

const LINKS: [string, string][] = [
  ['/#building', 'The building'], ['/#amenities', 'Amenities floor'], ['/#homes', 'Homes'], ['/#floors', 'Floors'],
  ['/#location', 'Location'], ['/#visit', 'Book a site visit'], ['/partners', 'Brokers'],
];

export default function MobileNav() {
  const d = useRef<HTMLDetailsElement>(null);
  const close = () => { if (d.current) d.current.open = false; };
  return (
    <details className="mnav" ref={d}>
      <summary aria-label="Menu"><span /><span /><span /></summary>
      <nav aria-label="Sections">{LINKS.map(([h, t]) => <Link key={h} href={h} onClick={close}>{t}</Link>)}</nav>
    </details>
  );
}
