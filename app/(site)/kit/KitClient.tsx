'use client';

import { useEffect, useMemo, useState } from 'react';

const SITE = 'https://empiregoldmazgaon.com';
const RERA = 'MahaRERA P51900008690';
const OFFICE = 'WhatsApp +91 99301 12352';

type Msg = { id: string; label: string; use: string; text: (link: string, sig: string) => string };

const MSGS: Msg[] = [
  {
    id: 'short', label: 'Short', use: 'Status, groups and broadcast lists',
    text: (l, s) => `*Empire Gold, Mazgaon*
1 RK and 1 BHK flats on Dockyard Road, handed over fully done up.
Booking open from the 9th floor up.

See the building: ${l}
${s}
${RERA}`,
  },
  {
    id: 'client', label: 'For a client', use: 'One-to-one, to a buyer you know',
    text: (l, s) => `Hello,

Sharing a project you may like: *Empire Gold* on Dockyard Road, Mazgaon.

• 1 RK and 1 BHK flats, handed over fully done up
• A whole amenities floor: gym, namaz and learning centre, society office
• Private gated compound, seven floors already built and lived in
• 2 min walk to Dockyard Road station

Booking is open from the 9th floor up. Photos and floor plans: ${l}

I can fix a site visit whenever it suits you.
${s}
${RERA}`,
  },
  {
    id: 'deen', label: 'Community', use: 'For families looking for a home built around their deen',
    text: (l, s) => `Assalamu alaikum,

*Empire Gold* on Dockyard Road, Mazgaon is a home built around your deen: a namaz and learning centre on the amenities floor, a developer from the community, and neighbours who share your values.

1 RK and 1 BHK flats, handed over fully done up. Booking open from the 9th floor up.

Take a look: ${l}
${s}
${RERA}`,
  },
  {
    id: 'hinglish', label: 'Hinglish', use: 'For clients who prefer Hindi or Urdu',
    text: (l, s) => `Assalamu alaikum,

Mazgaon, Dockyard Road par *Empire Gold* mein 1 RK aur 1 BHK flats ki booking 9th floor se shuru hai.

Flat poora taiyaar milega: kitchen, bathroom, flooring aur wiring sab done. Aapko sirf furniture laana hai.
Building mein gym aur namaz-learning centre ke saath poora amenities floor hai. Station sirf 2 minute walk par.

Photos aur plans: ${l}
Site visit ke liye message karein.
${s}
${RERA}`,
  },
];

const POSTS = [
  { f: 'building-post', t: 'The building' },
  { f: 'amenities-post', t: 'Amenities floor' },
  { f: 'done-up-post', t: 'Fully done up' },
  { f: 'lobby-post', t: 'Gated compound' },
  { f: 'location-post', t: 'Location' },
];
const STATUS = [
  { f: 'building-status', t: 'The building' },
  { f: 'amenities-status', t: 'Amenities floor' },
];
const CLIPS = [
  { f: 'side-harbour', t: 'Harbour side' },
  { f: 'side-hill', t: 'Hill side' },
  { f: 'side-city', t: 'City side' },
];
const RULES = [
  'Never put a price in a post, status or group. Share rates one-to-one only.',
  'Don’t promise a possession date or a particular flat.',
  'Keep the MahaRERA number in everything you post.',
  'Call it the amenities floor.',
  'Don’t compare Empire Gold with any other building.',
  'Send clients your own link, so their enquiry is recorded in your name.',
];

const slug = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 26);

