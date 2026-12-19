import Link from 'next/link';
import { q } from '@/lib/db';
import { fmtDate } from '@/lib/core';
import { P, DISTANCES, SPECS, AMENITIES, FLATS } from '@/lib/project';
import { PHOTOS } from '@/lib/photos';
import { Header, Footer } from './_c/Chrome';
import Floors from './_c/Floors';
import Photo from './_c/Photo';
import Floor8 from './_c/Floor8';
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

// Room sizes are read off the architect's drawings, in metres.
type Home = { key: string; name: string; size: string; plan: string; alt: string; line: string; rooms: [string, string][]; where: string; dock?: boolean };
const HOMES: Home[] = [
  { key: '1bhk', name: '1 BHK', size: '442 sq.ft carpet', plan: '/img/flat-04.jpg', alt: 'Plan of flat 04, a 1 BHK',
    line: 'A living room long enough for a sofa and a dining table, a bedroom of its own, and the bath and WC kept separate.',
    rooms: [['Living', '5.40 × 3.05 m'], ['Bedroom', '2.75 × 2.90 m'], ['Kitchen', '2.10 × 3.05 m'], ['Bath', '1.50 × 1.50 m'], ['WC', '0.90 × 1.50 m']],
    where: 'Flat 04 on floors 9 to 15, on the Mazagon Dock side.', dock: true },
  { key: '1bhk-large', name: '1 BHK large', size: '488 sq.ft carpet', plan: '/img/flat-03.jpg', alt: 'Plan of flat 03, the larger 1 BHK',
    line: 'The roomiest layout on the typical floors: a deep living room, a bedroom over four metres long and two toilets.',
    rooms: [['Living', '2.74 × 5.70 m'], ['Bedroom', '2.75 × 4.33 m'], ['Kitchen', '2.52 × 1.93 m'], ['Toilet', '2.68 × 1.22 m'], ['Toilet', '2.53 × 1.20 m']],
    where: 'Flat 03 on floors 9 to 15.' },
  { key: '1rk-05', name: '1 RK', size: '296 sq.ft carpet', plan: '/img/flat-05.jpg', alt: 'Plan of flat 05, a 1 RK',
    line: 'One good-sized room with a kitchen big enough to eat in, and the bath and WC kept separate.',
    rooms: [['Room', '2.90 × 4.07 m'], ['Kitchen', '2.75 × 2.90 m'], ['Bath', '1.20 × 1.50 m'], ['WC', '0.90 × 1.50 m']],
    where: 'Flat 05 on floors 9 to 15, on the Mazagon Dock side.', dock: true },
  { key: '1rk-01', name: '1 RK', size: '298 sq.ft carpet', plan: '/img/flat-01.jpg', alt: 'Plan of flat 01, a 1 RK',
    line: 'A wide main room, a separate kitchen, and the bath and WC kept apart.',
    rooms: [['Room', '4.40 × 3.05 m'], ['Kitchen', '2.10 × 2.90 m'], ['Bath', '1.50 × 1.20 m'], ['WC', '0.90 × 1.20 m']],
    where: 'Flats 01 and 02 on floors 9 to 15.' },
];

