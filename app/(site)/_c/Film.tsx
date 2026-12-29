'use client';
// A muted, looping clip that plays when on screen.
// iPhones can refuse to start a video on their own (Low Power Mode, data saver), so if playing is blocked
// the clip shows a play button and the person starts it with a tap.
import { useEffect, useRef, useState } from 'react';

export default function Film({ src, poster, label, caption }: { src: string; poster: string; label: string; caption?: string }) {
  const v = useRef<HTMLVideoElement>(null);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    const el = v.current; if (!el) return;
    // React does not write the muted attribute into the page, and Safari checks the attribute before it allows autoplay
    el.muted = true; el.defaultMuted = true; el.setAttribute('muted', ''); el.setAttribute('playsinline', ''); el.setAttribute('webkit-playsinline', '');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setBlocked(true); return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) el.play().then(() => setBlocked(false)).catch(() => setBlocked(true));
      else el.pause();
    }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const start = () => { const el = v.current; if (el) el.play().then(() => setBlocked(false)).catch(() => {}); };

  return (
    <figure className="film" style={{ margin: 0 }}>
      <div className="film-box">
        <video ref={v} src={src} poster={poster} muted loop playsInline autoPlay preload="auto" aria-label={label} onClick={blocked ? start : undefined} />
        {blocked && (
          <button type="button" className="film-play" onClick={start} aria-label={`Play: ${label}`}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" /></svg>
          </button>
        )}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
