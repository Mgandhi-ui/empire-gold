// An indicative diagram of the 8th floor, coloured by use. Not to scale; follows the 14 Dec 2026 drawing in outline.
export default function Floor8() {
  const T = ({ x, y, a, b, c = '#fff', s = 6 }: { x: number; y: number; a: string; b?: string; c?: string; s?: number }) => (
    <text x={x} y={y} fill={c} textAnchor="middle" style={{ fontFamily: 'var(--sans)' }}>
      <tspan x={x} fontSize={s} fontWeight={600}>{a}</tspan>
      {b && <tspan x={x} dy={s * 1.25} fontSize={s * 0.78} opacity={0.85}>{b}</tspan>}
    </text>
  );
  return (
    <figure className="f8">
      <svg viewBox="0 0 228 152" role="img" aria-label="Indicative plan of the 8th floor: namaz and learning room, fitness centre, kids' play deck, society office, refuge area, lifts and lobby">
        <defs>
          <pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="4" stroke="rgba(255,255,255,.28)" strokeWidth="1.2" />
          </pattern>
        </defs>
        {/* refuge */}
        <rect x="1" y="30" width="54" height="121" fill="url(#hatch)" stroke="rgba(255,255,255,.55)" strokeWidth=".8" />
        <T x={28} y={86} a="Refuge area" b="580 sq.ft · fire safety" s={6.2} />
        {/* private flat (not promoted) */}
        <rect x="31" y="1" width="48" height="47" fill="#2A3A4A" stroke="#1E2B38" strokeWidth="1" />
        {/* society office */}
        <rect x="79" y="1" width="29" height="47" fill="#5A7186" stroke="#1E2B38" strokeWidth="1" />
        <T x={93.5} y={22} a="Society" b="office" s={5.6} />
        <T x={93.5} y={38} a="215 sq.ft" c="#E9EEF2" s={4.6} />
        {/* core */}
        <rect x="55" y="48" width="70" height="103" fill="#24313D" stroke="#1E2B38" strokeWidth="1" />
        <T x={90} y={100} a="Lifts and lobby" c="#9FB0BF" s={5} />
        {/* namaz and learning */}
        <rect x="108" y="1" width="119" height="56" fill="#8FA58C" stroke="#1E2B38" strokeWidth="1" />
        <T x={167} y={25} a="Namaz and learning room" b="about 600 sq.ft" c="#14201A" s={7} />
        {/* gym */}
        <rect x="125" y="57" width="76" height="94" fill="#E2BC4F" stroke="#1E2B38" strokeWidth="1" />
        <T x={163} y={100} a="Fitness centre" b="about 500 sq.ft" c="#2A2208" s={7} />
        {/* deck */}
        <rect x="201" y="57" width="26" height="94" fill="#EDE7D6" stroke="#1E2B38" strokeWidth="1" />
        <text x="214" y="104" fill="#3A3426" textAnchor="middle" fontSize="5.4" fontWeight={600} transform="rotate(-90 214 104)" style={{ fontFamily: 'var(--sans)' }}>Kids&apos; play deck</text>
      </svg>
      <figcaption>Indicative layout of the 8th floor, not to scale. The refuge area is kept clear as fire-safety rules require.</figcaption>
    </figure>
  );
}
