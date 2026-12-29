'use client';
// A silent looping drone clip that plays on its own, every time:
// 1. the video tag is written into the page with muted and playsinline already set, which is what
//    phones check before they allow a video to start without a tap;
// 2. it is started again whenever it scrolls into view, the tab comes back, or the visitor touches the page;
// 3. if the phone still refuses (iPhone Low Power Mode, data saver), the clip is swapped for an animated image
//    of the same footage, which phones always play.
import { useEffect, useRef, useState } from 'react';

export default function Film({ src, poster, label, caption }: { src: string; poster: string; label: string; caption?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [still, setStill] = useState(false);
  const fallback = src.replace(/\.mp4$/, '.webp');

  useEffect(() => {
    const v = box.current?.querySelector('video');
    if (!v) return;
    let seen = false;
    let failures = 0;
    const tryPlay = () => {
      if (!seen || still) return;
      v.muted = true;
      const p = v.play();
      if (p) p.then(() => { failures = 0; }).catch(() => { failures += 1; if (failures >= 2) setStill(true); });
    };
    // where the clip is on screen, checked on every scroll: it starts downloading when it is close,
    // plays while it is on screen and pauses when it leaves
    let loaded = false;
    let raf = 0;
    const where = () => {
      raf = 0;
      const r = v.getBoundingClientRect(), vh = window.innerHeight;
      if (!loaded && r.bottom > -600 && r.top < vh + 600) { loaded = true; v.poster = poster; v.preload = 'auto'; }
      const on = r.bottom > vh * 0.15 && r.top < vh * 0.85;
      if (on && !seen) { seen = true; tryPlay(); } else if (!on && seen) { seen = false; v.pause(); }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(where); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    where();
    const wake = () => tryPlay();
    document.addEventListener('visibilitychange', wake);
    document.addEventListener('touchend', wake, { passive: true });
    document.addEventListener('click', wake);
    // a clip that has not started a few seconds after it came into view is treated as blocked
    const check = window.setInterval(() => { if (seen && v.paused && !still) { failures += 1; tryPlay(); if (failures >= 3) setStill(true); } }, 2500);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', wake); document.removeEventListener('touchend', wake); document.removeEventListener('click', wake); window.clearInterval(check); };
  }, [still, poster]);

  const html = `<video src="${src}" muted loop playsinline webkit-playsinline preload="none" disableremoteplayback aria-label="${label.replace(/"/g, '&quot;')}"></video>`;
  return (
    <figure className="film" style={{ margin: 0 }}>
      {still
        ? <div className="film-box"><img src={fallback} alt={label} loading="lazy" decoding="async" /></div>
        : <div className="film-box" ref={box} dangerouslySetInnerHTML={{ __html: html }} />}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
