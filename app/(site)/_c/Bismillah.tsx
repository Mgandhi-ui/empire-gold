'use client';
// Opening scroll: the building stays in the background while Bismillah and Ya Allah rise in, one after the other.
import { useEffect, useRef } from 'react';

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

function layer(el: HTMLElement | null, p: number, a: number, b: number, c: number, d: number) {
  if (!el) return;
  const tin = ease(clamp((p - a) / (b - a)));
  const tout = ease(clamp((p - c) / (d - c)));
  const z = -620 * (1 - tin) + 260 * tout;
  const rx = 58 * (1 - tin) - 32 * tout;
  const y = 70 * (1 - tin) - 90 * tout;
  el.style.opacity = String(tin * (1 - tout));
  el.style.transform = `translate3d(0, ${y}px, ${z}px) rotateX(${rx}deg)`;
}

export default function Bismillah({ mobile, desktop }: { mobile: string; desktop: string }) {
  const root = useRef<HTMLDivElement>(null);
  const bis = useRef<HTMLDivElement>(null);
  const ya = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const star = useRef<SVGSVGElement>(null);
  const cue = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { root.current?.classList.add('still'); return; }
    let raf = 0;
    const run = () => {
      raf = 0;
      const r = root.current!.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - window.innerHeight));
      layer(bis.current, p, 0.08, 0.24, 0.40, 0.50);
      layer(ya.current, p, 0.50, 0.64, 0.80, 0.90);
      const dark = p < 0.05 ? 0 : p < 0.18 ? (p - 0.05) / 0.13 : p < 0.84 ? 1 : Math.max(0, 1 - (p - 0.84) / 0.12);
      if (shade.current) shade.current.style.opacity = String(dark * 0.72);
      if (img.current) img.current.style.transform = `scale(${1 + p * 0.14})`;
      if (star.current) { star.current.style.opacity = String(dark * 0.5); star.current.style.transform = `rotate(${p * 90}deg) scale(${0.85 + p * 0.3})`; }
      if (cue.current) cue.current.style.opacity = String(1 - clamp(p / 0.05));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(run); };
    run();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section className="bism" ref={root} aria-label="Bismillah ir-Rahman ir-Rahim. Ya Allah.">
      <div className="bism-stage">
        <picture>
          <source media="(max-width: 860px)" srcSet={mobile} />
          <img ref={img} src={desktop} alt="Empire Gold, a fifteen-storey tower on Dockyard Road, Mazgaon" fetchPriority="high" />
        </picture>
        <div className="bism-shade" ref={shade} />
        <svg className="bism-star" ref={star} viewBox="-100 -100 200 200" aria-hidden="true">
          <g fill="none" stroke="#E2C27A" strokeWidth="0.8">
            <rect x="-62" y="-62" width="124" height="124" />
            <rect x="-62" y="-62" width="124" height="124" transform="rotate(45)" />
            <circle r="88" /><circle r="44" />
            <rect x="-31" y="-31" width="62" height="62" transform="rotate(22.5)" />
            <rect x="-31" y="-31" width="62" height="62" transform="rotate(67.5)" />
          </g>
        </svg>
        <div className="bism-3d">
          <div className="bism-txt bism-b" ref={bis} lang="ar" dir="rtl"><span>بِسْمِ ٱللَّٰهِ</span> <span>ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</span></div>
          <div className="bism-txt bism-y" ref={ya} lang="ar" dir="rtl">يَا ٱللَّٰه</div>
        </div>
        <div className="bism-cue" ref={cue} aria-hidden="true"><span>Scroll</span><i /></div>
      </div>
    </section>
  );
}
