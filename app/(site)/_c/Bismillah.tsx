'use client';
// Opening scroll: the building stays behind while a gold arch forms and Bismillah, then Ya Allah, appear inside it.
import { useEffect, useRef } from 'react';

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const span = (p: number, a: number, b: number) => ease(clamp((p - a) / (b - a)));

function words(el: HTMLElement | null, p: number, a: number, b: number, c: number, d: number) {
  if (!el) return;
  const tin = span(p, a, b), tout = span(p, c, d);
  el.style.opacity = String(tin * (1 - tout));
  el.style.transform = `translate3d(0, ${24 * (1 - tin) - 30 * tout}px, ${-360 * (1 - tin) + 180 * tout}px)`;
  el.style.filter = `blur(${(1 - tin) * 8 + tout * 6}px)`;
}

const ARCH = 'M12 438 L12 176 C12 104 74 58 150 10 C226 58 288 104 288 176 L288 438 Z';
const ARCH_IN = 'M28 422 L28 181 C28 118 83 79 150 32 C217 79 272 118 272 181 L272 422 Z';
const ARCH_IN2 = 'M34 416 L34 183 C34 122 86 84 150 40 C214 84 266 122 266 183 L266 416 Z';
// fixed, hand-picked so the dust looks the same on every visit
const DUST = [[8,22,3,.9],[18,70,2,.5],[27,38,4,1.4],[35,84,2,.7],[44,14,3,1.1],[52,62,2,.4],[61,30,3,.8],[70,78,4,1.3],[79,18,2,.6],[88,52,3,1],[93,86,2,.5],[12,48,2,1.2],[66,8,2,.9],[40,92,3,.6],[84,34,2,1.4],[22,6,2,.7]];

