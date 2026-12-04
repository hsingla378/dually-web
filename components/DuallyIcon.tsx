// Dually's app icon as SVG: the same geometry and colours as scripts/make-icon.swift in the app
// repository (three faders on an indigo-to-teal rounded square), drawn full-bleed.

const faders = [
  { x: 23.5, lit: 57.68, knob: 52.18 },
  { x: 46.5, lit: 32.08, knob: 26.58 },
  { x: 69.5, lit: 46.16, knob: 40.66 },
];

export function DuallyIcon({ size = 32, className, title }: { size?: number; className?: string; title?: string }) {
  const id = `dually-icon-${size}`;
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        <linearGradient id={id} x1=".25" y1=".07" x2=".75" y2=".93">
          <stop offset="0" stopColor="#2b296b" />
          <stop offset="1" stopColor="#0d6b85" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" rx="22.5" fill={`url(#${id})`} />
      {faders.map((f) => (
        <g key={f.x}>
          <rect x={f.x} y="18" width="7" height="64" rx="3.5" fill="#fff" fillOpacity=".18" />
          <rect x={f.x} y={f.lit} width="7" height={82 - f.lit} rx="3.5" fill="#8cf2d9" fillOpacity=".95" />
          <rect x={f.x - 6.5} y={f.knob} width="20" height="11" rx="3.85" fill="#fff" />
        </g>
      ))}
    </svg>
  );
}
