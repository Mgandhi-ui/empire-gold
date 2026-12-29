'use client';
// Opening scroll, one continuous move:
// the building fills the screen → a mihrab arch closes around it as you scroll, the gold edge drawing itself →
// Bismillah, then Ya Allah, appear beneath the arch → the arch opens out again and the page continues.
import { useEffect, useRef } from 'react';

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const span = (p: number, a: number, b: number) => ease(clamp((p - a) / (b - a)));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Arch in a 300 x 440 box; the band sits between OUT and IN.
const OUT = 'M0 440 L0 168 C0 92 66 44 150 0 C234 44 300 92 300 168 L300 440 Z';
const IN = 'M14 426 L14 172 C14 103 75 60 150 19 C225 60 286 103 286 172 L286 426 Z';

export default function Bismillah({ mobile, desktop }: { mobile: string; desktop: string }) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const field = useRef<SVGRectElement>(null);
  const archG = useRef<SVGGElement>(null);
  const maskG = useRef<SVGGElement>(null);
  const edge = useRef<SVGPathElement>(null);
  const edgeIn = useRef<SVGPathElement>(null);
  const band = useRef<SVGPathElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const bis = useRef<HTMLDivElement>(null);
  const ya = useRef<HTMLDivElement>(null);
  const cue = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) root.current?.classList.add('still');
    let raf = 0;

    const run = () => {
      raf = 0;
      const st = stage.current!, W = st.clientWidth, H = st.clientHeight;
      svg.current!.setAttribute('viewBox', `0 0 ${W} ${H}`);
      field.current!.setAttribute('width', String(W)); field.current!.setAttribute('height', String(H));

      const b = root.current!.getBoundingClientRect();
      const p = still ? 0.4 : clamp(-b.top / (b.height - window.innerHeight));

      // framed size: the arch holds the building in the upper part, words sit under it
      const phone = W < 861;
      const sT = Math.min((W * (phone ? 0.8 : 0.34)) / 300, (H * (phone ? 0.58 : 0.6)) / 440);
      const topT = H * (phone ? 0.07 : 0.08);
      // start: so large the screen sits entirely inside the arch
      const s0 = Math.max(W / 300, H / 300) * 1.25;
      const close = span(p, 0.0, 0.28), open = span(p, 0.8, 1);
      const k = close * (1 - open);
      const s = s0 * Math.pow(sT / s0, k);
      const archH = 440 * s;
      const cx = W / 2;
      const top = lerp(H / 2 - archH * 0.42, topT, k);
      const t = `translate(${cx - 150 * s} ${top}) scale(${s})`;
      archG.current!.setAttribute('transform', t);
      maskG.current!.setAttribute('transform', t);
      field.current!.style.opacity = String(Math.min(1, k * 3));

      const draw = span(p, 0.06, 0.3) * (1 - open);
      edge.current!.style.strokeDashoffset = String(1 - draw);
      edgeIn.current!.style.strokeDashoffset = String(1 - span(p, 0.12, 0.34) * (1 - open));
      band.current!.style.opacity = String(span(p, 0.28, 0.4) * (1 - open));

      if (img.current) {
        // the photo shrinks with the arch: it covers the screen at first and ends with the whole tower inside the arch
        const ar = 2000 / 3281;
        const aH = 440 * sT, aW = 300 * sT;
        const cw = Math.max(W, H * ar) * 1.02, ch = cw / ar;
        const fh = Math.max(aH * 1.1, (aW * 1.04) / ar), fw = fh * ar;
        const w = lerp(cw, fw, k), h = lerp(ch, fh, k);
        const cy = lerp(H / 2, topT + aH * 0.55, k);
        const el = img.current.style;
        el.width = `${w}px`; el.height = `${h}px`; el.left = `${cx - w / 2}px`; el.top = `${cy - h * 0.5}px`;
      }

      const below = topT + 440 * sT;
      const room = H - below;
      [bis.current, ya.current].forEach((el) => { if (el) { el.style.top = `${below}px`; el.style.height = `${room}px`; } });
      const bIn = span(p, 0.3, 0.4), bOut = span(p, 0.52, 0.58), yIn = span(p, 0.58, 0.66), yOut = span(p, 0.74, 0.8);
      if (bis.current) { bis.current.style.opacity = String(bIn * (1 - bOut)); bis.current.style.transform = `translateY(${16 * (1 - bIn) - 12 * bOut}px)`; }
      if (ya.current) { ya.current.style.opacity = String(still ? 0 : yIn * (1 - yOut)); ya.current.style.transform = `translateY(${16 * (1 - yIn) - 12 * yOut}px)`; }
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
        <svg className="bism-svg" ref={svg} aria-hidden="true" preserveAspectRatio="none">
          <defs>
            <linearGradient id="bm-gold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#F3DC9A" /><stop offset=".55" stopColor="#CFA24A" /><stop offset="1" stopColor="#A57A2E" />
            </linearGradient>
            <radialGradient id="bm-field" cx=".5" cy=".4" r=".85">
              <stop offset="0" stopColor="#123033" /><stop offset="1" stopColor="#081619" />
            </radialGradient>
            <pattern id="bm-band" width="10" height="10" patternUnits="userSpaceOnUse">
              <rect width="10" height="10" fill="#0D2427" />
              <g fill="none" stroke="#CFA24A" strokeWidth=".55"><rect x="2.5" y="2.5" width="5" height="5" /><rect x="2.5" y="2.5" width="5" height="5" transform="rotate(45 5 5)" /></g>
            </pattern>
            <mask id="bm-cut" maskUnits="userSpaceOnUse">
              <rect x="-10000" y="-10000" width="20000" height="20000" fill="#fff" />
              <g ref={maskG}><path d={OUT} fill="#000" /></g>
            </mask>
          </defs>
          <rect ref={field} x="0" y="0" fill="url(#bm-field)" mask="url(#bm-cut)" />
          <g ref={archG}>
            <path ref={band} d={`${OUT} ${IN}`} fillRule="evenodd" fill="url(#bm-band)" opacity="0" />
            <path ref={edge} d={OUT} pathLength={1} className="bm-line" strokeWidth="2" />
            <path ref={edgeIn} d={IN} pathLength={1} className="bm-line" strokeWidth="1" />
          </g>
        </svg>
        <div className="bism-w bism-b" ref={bis}>
          <p className="bism-ar" lang="ar" dir="rtl"><span>بِسْمِ ٱللَّهِ</span> <span>ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</span></p>
          <p className="bism-en">In the name of Allah, the Most Gracious, the Most Merciful</p>
        </div>
        <div className="bism-w bism-y" ref={ya}>
          <p className="bism-ar" lang="ar" dir="rtl">يَا اللَّهُ</p>
          <p className="bism-en">Ya Allah</p>
        </div>
        <div className="bism-cue" ref={cue} aria-hidden="true"><i /></div>
      </div>
    </section>
  );
}
