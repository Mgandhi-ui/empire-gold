// A photograph slot. Shows the real photo when one is set in lib/photos.ts, otherwise a quiet placeholder naming the shot.
import { PHOTOS, type PhotoKey } from '@/lib/photos';

export default function Photo({ k, ratio = '4/3', alt, className = '' }: { k: PhotoKey; ratio?: string; alt?: string; className?: string }) {
  const p = PHOTOS[k];
  if (p.file) return <img className={`ph ${className}`} src={`/img/photos/${p.file}`} alt={alt || p.shot} style={{ aspectRatio: ratio }} loading="lazy" />;
  return (
    <div className={`ph ph-empty ${className}`} style={{ aspectRatio: ratio }} role="img" aria-label={`Photo to come: ${p.shot}`}>
      <span>Photo to come<br /><b>{p.shot}</b></span>
    </div>
  );
}
