import Link from 'next/link';
import { q } from '@/lib/db';
import { fmtDate } from '@/lib/core';
import { P, FLATS } from '@/lib/project';
import { PHOTOS } from '@/lib/photos';
import { Header, Footer } from './_c/Chrome';
import Film from './_c/Film';
import Bismillah from './_c/Bismillah';
import Photo from './_c/Photo';
import EnquiryForm from './_c/EnquiryForm';

export const revalidate = 300; // refresh booked flats and updates every 5 minutes

async function load() {
  try {
    const flats = await q<{ no: string; floor: number; type: string; carpet_sqft: number; status: string }>('select no, floor, type, carpet_sqft, status from flats order by floor, no');
    const ups = await q<{ id: number; date: string; title: string; body: string; has_photo: boolean }>(
      'select id, date, title, body, photo is not null as has_photo from updates where public order by date desc, id desc limit 3');
    const booked = new Set(flats.filter((f) => f.status === 'booked').map((f) => f.no));
    return { flats: FLATS.map((f) => ({ ...f, booked: booked.has(f.no) })), ups };
  } catch {
    return { flats: FLATS.map((f) => ({ ...f, booked: false })), ups: [] };
  }
}

const wa = (text: string) => `https://wa.me/${P.whatsapp}?text=${encodeURIComponent(text)}`;

// Room sizes are read off the architect's drawings in metres and shown in feet and sq.ft.
const ftin = (m: number) => { const t = Math.round(m * 39.3701); return `${Math.floor(t / 12)}'${t % 12}"`; };
const roomFt = (v: string) => { const [a, b] = v.replace(' m', '').split(' × ').map(Number); return { dims: `${ftin(a)} × ${ftin(b)}`, area: `${Math.round(a * b * 10.7639)} sq.ft` }; };
type Home = { key: string; name: string; size: string; usable: string; plan: string; alt: string; line: string; rooms: [string, string][]; where: string };
const HOMES: Home[] = [
  { key: '1rk-01', name: '1 RK', size: '298 sq.ft RERA carpet', usable: '271 sq.ft', plan: '/img/plan2d-01-b.jpg', alt: 'Plan of flat 01, a 1 RK',
    line: 'A wide main room, a separate kitchen, and the bath and WC kept apart.',
    rooms: [['Room', '4.40 × 3.05 m'], ['Kitchen', '2.10 × 2.90 m'], ['Bath', '1.50 × 1.20 m'], ['WC', '0.90 × 1.20 m']],
    where: 'Flats 01 and 02 on floors 9 to 15.' },
  { key: '1bhk-large', name: '1 BHK large', size: '488 sq.ft RERA carpet', usable: '444 sq.ft', plan: '/img/plan2d-03-b.jpg', alt: 'Plan of flat 03, the larger 1 BHK',
    line: 'The roomiest layout on the typical floors: a deep living room, a bedroom over 14 feet long and two toilets.',
    rooms: [['Living', '2.74 × 5.70 m'], ['Bedroom', '2.75 × 4.33 m'], ['Kitchen', '2.52 × 1.93 m'], ['Toilet', '2.68 × 1.22 m'], ['Toilet', '2.53 × 1.20 m']],
    where: 'Flat 03 on floors 9 to 15.' },
  { key: '1bhk', name: '1 BHK', size: '442 sq.ft RERA carpet', usable: '401 sq.ft', plan: '/img/plan2d-04-b.jpg', alt: 'Plan of flat 04, a 1 BHK',
    line: 'A living room long enough for a sofa and a dining table, a bedroom of its own, and the bath and WC kept separate.',
    rooms: [['Living', '5.40 × 3.05 m'], ['Bedroom', '2.75 × 2.90 m'], ['Kitchen', '2.10 × 3.05 m'], ['Bath', '1.50 × 1.50 m'], ['WC', '0.90 × 1.50 m']],
    where: 'Flat 04 on floors 9 to 15.' },
  { key: '1rk-05', name: '1 RK', size: '296 sq.ft RERA carpet', usable: '269 sq.ft', plan: '/img/plan2d-05-b.jpg', alt: 'Plan of flat 05, a 1 RK',
    line: 'One good-sized room with a kitchen big enough to eat in, and the bath and WC kept separate.',
    rooms: [['Room', '2.90 × 4.07 m'], ['Kitchen', '2.75 × 2.90 m'], ['Bath', '1.20 × 1.50 m'], ['WC', '0.90 × 1.50 m']],
    where: 'Flat 05 on floors 9 to 15.' },
];


