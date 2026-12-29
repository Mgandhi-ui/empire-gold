'use client';
// Opening scroll, told as a doorway:
// the building fills the screen → two carved doors swing shut over it → Bismillah is lit in gold across them,
// then Ya Allah → the doors swing open into warm light and the building is there again → the page continues.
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
        <div className="bd-w bd-b">
          <p className="bism-ar" lang="ar" dir="rtl"><span>بِسْمِ ٱللَّهِ</span> <span>ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</span></p>
        </div>
        <div className="bd-w bd-y"><p className="bism-ar" lang="ar" dir="rtl">يَا اللَّهُ</p></div>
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
  const dl = useRef<HTMLDivElement>(null);
  const dr = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const cap = useRef<HTMLDivElement>(null);
  const cue = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) root.current?.classList.add('still');
    let raf = 0;
    const run = () => {
      raf = 0;
      const st = stage.current!;
      const b = root.current!.getBoundingClientRect();
      const p = still ? 0.38 : clamp(-b.top / (b.height - window.innerHeight));

      const shut = span(p, 0.02, 0.26), open = span(p, 0.66, 0.9);
      const ang = 104 * (1 - shut) + 104 * open; // 0 = closed
      // each door carries its own perspective, so the 3D swing works the same in every browser
      const persp = Math.max(900, st.clientWidth * 1.6);
      const hide = ang >= 89.5 ? 'hidden' : 'visible';
      if (dl.current) { dl.current.style.transform = `perspective(${persp}px) rotateY(${-ang}deg)`; dl.current.style.visibility = hide; }
      if (dr.current) { dr.current.style.transform = `perspective(${persp}px) rotateY(${ang}deg)`; dr.current.style.visibility = hide; }
      st.style.setProperty('--wall', String(0.92 * shut * (1 - open)));
      st.style.setProperty('--dark', String(Math.sin((ang * Math.PI) / 180) * 0.7));

      const bIn = span(p, 0.26, 0.36), bOut = span(p, 0.46, 0.52);
      const yIn = span(p, 0.52, 0.6), yOut = span(p, 0.68, 0.74);
      st.style.setProperty('--b', String(bIn * (1 - bOut)));
      st.style.setProperty('--y', String(yIn * (1 - yOut)));
      st.style.setProperty('--bz', `${0.94 + 0.06 * bIn}`);
      st.style.setProperty('--yz', `${0.9 + 0.1 * yIn}`);
      if (cap.current) {
        cap.current.querySelector<HTMLElement>('.cap-b')!.style.opacity = String(bIn * (1 - bOut));
        cap.current.querySelector<HTMLElement>('.cap-y')!.style.opacity = String(yIn * (1 - yOut));
      }
      if (glow.current) glow.current.style.opacity = String(Math.sin(open * Math.PI) * 0.9);
      if (img.current) img.current.style.transform = `scale(${1 + 0.08 * shut * (1 - open)})`;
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
        <picture>
          <source media="(max-width: 860px)" srcSet={mobile} />
          <img ref={img} src={desktop} alt="Empire Gold, a fifteen-storey tower on Dockyard Road, Mazgaon" fetchPriority="high" />
        </picture>
        <div className="bd-glow" ref={glow} aria-hidden="true" />
        <div className="bd-doors">
          <div className="bd-door bd-l" ref={dl}><Plaque side="l" /></div>
          <div className="bd-door bd-r" ref={dr}><Plaque side="r" /></div>
        </div>
        <div className="bd-cap" ref={cap} aria-hidden="true">
          <p className="cap-b">In the name of Allah, the Most Gracious, the Most Merciful</p>
          <p className="cap-y">Ya Allah</p>
        </div>
        <div className="bism-cue" ref={cue} aria-hidden="true"><i /></div>
      </div>
    </section>
  );
}
