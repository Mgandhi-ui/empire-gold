'use client';
// Opening: the page starts behind two closed doors, Bismillah on one and Ya Allah on the other.
// Scrolling swings them open onto the building, and the page continues.
import { useEffect, useRef } from 'react';

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const span = (p: number, a: number, b: number) => ease(clamp((p - a) / (b - a)));

// each door carries one half of a pointed arch; the two halves meet at the seam
const ARCH_PANEL = 'M22 376 L22 132 C22 82 104 50 200 24 L200 376 Z';
const ARCH_PANEL_IN = 'M32 366 L32 136 C32 92 108 62 200 38';

function Plaque({ side }: { side: 'l' | 'r' }) {
  return (
    <div className={`bd-face bd-face-${side}`}>
      <svg className="bd-panel" viewBox="0 0 200 400" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <pattern id={`bd-lat-${side}`} width="28" height="28" patternUnits="userSpaceOnUse">
            <g fill="none" stroke="#C9A24E" strokeWidth=".8" opacity=".5">
              <path d="M14 3 L17 11 L25 14 L17 17 L14 25 L11 17 L3 14 L11 11 Z" />
              <path d="M14 7 L21 14 L14 21 L7 14 Z" />
              <path d="M0 0 L3 3 M28 0 L25 3 M0 28 L3 25 M28 28 L25 25" />
            </g>
          </pattern>
          <clipPath id={`bd-clip-${side}`}><path d={ARCH_PANEL} /></clipPath>
        </defs>
        <g transform={side === 'r' ? 'translate(200 0) scale(-1 1)' : undefined}>
          <rect x="8" y="8" width="192" height="384" fill="none" stroke="#C9A24E" strokeWidth="1.4" vectorEffect="non-scaling-stroke" opacity=".9" />
          <g clipPath={`url(#bd-clip-${side})`}><rect width="200" height="400" fill={`url(#bd-lat-${side})`} /></g>
          <path d={ARCH_PANEL} fill="none" stroke="#D9B45E" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
          <path d={ARCH_PANEL_IN} fill="none" stroke="#C9A24E" strokeWidth=".7" vectorEffect="non-scaling-stroke" opacity=".8" />
        </g>
      </svg>
      <div className="bd-words">
        <div className="bd-plaque">
          {side === 'r' ? (
            <p className="bism-ar bd-bis" lang="ar" dir="rtl"><span>بِسْمِ ٱللَّهِ</span> <span>ٱلرَّحْمَـٰنِ</span> <span>ٱلرَّحِيمِ</span></p>
          ) : (
            <p className="bism-ar bd-ya" lang="ar" dir="rtl"><span>يَا</span> <span>اللَّهُ</span></p>
          )}
          <i className="bd-div" aria-hidden="true" />
          <p className="bd-en">{side === 'r' ? 'In the name of Allah, the Most Gracious, the Most Merciful' : 'Ya Allah'}</p>
        </div>
      </div>
      <i className="bd-ring" aria-hidden="true" />
      <i className="bd-shade" aria-hidden="true" />
    </div>
  );
}

export default function Bismillah({ mobile, desktop }: { mobile: string; desktop: string }) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const night = useRef<HTMLDivElement>(null);
  const dl = useRef<HTMLDivElement>(null);
  const dr = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const doors = useRef<HTMLDivElement>(null);
  const beam = useRef<HTMLDivElement>(null);
  const cue = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) root.current?.classList.add('still');
    // the night pictures behind the doors load after the page itself, or at the first scroll, so the doors appear first
    const load = () => night.current?.querySelectorAll<HTMLImageElement>('img[data-src]').forEach((im) => { im.src = im.dataset.src!; im.removeAttribute('data-src'); });
    if (document.readyState === 'complete') window.setTimeout(load, 300); else window.addEventListener('load', () => window.setTimeout(load, 300), { once: true });
    window.addEventListener('scroll', load, { once: true, passive: true });
    let raf = 0;
    const run = () => {
      raf = 0;
      const st = stage.current!;
      const b = root.current!.getBoundingClientRect();
      const p = still ? 0 : clamp(-b.top / (b.height - window.innerHeight));

      const open = span(p, 0.12, 0.78);
      const ang = 96 * open; // 0 = closed; the doors swing inward
      // each door carries its own perspective, so the 3D swing works the same in every browser
      const persp = Math.max(900, st.clientWidth * 1.6);
      const hide = ang >= 89.5 ? 'hidden' : 'visible';
      if (dl.current) { dl.current.style.transform = `perspective(${persp}px) rotateY(${ang}deg)`; dl.current.style.visibility = hide; }
      if (dr.current) { dr.current.style.transform = `perspective(${persp}px) rotateY(${-ang}deg)`; dr.current.style.visibility = hide; }
      st.style.setProperty('--wall', String(0.92 * (1 - open)));
      st.style.setProperty('--dark', String(Math.sin((ang * Math.PI) / 180) * 0.7));
      // the doors swing inward, away from you, like walking into a home; light pours through the gap,
      // and the building comes out of that light
      const gap = Math.sin(Math.min(1, open * 1.6) * Math.PI / 2);
      if (beam.current) { beam.current.style.opacity = String(Math.sin(open * Math.PI) * 1); beam.current.style.transform = `scaleX(${0.08 + 3.2 * gap})`; }
      if (glow.current) glow.current.style.opacity = String(Math.sin(open * Math.PI) * 0.9);
      if (night.current) {
        // the night building is only painted once the doors start to part, so the page opens on the doors
        night.current.style.visibility = open > 0.001 ? 'visible' : 'hidden';
        night.current.style.transform = `scale(${1.12 - 0.12 * open})`;
        // once the doors are open, the lights come on flat by flat, in six waves
        night.current.querySelectorAll<HTMLElement>('.bd-lights').forEach((el, k) => { el.style.opacity = String(clamp((p - (0.56 + k * 0.055)) / 0.035)); });
      }
      if (cue.current) cue.current.style.opacity = String(1 - clamp(p / 0.03));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(run); };
    run();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    document.fonts?.ready.then(on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section className="bism" ref={root} aria-label="Bismillah ir-Rahman ir-Rahim. Ya Allah.">
      <div className="bism-stage" ref={stage}>
        <div className="bd-night" ref={night}>
          <img className="bd-back" data-src="/img/night-off.webp" alt="" aria-hidden="true" />
          <img ref={img} data-src="/img/night-off.webp" alt="Empire Gold at night, a fifteen-storey tower on Dockyard Road, Mazgaon" decoding="async" />
          {[0, 1, 2, 3, 4, 5].map((k) => <img key={k} className="bd-lights" data-src={`/img/light-${k}.webp`} alt="" aria-hidden="true" decoding="async" />)}
        </div>
        <div className="bd-glow" ref={glow} aria-hidden="true" />
        <div className="bd-beam" ref={beam} aria-hidden="true" />
        <div className="bd-doors" ref={doors}>
          <div className="bd-door bd-l" ref={dl}><Plaque side="l" /></div>
          <div className="bd-door bd-r" ref={dr}><Plaque side="r" /></div>
        </div>
        <div className="bism-cue" ref={cue} aria-hidden="true"><i /></div>
      </div>
    </section>
  );
}