// "What it is built with": short highlights instead of sentences
const BUILT: [string, string, string[]][] = [
  ['kitchen', 'Kitchen', ['Modular kitchen', 'Granite top', 'Stainless-steel sink', 'Tiled dado']],
  ['floor', 'Floors and walls', ['Vitrified tiles in every room', 'POP-finished walls']],
  ['bath', 'Bathrooms', ['Branded sanitaryware', 'Door-height tiles', 'Separate dry and wet areas']],
  ['door', 'Doors and windows', ['Teak-framed doors', 'Aluminium sliding windows']],
  ['bolt', 'Electrical and plumbing', ['Concealed ISI wiring', 'Circuit protection', 'Concealed plumbing']],
  ['shield', 'Security and parking', ['Manned round the clock', 'CCTV', 'Automated puzzle and/or stack car parking', 'Visitor parking']],
];
// "Dockyard Road, Mazgaon": what is around the building, with the time to each
const NEAR: [string, string, string, string][] = [
  ['train', 'Dockyard Road station', '2 min', 'walk'],
  ['bus', 'Bus depot', '5 min', 'walk'],
  ['pin', 'Maharana Pratap Chowk', '5 min', ''],
  ['road', 'Eastern Freeway', '7 min', ''],
  ['leaf', 'Joseph Baptista Garden', 'Next door', ''],
  ['school', "St Mary's, St Peter's and Fazlani schools", 'Nearby', ''],
];
const ICONS: Record<string, JSX.Element> = {
  kitchen: <><rect x="3" y="9" width="18" height="11" rx="1" /><path d="M3 13h18M8 6.5h8M10 4v2.5M14 4v2.5M7 16.5h2" /></>,
  floor: <><rect x="3.5" y="3.5" width="17" height="17" /><path d="M12 3.5v17M3.5 12h17" /></>,
  bath: <><path d="M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-3zM6 12V6a2 2 0 0 1 4 0M7 19l-1 2M17 19l1 2" /></>,
  door: <><path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M4 21h16" /><circle cx="15" cy="12" r=".9" /></>,
  bolt: <path d="M13 2 5 13.5h6L10 22l9-12h-6l1-8z" />,
  shield: <><path d="M12 3 5 6v5c0 4.5 3 8.2 7 10 4-1.8 7-5.5 7-10V6l-7-3z" /><path d="m9 12 2 2 4-4" /></>,
  gate: <><path d="M4 21V9a8 8 0 0 1 16 0v12M4 21h16M12 5v16M8 11v10M16 11v10" /></>,
  car: <><path d="M5 16V12l2-4.5h10L19 12v4M4 16h16v2.5H4z" /><circle cx="8" cy="16" r="1.4" /><circle cx="16" cy="16" r="1.4" /><path d="M4 21h16" /></>,
  park: <><rect x="4" y="3.5" width="16" height="17" rx="2" /><path d="M10 16.5V7.5h3a2.5 2.5 0 0 1 0 5h-3" /></>,
  leaf: <><path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z" /><path d="M5 19 13 11" /></>,
  train: <><rect x="6" y="3" width="12" height="14" rx="3" /><path d="M6 11h12M9 21l1.5-4M15 21l-1.5-4" /><circle cx="9.5" cy="14" r=".8" /><circle cx="14.5" cy="14" r=".8" /></>,
  bus: <><rect x="4.5" y="3.5" width="15" height="14" rx="2" /><path d="M4.5 10.5h15M7.5 20.5v-3M16.5 20.5v-3" /><circle cx="8" cy="14.5" r=".8" /><circle cx="16" cy="14.5" r=".8" /></>,
  pin: <><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></>,
  road: <path d="M8 21 10.5 3M16 21 13.5 3M12 7v2M12 12v2M12 17v2" />,
  school: <><path d="M3 9.5 12 5l9 4.5-9 4.5-9-4.5z" /><path d="M7 11.5V16c3 2 7 2 10 0v-4.5M21 9.5V15" /></>,
  star: <path d="M12 3l2.2 4.6 5 .7-3.6 3.5.9 5L12 14.4 7.5 16.8l.9-5L4.8 8.3l5-.7L12 3z" />,
};

