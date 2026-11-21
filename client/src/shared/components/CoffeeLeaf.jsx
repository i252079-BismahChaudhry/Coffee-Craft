// One small decorative coffee leaf (D4 design). Inline SVG: no image file, no external request.
// Always aria-hidden. Shown very faintly (about 0.18 opacity) in two page corners; it carries
// no information. Shaped after a Coffea arabica leaf: glossy, elliptic, acuminate tip,
// slightly wavy edge, curved side veins.

const LEAF =
  'M0 0 C 8 -14 22 -28 44 -33 C 62 -38 78 -35 96 -38 C 116 -41 134 -34 152 -28 ' +
  'C 170 -21 186 -10 200 0 C 186 10 170 20 152 26 C 134 33 116 39 96 36 ' +
  'C 78 34 62 38 44 32 C 22 26 8 13 0 0 Z';

const VEIN_X = [18, 36, 54, 72, 90, 108, 126, 144, 162];
const VEINS = VEIN_X.map((x) => {
  const reach = 30 - Math.abs(x - 90) * 0.18;
  return `M${x} -1 Q ${x + 12} ${-reach * 0.55} ${x + 26} ${-reach} M${x} 1 Q ${x + 12} ${reach * 0.55} ${x + 26} ${reach}`;
}).join(' ');

export default function CoffeeLeaf({ id, className }) {
  const fill = `coffee-leaf-fill-${id}`;
  const gloss = `coffee-leaf-gloss-${id}`;
  return (
    <svg className={className} viewBox="-6 -46 212 92" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a6b30" />
          <stop offset="0.5" stopColor="#2c4520" />
          <stop offset="1" stopColor="#15240f" />
        </linearGradient>
        <radialGradient id={gloss} cx="0.42" cy="0.32" r="0.5">
          <stop offset="0" stopColor="#f3e5d2" stopOpacity="0.3" />
          <stop offset="1" stopColor="#f3e5d2" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Short stalk */}
      <path d="M-6 4 C -3 2 -1 1 0 0" stroke="#3a2a17" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d={LEAF} fill={`url(#${fill})`} />
      <path d={LEAF} fill={`url(#${gloss})`} />
      <path d="M2 0 C 60 -2 140 -2 196 0" fill="none" stroke="#b9c98a" strokeOpacity="0.45" strokeWidth="1.6" />
      <path d={VEINS} fill="none" stroke="#b9c98a" strokeOpacity="0.25" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}