async function shareFile(url: string, name: string, text: string) {
  try {
    const blob = await (await fetch(url)).blob();
    const file = new File([blob], name, { type: blob.type });
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    if (nav.share && nav.canShare?.({ files: [file] })) { await nav.share({ files: [file], text }); return; }
  } catch (e) { if ((e as Error)?.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
}

export default function KitClient() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [copied, setCopied] = useState('');

  useEffect(() => {
    try { setName(localStorage.getItem('kit_name') || ''); setPhone(localStorage.getItem('kit_phone') || ''); } catch {}
  }, []);
  useEffect(() => {
    try { localStorage.setItem('kit_name', name); localStorage.setItem('kit_phone', phone); } catch {}
  }, [name, phone]);

  const ref = slug(name);
  const link = ref ? `${SITE}/?ref=b-${ref}` : SITE;
  const sig = name.trim() ? `${name.trim()}${phone.trim() ? `, ${phone.trim()}` : ''}` : OFFICE;
  const texts = useMemo(() => Object.fromEntries(MSGS.map((m) => [m.id, m.text(link, sig)])), [link, sig]);

  const copy = async (id: string, t: string) => {
    try { await navigator.clipboard.writeText(t); } catch {
      const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
    }
    setCopied(id); setTimeout(() => setCopied((c) => (c === id ? '' : c)), 1800);
  };
  const wa = (t: string) => `https://wa.me/?text=${encodeURIComponent(t)}`;
  const caption = `Empire Gold, Mazgaon. 1 RK and 1 BHK flats on Dockyard Road. ${link}\n${RERA}`;

  return (
    <main className="kit">
      <header className="kit-top">
        <div className="kit-wrap">
          <p className="kit-brand">Empire Gold, Mazgaon</p>
          <h1>Sharing kit</h1>
          <p className="kit-lead">Ready-made WhatsApp messages, pictures and clips. Add your name once and every message carries your own link, so enquiries from your clients come to us marked as yours.</p>
        </div>
      </header>

      <section className="kit-sec kit-you">
        <div className="kit-wrap">
          <h2>Your details</h2>
          <div className="kit-fields">
            <label>Your name or firm<input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ahmed Patel" autoComplete="name" /></label>
            <label>Your phone, if clients should call you<input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" placeholder="Optional" autoComplete="tel" /></label>
          </div>
          <div className="kit-link">
            <span>Your link</span>
            <code>{link}</code>
            <button type="button" onClick={() => copy('link', link)}>{copied === 'link' ? 'Copied' : 'Copy link'}</button>
          </div>
          {!ref && <p className="kit-note">Leave the name empty if you are from the Empire Gold team. Messages will then point to the site office.</p>}
        </div>
      </section>

      <section className="kit-sec">
        <div className="kit-wrap">
          <h2>Messages</h2>
          <div className="kit-msgs">
            {MSGS.map((m) => (
              <article key={m.id} className="kit-msg">
                <div className="kit-msg-h"><h3>{m.label}</h3><p>{m.use}</p></div>
                <pre>{texts[m.id]}</pre>
                <div className="kit-acts">
                  <a className="kit-wa" href={wa(texts[m.id])} target="_blank" rel="noopener noreferrer">Send on WhatsApp</a>
                  <button type="button" onClick={() => copy(m.id, texts[m.id])}>{copied === m.id ? 'Copied' : 'Copy'}</button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="kit-sec">
        <div className="kit-wrap">
          <h2>Pictures for posts</h2>
          <p className="kit-sub">Tap a picture to share it straight to WhatsApp with your link, or save it.</p>
          <div className="kit-grid">
            {POSTS.map((p) => (
              <button type="button" key={p.f} className="kit-img" onClick={() => shareFile(`/kit/${p.f}.jpg`, `empire-gold-${p.f}.jpg`, caption)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/kit/${p.f}.jpg`} alt={p.t} loading="lazy" width={1080} height={1350} />
                <span>{p.t}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="kit-sec">
        <div className="kit-wrap">
          <h2>For your status</h2>
          <div className="kit-grid kit-grid-tall">
            {STATUS.map((p) => (
              <button type="button" key={p.f} className="kit-img" onClick={() => shareFile(`/kit/${p.f}.jpg`, `empire-gold-${p.f}.jpg`, caption)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/kit/${p.f}.jpg`} alt={p.t} loading="lazy" width={1080} height={1920} />
                <span>{p.t}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="kit-sec">
        <div className="kit-wrap">
          <h2>Drone clips</h2>
          <p className="kit-sub">Eight-second clips of the view from each side. Good for status and reels.</p>
          <div className="kit-grid kit-grid-wide">
            {CLIPS.map((c) => (
              <button type="button" key={c.f} className="kit-img" onClick={() => shareFile(`/img/${c.f}.mp4`, `empire-gold-${c.f}.mp4`, caption)}>
                <video src={`/img/${c.f}.mp4`} poster={`/img/${c.f}.jpg`} muted playsInline preload="none" />
                <span>{c.t}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="kit-sec kit-rules">
        <div className="kit-wrap">
          <h2>Before you post</h2>
          <ul>{RULES.map((r) => <li key={r}>{r}</li>)}</ul>
          <p className="kit-note">Questions, rates or a site visit: {OFFICE}</p>
        </div>
      </section>
    </main>
  );
}