export default function Bismillah({ mobile, desktop }: { mobile: string; desktop: string }) {
  const root = useRef<HTMLDivElement>(null);
  const r = {
    img: useRef<HTMLImageElement>(null), shade: useRef<HTMLDivElement>(null), arch: useRef<HTMLDivElement>(null),
    pat: useRef<SVGGElement>(null), glow: useRef<HTMLDivElement>(null), dust: useRef<HTMLDivElement>(null), bis: useRef<HTMLDivElement>(null), ya: useRef<HTMLDivElement>(null), cue: useRef<HTMLDivElement>(null),
  };

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { root.current?.classList.add('still'); return; }
    let raf = 0;
    const run = () => {
      raf = 0;
      const b = root.current!.getBoundingClientRect();
      const p = clamp(-b.top / (b.height - window.innerHeight));
      const arIn = span(p, 0.06, 0.22), arOut = span(p, 0.86, 0.97);
      const dark = span(p, 0.03, 0.18) * (1 - arOut);
      if (r.img.current) r.img.current.style.transform = `scale(${1 + p * 0.12})`;
      if (r.shade.current) r.shade.current.style.opacity = String(dark);
      if (r.arch.current) {
        r.arch.current.style.opacity = String(arIn * (1 - arOut));
        r.arch.current.style.transform = `translate3d(0, ${40 * (1 - arIn)}px, 0) rotateX(${26 * (1 - arIn)}deg) scale(${0.7 + 0.3 * arIn + 0.12 * arOut})`;
      }
      const txt = Math.max(span(p, 0.16, 0.30) * (1 - span(p, 0.46, 0.54)), span(p, 0.54, 0.68) * (1 - span(p, 0.80, 0.88)));
      if (r.glow.current) { r.glow.current.style.opacity = String(arIn * (1 - arOut) * (0.35 + 0.65 * txt)); r.glow.current.style.transform = `scale(${0.8 + 0.25 * txt})`; }
      if (r.dust.current) {
        r.dust.current.style.opacity = String(dark);
        r.dust.current.querySelectorAll<HTMLElement>('i').forEach((d) => { const k = Number(d.dataset.k); d.style.transform = `translate3d(0, ${-p * 260 * k}px, 0)`; });
      }
      if (r.pat.current) r.pat.current.setAttribute('transform', `rotate(${p * 40} 150 260)`);
      words(r.bis.current, p, 0.16, 0.30, 0.46, 0.54);
      words(r.ya.current, p, 0.54, 0.68, 0.80, 0.88);
      if (r.cue.current) r.cue.current.style.opacity = String(1 - clamp(p / 0.04));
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
          <img ref={r.img} src={desktop} alt="Empire Gold, a fifteen-storey tower on Dockyard Road, Mazgaon" fetchPriority="high" />
        </picture>
        <div className="bism-shade" ref={r.shade} />
        <div className="bism-dust" ref={r.dust} aria-hidden="true">
          {DUST.map(([x, y, s, k], i) => <i key={i} data-k={k} style={{ left: `${x}%`, top: `${y + 20}%`, width: s, height: s }} />)}
        </div>
        <div className="bism-glow" ref={r.glow} aria-hidden="true" />
        <div className="bism-3d">
          <div className="bism-arch" ref={r.arch}>
            <svg viewBox="0 0 300 440" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
              <defs>
                <linearGradient id="bg-gold" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#F6DE9B" /><stop offset=".5" stopColor="#D2A449" /><stop offset="1" stopColor="#9C7128" />
                </linearGradient>
                <radialGradient id="bg-fill" cx=".5" cy=".42" r=".7">
                  <stop offset="0" stopColor="#173A3A" /><stop offset="1" stopColor="#0B1C24" />
                </radialGradient>
                <pattern id="bg-star" width="40" height="40" patternUnits="userSpaceOnUse">
                  <g fill="none" stroke="#D2A449" strokeWidth=".6">
                    <rect x="10" y="10" width="20" height="20" /><rect x="10" y="10" width="20" height="20" transform="rotate(45 20 20)" />
                    <path d="M0 20h6M34 20h6M20 0v6M20 34v6" />
                  </g>
                </pattern>
                <pattern id="bg-band" width="12" height="12" patternUnits="userSpaceOnUse">
                  <rect width="12" height="12" fill="#0E2A2C" />
                  <g fill="none" stroke="#D2A449" strokeWidth=".7"><rect x="3" y="3" width="6" height="6" /><rect x="3" y="3" width="6" height="6" transform="rotate(45 6 6)" /></g>
                </pattern>
                <clipPath id="bg-clip"><path d={ARCH} /></clipPath>
              </defs>
              <path d={ARCH} fill="url(#bg-fill)" opacity=".94" />
              <g clipPath="url(#bg-clip)" opacity=".16"><g ref={r.pat}><rect x="-200" y="-200" width="700" height="900" fill="url(#bg-star)" /></g></g>
              <path d={ARCH + ' ' + ARCH_IN} fillRule="evenodd" fill="url(#bg-band)" />
              <path d={ARCH} fill="none" stroke="url(#bg-gold)" strokeWidth="2.4" />
              <path d={ARCH_IN} fill="none" stroke="url(#bg-gold)" strokeWidth="1" />
              <path d={ARCH_IN2} fill="none" stroke="url(#bg-gold)" strokeWidth=".5" opacity=".7" />
              <g fill="url(#bg-gold)"><path d="M150 -14 l6 11 -6 11 -6 -11z" /><circle cx="150" cy="-20" r="2.2" /></g>
            </svg>
            <div className="bism-words">
              <div className="bism-w bism-b" ref={r.bis}>
                <p className="bism-ar" lang="ar" dir="rtl"><span>بِسْمِ ٱللَّهِ</span> <span>ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</span></p>
                <i className="bism-rule" aria-hidden="true" />
                <p className="bism-en">In the name of Allah, the Most Gracious, the Most Merciful</p>
              </div>
              <div className="bism-w bism-y" ref={r.ya}>
                <p className="bism-ar" lang="ar" dir="rtl">يَا اللَّهُ</p>
                <i className="bism-rule" aria-hidden="true" />
                <p className="bism-en">Ya Allah</p>
              </div>
            </div>
          </div>
        </div>
        <div className="bism-cue" ref={r.cue} aria-hidden="true"><span>Scroll</span><i /></div>
      </div>
    </section>
  );
}