export default async function Home() {
  const { flats, ups } = await load();
  const left = flats.filter((f) => !f.booked).length;
  const heroPhoto = PHOTOS.front.file;
  return (
    <>
      <Header />
      <main>
        {/* 1. The building as it stands */}
        <section className="hero">
          <div className="wrap">
            <div>
              <h1>A small home, done properly</h1>
              <p className="lead">Thirty-five compact homes, 296 to 488 sq.ft, on floors 9 to 15 of Empire Gold on Dockyard Road, Mazgaon. The seven floors below are built and lived in.</p>
              <div className="acts">
                <a className="btn btn-gold" href={wa('Hi, I would like to know more about Empire Gold, Mazgaon.')} target="_blank" rel="noopener">WhatsApp us</a>
                <a className="btn btn-line" href="#visit">Book a site visit</a>
              </div>
              <div className="facts">
                <span><b>A full amenity floor</b> for residents</span>
                <span><b>2 minutes</b> to Dockyard Road station</span>
                <span><b>{left === 35 ? '35 homes' : `${left} of 35`}</b> {left === 35 ? 'in Phase II' : 'still open'}</span>
                <span>MahaRERA <b>{P.rera}</b></span>
              </div>
            </div>
            <figure>
              {heroPhoto
                ? <img src={`/img/photos/${heroPhoto}`} alt="Empire Gold on Dockyard Road" fetchPriority="high" />
                : <img src="/img/tower-1100.jpg" alt="Empire Gold, a fifteen-storey tower with slate, grey and ochre facade panels" fetchPriority="high" />}
              <figcaption>{heroPhoto ? 'Empire Gold today.' : 'Artistic impression of the completed tower.'}</figcaption>
            </figure>
          </div>
        </section>

        {/* 2. Walk in */}
        <section className="band stone" id="building">
          <div className="wrap">
            <div className="intro2">
              <h2>Walk in before you decide</h2>
              <p className="lead">Phase I is built, sold and occupied. You can stand in the lobby, take the lift and see how the building is kept, before you pay anything.</p>
            </div>
            <div className="g3">
              <figure><Photo k="gate" ratio="3/4" /><figcaption>The entrance</figcaption></figure>
              <figure><Photo k="lobby" ratio="3/4" /><figcaption>The lobby</figcaption></figure>
              <figure><Photo k="lift" ratio="3/4" /><figcaption>The lift lobby</figcaption></figure>
            </div>
          </div>
        </section>

        {/* 3. The amenity floor */}
        <section className="floor8" id="amenities">
          <div className="wrap">
            <div className="f8head">
              <span className="f8num" aria-hidden="true">8</span>
              <div>
                <h2>A whole floor that belongs to everyone</h2>
                <p className="lead">Between Phase I and Phase II, the 8th floor has no flats for sale. It is given to the building: a gym, a namaz and learning room, a play deck for children, the society office and a covered refuge area. You will not find a floor like it in a building this size in Mazgaon.</p>
              </div>
            </div>
            <dl className="f8stats">
              <div><dt>1,100 sq.ft</dt><dd>indoor recreation space</dd></div>
              <div><dt>580 sq.ft</dt><dd>covered refuge area, a fire-safety standard</dd></div>
              <div><dt>215 sq.ft</dt><dd>society office</dd></div>
            </dl>
            <Floor8 />
            <div className="f8list">
              <div><h3>Fitness centre</h3><p>About 500 sq.ft: cardio machines, weights and a multi-gym, opening onto an open-to-sky deck.</p></div>
              <div><h3>Namaz and learning room</h3><p>About 600 sq.ft, carpeted: daily namaz, and Quran and other classes for the building&apos;s children.</p></div>
              <div><h3>Kids&apos; play deck</h3><p>Open to the sky with a 1.2 m parapet, so children can play without leaving the building.</p></div>
              <div><h3>Society office</h3><p>215 sq.ft for the committee and the building&apos;s day-to-day running.</p></div>
              <div><h3>Refuge area</h3><p>580 sq.ft, covered and tiled, kept clear as a safe place for every resident in an emergency.</p></div>
            </div>
            <div className="g3 a8row">
              <figure><Photo k="gym" ratio="4/3" /><figcaption>Fitness centre</figcaption></figure>
              <figure><Photo k="prayer" ratio="4/3" /><figcaption>Namaz and learning room</figcaption></figure>
              <figure><Photo k="deck" ratio="4/3" /><figcaption>Kids&apos; play deck</figcaption></figure>
            </div>
            <p className="note">Common amenities for all residents of Phase I and Phase II. The 1,100 sq.ft is built-up area; the society office is carpet area. Final layout as per sanctioned plans.</p>
          </div>
        </section>

        {/* 4. Inside a finished home */}
        <section className="band" id="inside">
          <div className="wrap">
            <div className="intro2">
              <h2>Inside a finished home</h2>
              <p className="lead">A home in Phase I, as its owners live in it: the rooms, the kitchen platform, the bathroom fittings and the light through the windows.</p>
            </div>
            <div className="g4">
              <figure className="big"><Photo k="living" ratio="4/3" /><figcaption>Living room</figcaption></figure>
              <figure><Photo k="kitchen" ratio="4/3" /><figcaption>Kitchen</figcaption></figure>
              <figure><Photo k="bath" ratio="4/3" /><figcaption>Bathroom</figcaption></figure>
              <figure><Photo k="window" ratio="4/3" /><figcaption>From the window</figcaption></figure>
            </div>
          </div>
        </section>

        {/* 5. The Phase II homes */}
        <section className="band stone" id="homes">
          <div className="wrap">
            <div className="homes-intro">
              <h2>Phase II homes, planned to the last foot</h2>
              <p className="lead" style={{ marginTop: 0 }}>Every home is compact. What matters is how the space is used: rooms you can actually furnish, a kitchen of its own, and the bath and WC split so two people can get ready at once.</p>
            </div>
            {HOMES.map((h, i) => (
              <article className={`home${i % 2 ? ' flip' : ''}`} key={h.key}>
                <div className="plan"><img src={h.plan} alt={h.alt} loading="lazy" /></div>
                <div>
                  <h3>{h.name}</h3>
                  <span className="sz">{h.size}</span>
                  <p className="d">{h.line}</p>
                  <ul className="rooms">{h.rooms.map(([a, b], k) => <li key={k}><span>{a}</span>{b}</li>)}</ul>
                  <p className="where">{h.dock && <i aria-hidden="true" />}{h.where}</p>
                  <a className="btn btn-line wa" href={wa(`Hi, please send me the details and plan of the ${h.name} (${h.size}) at Empire Gold.`)} target="_blank" rel="noopener">WhatsApp me this plan</a>
                </div>
              </article>
            ))}
            <p className="note">Room sizes are taken from the architect&apos;s drawings. Sizes in sq.ft are MahaRERA carpet area; the C.A. figures printed on the drawings are BMC carpet area, which is smaller.</p>
          </div>
        </section>

        {/* 5. Which side */}
        <section className="band" id="dock">
          <div className="wrap dock">
            <figure style={{ margin: 0 }}>
              <img src="/img/living-a.jpg" alt="A furnished 1 BHK living room with a wide window toward the Mazagon Dock crane and the harbour" loading="lazy" />
              <figcaption className="cap">Artistic impression of a furnished dock-side 1 BHK. Furniture and décor are not part of the sale, and the view differs by floor.</figcaption>
            </figure>
            <div>
              <h2>Flats 04 and 05 face the dock</h2>
              <p className="lead">On floors 9 to 15, the 04 and 05 homes sit on the Mazagon Dock side of the building, looking toward the dock and the harbour beyond it.</p>
            </div>
          </div>
        </section>

        {/* 6. Choose a floor */}
        <section className="band stone" id="floors">
          <div className="wrap">
            <h2>Choose a floor</h2>
            <p className="lead">Open a floor to see its homes and the plan. A small square marks the dock-side flats.</p>
            <Floors flats={flats} />
          </div>
        </section>

        {/* 7. Built with */}
        <section className="band" id="built">
          <div className="wrap">
            <h2>What it is built with</h2>
            <div className="specs">{SPECS.map(([a, b]) => <div key={a}><h3>{a}</h3><p>{b}</p></div>)}</div>
            <p className="amen"><b>In the building:</b> {AMENITIES.join(', ').toLowerCase().replace(/^./, (c) => c.toUpperCase())}.</p>
            <p className="note">The 8th-floor amenities are common to all residents. Car parking is allotted separately.</p>
          </div>
        </section>

        {/* 8. The neighbourhood */}
        <section className="band stone" id="location">
          <div className="wrap">
            <div className="intro2">
              <h2>Dockyard Road, Mazgaon</h2>
              <p className="lead">On the Harbour line, with the station, schools and the garden all within a few minutes.</p>
            </div>
            <div className="g3">
              <figure><Photo k="station" ratio="4/3" /><figcaption>Dockyard Road station</figcaption></figure>
              <figure><Photo k="street" ratio="4/3" /><figcaption>Outside the gate</figcaption></figure>
              <figure><Photo k="garden" ratio="4/3" /><figcaption>Joseph Baptista Garden</figcaption></figure>
            </div>
            <div className="loc" style={{ marginTop: 56 }}>
              <div>
                <ul className="dist" style={{ marginTop: 0 }}>{DISTANCES.map(([a, b]) => <li key={a}><span>{a}</span><b>{b}</b></li>)}</ul>
                <a className="btn btn-line" href={P.mapsUrl} target="_blank" rel="noopener">Open in Google Maps</a>
              </div>
              <img src="/img/map.jpg" alt="Map showing Empire Gold near Dockyard Road station and Joseph Baptista Garden" loading="lazy" />
            </div>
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
              <p className="lead">Leave your number and the site office will call to fix a time, or message us on WhatsApp. A visit takes about thirty minutes.</p>
              <p style={{ marginTop: 28 }}>{P.address}</p>
              <p>Call <b>{P.phones[0]}</b> or <b>{P.phones[1]}</b></p>
              <a className="btn btn-gold" style={{ marginTop: 24 }} href={wa('Hi, I would like to book a site visit at Empire Gold, Mazgaon.')} target="_blank" rel="noopener">WhatsApp to book a visit</a>
            </div>
            <EnquiryForm />
          </div>
        </section>

        <section className="band" style={{ paddingBlock: 64 }}>
          <div className="wrap pband">
            <h2>Brokers: register your clients with us</h2>
            <Link className="btn btn-line" href="/partners">Become a channel partner</Link>
          </div>
        </section>
      </main>
      <Footer />
      <a className="btn btn-gold float" href={wa('Hi, I would like to know more about Empire Gold, Mazgaon.')} target="_blank" rel="noopener">WhatsApp</a>
    </>
  );
}