export default async function Home() {
  const { flats, ups } = await load();
  const heroPhoto = PHOTOS.front.file;
  return (
    <>
      <Header />
      <main>
        {/* 0. Bismillah over the building */}
        <Bismillah mobile="/img/tower-1100.jpg" desktop={heroPhoto ? `/img/photos/${heroPhoto}` : '/img/tower-2000.jpg'} />

        {/* 1. The building */}
        <section className="hero2 after-intro">
          <div className="wrap h2wrap">
            <div className="h2copy">
              <h1>Small housing, done right</h1>
              <ul className="h2marks">
                <li>Budget-friendly homes in Mazgaon</li>
                <li>Handed over fully done up, ready to move in</li>
              </ul>
              <p className="h2types">1 RK and 1 BHK homes</p>
              <p className="h2book">Booking now open from the 9th floor up. Limited flats.</p>
              <div className="acts">
                <a className="btn btn-gold" href={wa('Hi, I would like to know more about Empire Gold, Mazgaon.')} target="_blank" rel="noopener">WhatsApp us</a>
                <a className="btn btn-line" href="#visit">Book a site visit</a>
              </div>
              <dl className="h2facts h2facts-big">
                <div><dt>15</dt><dd>storey building</dd></div>
                <div><dt>Limited</dt><dd>stock on sale</dd></div>
                <div className="hf-reg"><dt>{P.rera}</dt><dd>MahaRERA registration</dd></div>
              </dl>
            </div>
          </div>
        </section>

        {/* 1b. Faith */}
        <section className="band faith" id="faith">
          <div className="wrap">
            <h2>A home built around your deen</h2>
            <figure className="faith-ph"><Photo k="prayer" ratio="16/9" alt="The namaz and learning centre on the amenities floor" /><figcaption>The namaz and learning centre, amenities floor. Artistic impression.</figcaption></figure>
            <ul className="faith-pts">
              <li><svg viewBox="-10 -10 20 20" aria-hidden="true"><rect x="-6" y="-6" width="12" height="12" /><rect x="-6" y="-6" width="12" height="12" transform="rotate(45)" /></svg><div><b>Five namaz, a lift ride away</b></div></li>
              <li><svg viewBox="-10 -10 20 20" aria-hidden="true"><rect x="-6" y="-6" width="12" height="12" /><rect x="-6" y="-6" width="12" height="12" transform="rotate(45)" /></svg><div><b>Quran and deeni learning at home</b></div></li>
              <li><svg viewBox="-10 -10 20 20" aria-hidden="true"><rect x="-6" y="-6" width="12" height="12" /><rect x="-6" y="-6" width="12" height="12" transform="rotate(45)" /></svg><div><b>Ramadan and Eid together</b></div></li>
              <li><svg viewBox="-10 -10 20 20" aria-hidden="true"><rect x="-6" y="-6" width="12" height="12" /><rect x="-6" y="-6" width="12" height="12" transform="rotate(45)" /></svg><div><b>Neighbours who share your values</b></div></li>
              <li><svg viewBox="-10 -10 20 20" aria-hidden="true"><rect x="-6" y="-6" width="12" height="12" /><rect x="-6" y="-6" width="12" height="12" transform="rotate(45)" /></svg><div><b>Built by a developer from the community</b></div></li>
            </ul>
          </div>
        </section>

        {/* 6. Floor by floor */}
        <section className="band ink" id="floors">
          <div className="wrap elev-wrap">
            <div className="elev-intro">
              <h2>Seven floors lived in. Seven more rising.</h2>
              <p className="lead">Empire Gold is not a drawing. The first seven floors are finished and families already live in them. Your home is in the seven floors above the amenities floor.</p>
              <a className="btn btn-gold" href="#homes">See the homes on floors 9 to 15</a>
            </div>
            <div className="elev" role="img" aria-label="Building elevation: floors 9 to 15 under construction with booking open, amenities floor, floors 1 to 7 built and lived in, ground floor lobby and parking">
              <div className="ev-roof" style={{ gridRow: 1 }} />
              {[15, 14, 13, 12, 11, 10, 9].map((f, i) => (
                <a key={f} href="#homes" className="ev-fl new" style={{ gridRow: i + 2 }}>
                  <b>{f}</b>
                  <span className="ev-w">{['01', '02', '03', '04', '05'].map((n) => <i key={n}>{n}</i>)}</span>
                </a>
              ))}
              <a href="#amenities" className="ev-fl am" style={{ gridRow: 9 }}><b>8</b><span className="ev-am">Gym, namaz hall, office, kids&apos; deck</span></a>
              {[7, 6, 5, 4, 3, 2, 1].map((f, i) => (
                <div key={f} className="ev-fl old" style={{ gridRow: i + 10 }}>
                  <b>{f}</b>
                  <span className="ev-w">{[1, 2, 3, 4, 5].map((n) => <i key={n} />)}</span>
                </div>
              ))}
              <div className="ev-fl gf" style={{ gridRow: 17 }}><b>G</b><span className="ev-gate" /></div>
              <div className="ev-br br-new" style={{ gridRow: '2 / 9' }}><strong>Floors 9 to 15</strong><span>Under construction. Booking open.</span></div>
              <div className="ev-br br-am" style={{ gridRow: 9 }}><strong>Amenities floor</strong><span>For every resident</span></div>
              <div className="ev-br br-old" style={{ gridRow: '10 / 17' }}><strong>Floors 1 to 7</strong><span>Built, sold and lived in</span></div>
              <div className="ev-br br-gf" style={{ gridRow: 17 }}><strong>Ground</strong><span>Lobby and parking</span></div>
            </div>
          </div>
        </section>

        {/* 2. Walk in */}
        <section className="band" id="building">
          <div className="wrap">
            <div className="intro2">
              <h2>Walk in before you decide</h2>
              <p className="lead">Come and stand in the lobby, take the lift and see how the building is kept, before you pay anything.</p>
            </div>
            <p className="claim"><strong>A private, gated compound.</strong> Your own drive, parking and greenery behind the gate, a quiet space set back from the street.</p>
            <div className="g3 g6">
              <figure><Photo k="drive" ratio="3/4" alt="The private paved compound inside the Empire Gold gate" /><figcaption>The private compound</figcaption></figure>
              <figure><Photo k="gate" ratio="3/4" alt="Palms and plants along the wall of the paved compound" /><figcaption>Parking and greenery, inside the gate</figcaption></figure>
              <figure><Photo k="lobby2" ratio="3/4" alt="Seating in the lobby" /><figcaption>Lobby seating</figcaption></figure>
              <figure><Photo k="lift" ratio="3/4" alt="Lift lobby with two lifts" /><figcaption>The lift lobby</figcaption></figure>
            </div>
          </div>
        </section>

        {/* 3. The amenity floor */}
        <section className="floor8" id="amenities">
          <div className="wrap">
            <div className="f8head">
              <div>
                <h2>A whole amenities floor, for everyone</h2>
                <p className="lead">Between the lived-in floors and the new homes, one full floor is given to the residents of the building: a namaz and learning centre, a fitness centre, the society office and a covered refuge area.</p>
                <p className="f8rare">An entire floor of amenities is almost unheard of in a building this size in Mazgaon.</p>
              </div>
            </div>
            <dl className="f8stats">
              <div><dt>1,100+ sq.ft</dt><dd>Recreation space</dd></div>
              <div><dt>580+ sq.ft</dt><dd>Covered refuge area</dd></div>
              <div><dt>200+ sq.ft</dt><dd>Society office</dd></div>
            </dl>
            <div className="f8tiles">
              {([
                ['prayer', 'Namaz and learning centre', '600 sq.ft approx.', 'Pray together inside the building, and a quiet place for learning.'],
                ['gym', 'Fitness centre', '500 sq.ft approx.', 'Cardio machines, weights and a multi-gym.'],
                ['office', 'Society office', '200+ sq.ft', 'For the committee and the running of the building.'],
                ['refuge', 'Refuge area', '580+ sq.ft, covered', 'A fire-safety standard for every resident.'],
              ] as const).map(([k, t, a, d]) => (
                <figure className="f8tile" key={k}>
                  <Photo k={k} ratio="4/3" />
                  <figcaption><b>{t}</b><span className="sz">{a}</span><span>{d}</span></figcaption>
                </figure>
              ))}
            </div>
            <p className="note">Common amenities for all residents of the building. Images are artistic impressions; areas are approximate.</p>
          </div>
        </section>

        {/* 4. The homes */}
        <section className="band stone" id="homes">
          <div className="wrap">
            <div className="homes-intro">
              <h2>5 homes on every floor, in 4 layouts</h2>
              <p className="lead" style={{ marginTop: 0 }}>Floors 9 to 15 all follow the same plan. Flats 01 and 02 share one layout; flats 03, 04 and 05 each have their own. Tap a flat below to see its layout.</p>
            </div>
            <figure className="keyplan">
              <a href="/img/typical-floor-c.jpg" target="_blank" rel="noopener"><img src="/img/typical-floor-c.jpg" alt="Typical floor plan, 9th to 15th floor, with the five flats numbered and coloured by layout" loading="lazy" /></a>
              <figcaption>Typical floor plan, 9th to 15th floor. Each colour is one layout. Tap the plan to open it full size.</figcaption>
            </figure>
            <div className="flatkey" role="list" aria-label="The five flats on a typical floor">
              {[
                ['01', 0], ['02', 0], ['03', 1], ['04', 2], ['05', 3],
              ].map(([no, li]) => {
                const h = HOMES[li as number];
                return (
                  <a key={no as string} href={`#layout-${(li as number) + 1}`} className={`fk ly${(li as number) + 1}`} role="listitem">
                    <span className="fk-no">{no}</span>
                    <span className="fk-type">{h.name}</span>
                    <span className="fk-sz">{h.size}</span>
                    <span className="fk-lay">Layout {(li as number) + 1}</span>
                  </a>
                );
              })}
            </div>
            {HOMES.map((h, i) => (
              <article className={`home hcard ly${i + 1}`} key={h.key} id={`layout-${i + 1}`}>
                <div className="plan">
                  <input type="radio" className="r3" id={`v3-${h.key}`} name={`v-${h.key}`} defaultChecked />
                  <input type="radio" className="r2" id={`v2-${h.key}`} name={`v-${h.key}`} />
                  <div className="views">
                    <img className="v3" src={h.plan.replace(/plan2d-(\d+)-b/, 'plan3d-$1')} alt={`3D view of the ${h.name} layout, furnished`} loading="lazy" />
                    <img className="v2" src={h.plan} alt={h.alt} loading="lazy" />
                  </div>
                  <div className="vt" role="group" aria-label="Plan view">
                    <label htmlFor={`v3-${h.key}`} className="l3">3D view</label>
                    <label htmlFor={`v2-${h.key}`} className="l2">2D plan</label>
                  </div>
                </div>
                <div className="info">
                  <p className="hc-lay"><span className="hc-n">{i + 1}</span>Layout {i + 1} of 4<span className="hc-where">{h.where.replace(' on floors', ', floors').replace(/\.$/, '')}</span></p>
                  <h3>{h.name}</h3>
                  <dl className="hc-stats">
                    <div><dt>{h.size.replace(' RERA carpet', '')}</dt><dd>RERA carpet</dd></div>
                    <div><dt>{h.usable}</dt><dd>Usable space</dd></div>
                  </dl>
                  <p className="hc-d">{h.line}</p>
                  <ul className="hc-rooms">{h.rooms.map(([a, b], k) => { const r = roomFt(b); return <li key={k}><span>{a}</span>{r.dims}<small>{r.area}</small></li>; })}</ul>
                </div>
              </article>
            ))}
            <p className="note">Usable space is derived from the BMC sanctioned plans. 3D views are artistic impressions; furniture is shown for scale.</p>
          </div>
        </section>

        {/* 7. Built with */}
        <section className="band ink bw-band" id="built">
          <div className="wrap">
            <div className="intro2">
              <h2>Handed over fully done up</h2>
              <p className="lead">Every flat comes finished, from the kitchen to the wiring. You only bring your furniture.</p>
            </div>
            <div className="bw">
              {BUILT.map(([icon, t, items]) => (
                <div className="bw-card" key={t as string}>
                  <span className="bw-ic" aria-hidden="true"><svg viewBox="0 0 24 24">{ICONS[icon as string]}</svg></span>
                  <h3>{t}</h3>
                  <ul>{(items as string[]).map((x) => <li key={x}>{x}</li>)}</ul>
                </div>
              ))}
            </div>
            <p className="note">Car parking is allotted separately.</p>
          </div>
        </section>

        {/* 5. The view */}
        <section className="band stone" id="view">
          <div className="wrap">
            <div className="intro2">
              <h2>The view from Empire Gold</h2>
            </div>
            <div className="sides">
              {[
                ['harbour', 'Harbour side', 'The harbour and the cranes on the water'],
                ['hill', 'Hill side', 'The green hill right next door'],
                ['city', 'City side', 'Mazgaon and the towers beyond'],
              ].map(([k, t, d]) => (
                <div className="side" key={k}>
                  <Film src={`/img/side-${k}.mp4`} poster={`/img/side-${k}.jpg`} label={`Drone footage: ${t.toLowerCase()} of Empire Gold`} />
                  <h3>{t}</h3>
                  <p>{d}</p>
                </div>
              ))}
            </div>
            <p className="note">Actual drone footage of the site. The blue sheeting on the roof marked Empire Gold is a temporary cover. The view from each flat depends on its floor and side.</p>
          </div>
        </section>

        {/* 8. The neighbourhood */}
        <section className="band" id="location">
          <div className="wrap">
            <div className="intro2">
              <h2>Everything you need, minutes away</h2>
              <p className="lead">Dockyard Road, Mazgaon, on the Harbour line. The station, schools and the garden are all a short walk from the gate.</p>
            </div>
            <div className="g3">
              <figure><Photo k="station" ratio="4/3" /><figcaption>Dockyard Road station</figcaption></figure>
              <figure><Photo k="street" ratio="4/3" /><figcaption>Outside the gate</figcaption></figure>
              <figure><Photo k="garden" ratio="4/3" /><figcaption>Joseph Baptista Garden</figcaption></figure>
            </div>
            <a className="loc-map" href={P.mapsUrl} target="_blank" rel="noopener" aria-label="Open Empire Gold in Google Maps">
              <img src="/img/map-v2.jpg" alt="Map showing Empire Gold near Dockyard Road station and Joseph Baptista Garden" loading="lazy" />
              <span className="loc-pin">Open in Google Maps</span>
            </a>
            <ul className="loc-near">
              {NEAR.map(([icon, place, big, small]) => (
                <li key={place}>
                  <span className="bw-ic" aria-hidden="true"><svg viewBox="0 0 24 24">{ICONS[icon]}</svg></span>
                  <b>{big}{small && <small> {small}</small>}</b>
                  <span>{place}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {ups.length > 0 && (
          <section className="band">
            <div className="wrap">
              <h2>On site lately</h2>
              <div className="ups">
                {ups.map((u) => (
                  <article className="up" key={u.id}>
                    {u.has_photo && <img src={`/api/update-photo/${u.id}`} alt={u.title} loading="lazy" />}
                    <time>{fmtDate(u.date)}</time><h3>{u.title}</h3><p>{u.body}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 9. Visit */}
        <section className="band visit" id="visit">
          <span id="enquire" />
          <div className="wrap formgrid">
            <div className="contactlist">
              <h2>Come and see it</h2>
              <p className="lead">Fill in the form and the site office will call you to fix a time, or message us on WhatsApp. Buyers and brokers are both welcome.</p>
              <a className="btn btn-wa" style={{ marginTop: 24 }} href={`https://wa.me/919930112352?text=${encodeURIComponent('Hi, I would like to book a site visit at Empire Gold, Mazgaon.')}`} target="_blank" rel="noopener">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .2-1.2c-.1-.1-.3-.2-.5-.3z" /></svg>
                WhatsApp us
              </a>
            </div>
            <EnquiryForm />
          </div>
        </section>

        <section className="band" style={{ paddingBlock: 64 }}>
          <div className="wrap pband">
            <h2>Brokers: register your clients with us</h2>
            <a className="btn btn-line" href="#visit">Use the form above</a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
