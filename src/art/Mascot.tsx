import { useId } from 'react'
import { ACCENTS, FURS, type MascotLook, type Wearing } from '../game/types'

export function Mascot({
  look,
  wearing,
  size = 180,
  className,
}: {
  look: MascotLook
  wearing?: Wearing
  size?: number
  className?: string
}) {
  const gid = useId().replace(/:/g, '')
  const fur = FURS.find((item) => item.id === look.fur) ?? FURS[0]
  const accent = ACCENTS.find((item) => item.id === look.accent) ?? ACCENTS[0]
  const hat = wearing?.hat
  const top = wearing?.top
  const neck = wearing?.neck
  const held = wearing?.held
  const showCharm = !hat || look.charm === 'scarf'
  return (
    <svg
      className={className}
      viewBox="0 0 200 220"
      width={size}
      height={Math.round(size * 1.1)}
      role="img"
      aria-label={`${look.name} the puffpup`}
    >
      <defs>
        <linearGradient id={`${gid}-fur`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="22%" stopColor={fur.body} />
          <stop offset="100%" stopColor={fur.shade} />
        </linearGradient>
        <radialGradient id={`${gid}-gloss`} cx="32%" cy="28%" r="65%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="55%" stopColor="#ffffff" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="206" rx="46" ry="8" fill="#c9a0b4" opacity="0.25" />
      <g className="pup-tail">
        <circle cx="162" cy="146" r="16" fill={fur.body} />
        <circle cx="148" cy="154" r="12" fill={fur.body} />
        <circle cx="170" cy="156" r="11" fill={fur.shade} />
        <ellipse cx="156" cy="142" rx="7" ry="5" fill="#fff" opacity="0.55" />
      </g>
      <CloudEar x={46} y={92} flip fur={fur.body} inner={accent.color} shade={fur.shade} />
      <CloudEar x={154} y={90} fur={fur.body} inner={accent.color} shade={fur.shade} />
      {top === 'prince-cape' && <ellipse cx="100" cy="142" rx="78" ry="48" fill="#c9b6f2" />}
      <ellipse cx="100" cy="128" rx="64" ry="58" fill={`url(#${gid}-fur)`} />
      <ellipse cx="100" cy="148" rx="40" ry="32" fill={fur.belly} opacity="0.78" />
      <ellipse cx="76" cy="104" rx="24" ry="14" fill={`url(#${gid}-gloss)`} />
      {top === 'cloud-vest' && (
        <g>
          <path d="M78 132 h44 v36 a16 16 0 0 1 -16 14 h-12 a16 16 0 0 1 -16 -14z" fill="#fffaf4" stroke="#f0d7c4" />
          <path d="M70 126 q14 -8 22 6" fill="none" stroke="#e7b089" strokeWidth="4" />
          <circle cx="92" cy="150" r="3" fill="#e7b089" />
          <circle cx="92" cy="162" r="3" fill="#e7b089" />
        </g>
      )}
      {top === 'sailor-top' && (
        <g>
          <path d="M62 126 q38 -20 76 0 v28 q-38 24 -76 0z" fill="#3d8ea8" />
          <path d="M78 124 l22 16 l22 -16" fill="none" stroke="#fff" strokeWidth="5" />
          <path d="M66 140 h68" stroke="#fff" strokeWidth="4" opacity="0.85" />
        </g>
      )}
      {top === 'lulla-pj' && (
        <g>
          <ellipse cx="100" cy="150" rx="36" ry="28" fill="#d9ccf8" />
          <path d="M100 140 a8 8 0 1 0 8 12 a6 6 0 1 1 -8 -12z" fill="#f6e27a" />
        </g>
      )}
      {top === 'market-apron' && (
        <g>
          <path d="M80 128 h40 v40 a14 14 0 0 1 -14 12 h-12 a14 14 0 0 1 -14 -12z" fill="#fffaf4" />
          <rect x="90" y="146" width="20" height="14" rx="4" fill="#f7d3e0" />
          <path d="M84 128 q-10 -16 6 -18" fill="none" stroke="#f0b7c8" strokeWidth="3" />
          <path d="M116 128 q10 -16 -6 -18" fill="none" stroke="#f0b7c8" strokeWidth="3" />
        </g>
      )}
      {top === 'snow-coat' && (
        <g>
          <path d="M64 124 q36 -16 72 0 v40 q-36 20 -72 0z" fill="#d7ecf8" />
          <path d="M78 124 q22 10 44 0" fill="none" stroke="#fff" strokeWidth="6" />
          <circle cx="100" cy="146" r="3" fill="#fff" />
          <circle cx="100" cy="158" r="3" fill="#fff" />
        </g>
      )}
      {top === 'prince-cape' && <circle cx="100" cy="126" r="6" fill="#f6c453" />}
      <ellipse cx="72" cy="180" rx="18" ry="12" fill={fur.body} />
      <ellipse cx="128" cy="180" rx="18" ry="12" fill={fur.body} />
      <ellipse cx="72" cy="176" rx="8" ry="4" fill="#fff" opacity="0.45" />
      <ellipse cx="80" cy="124" rx="7.5" ry="8.5" fill="#3c2a36" />
      <ellipse cx="120" cy="124" rx="7.5" ry="8.5" fill="#3c2a36" />
      <ellipse cx="82" cy="121" rx="2.4" ry="3" fill="#fff" />
      <ellipse cx="122" cy="121" rx="2.4" ry="3" fill="#fff" />
      <ellipse className="pup-lid" cx="80" cy="124" rx="8.4" ry="9" fill={fur.body} />
      <ellipse className="pup-lid" cx="120" cy="124" rx="8.4" ry="9" fill={fur.body} />
      <ellipse cx="100" cy="140" rx="14" ry="10" fill={fur.belly} />
      <ellipse cx="100" cy="138" rx="5" ry="3.6" fill={accent.deep} />
      <path d="M92 146 q8 8 16 0" fill="none" stroke={accent.deep} strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="68" cy="138" rx="8" ry="5" fill={accent.color} opacity="0.45" />
      <ellipse cx="132" cy="138" rx="8" ry="5" fill={accent.color} opacity="0.45" />
      {neck === 'cloud-scarf' && <path d="M74 150 q26 16 52 0 q-8 18 -26 18 q-18 0 -26 -18z" fill="#f4a0bd" />}
      {neck === 'sailor-tie' && <path d="M100 132 l14 22 l-14 8 l-14 -8z" fill="#e25b78" />}
      {neck === 'prince-brooch' && <Star x={100} y={136} r={7} fill="#f6c453" />}
      {neck === 'lulla-locket' && (
        <g>
          <path d="M86 128 q14 8 28 0" fill="none" stroke="#f6c453" strokeWidth="2" />
          <ellipse cx="100" cy="142" rx="6" ry="8" fill="#f6e7a8" stroke="#e2c56a" />
        </g>
      )}
      {neck === 'market-pin' && <circle cx="112" cy="136" r="6" fill="#e25b78" />}
      {neck === 'snow-holly' && <Holly x={108} y={140} />}
      {showCharm && look.charm === 'holly' && !hat && <Holly x={78} y={86} />}
      {showCharm && look.charm === 'bow' && !hat && <Bow x={132} y={92} />}
      {showCharm && look.charm === 'star' && !hat && <Star x={70} y={84} r={8} fill="#f6c453" />}
      {(look.charm === 'scarf' && !neck) || neck === undefined ? null : null}
      {showCharm && look.charm === 'scarf' && !neck && (
        <path d="M72 154 q28 18 56 0 q-10 16 -28 16 q-18 0 -28 -16z" fill={accent.color} />
      )}
      {/* charm sits beside the ears unless a hat already crowns the pup */}
      {hat === 'cloud-cap' && (
        <g>
          <path d="M64 92 Q100 48 136 92" fill="#67c0dc" />
          <ellipse cx="100" cy="92" rx="40" ry="12" fill="#8fd4ea" />
          <circle cx="124" cy="70" r="7" fill="#fff" />
          <path d="M118 70 h12" stroke="#e57a9a" strokeWidth="2" />
        </g>
      )}
      {hat === 'sailor-cap' && (
        <g>
          <path d="M70 90 Q100 52 130 90" fill="#fff" />
          <ellipse cx="100" cy="92" rx="42" ry="11" fill="#2f6f86" />
          <rect x="92" y="74" width="16" height="8" rx="2" fill="#2f6f86" />
        </g>
      )}
      {hat === 'prince-crown' && (
        <g>
          <path d="M68 92 L80 64 L92 88 L100 52 L108 88 L120 64 L132 92 Z" fill="#f6c453" />
          <circle cx="100" cy="52" r="4" fill="#e57a9a" />
          <circle cx="80" cy="66" r="3" fill="#7ec8e3" />
          <circle cx="120" cy="66" r="3" fill="#7ec8e3" />
        </g>
      )}
      {hat === 'lulla-cap' && (
        <g>
          <path d="M68 98 Q96 36 150 78 Q164 86 158 100" fill="#cbbaf3" />
          <circle cx="160" cy="100" r="9" fill="#fff" />
        </g>
      )}
      {hat === 'market-beret' && (
        <g transform="rotate(-14 108 78)">
          <ellipse cx="108" cy="78" rx="36" ry="16" fill="#d4657a" />
          <circle cx="132" cy="70" r="5" fill="#7dcea0" />
        </g>
      )}
      {hat === 'snow-muffs' && (
        <g>
          <path d="M68 86 Q100 70 132 86" stroke="#f7fbff" strokeWidth="6" fill="none" />
          <circle cx="66" cy="90" r="13" fill="#fff" stroke="#d5e6f4" />
          <circle cx="134" cy="90" r="13" fill="#fff" stroke="#d5e6f4" />
          <circle cx="100" cy="72" r="6" fill="#e57a9a" />
        </g>
      )}
      {held === 'cloud-mail' && <Envelope x={150} y={168} />}
      {held === 'prince-wand' && (
        <g>
          <path d="M146 150 l28 -36" stroke="#e7c48a" strokeWidth="3" />
          <Star x={176} y={110} r={8} fill="#f6c453" />
        </g>
      )}
      {held === 'sailor-anchor' && <Anchor x={156} y={164} />}
      {held === 'lulla-plush' && <Plush x={154} y={166} />}
      {held === 'market-basket' && <Basket x={150} y={162} />}
      {held === 'snow-mug' && <Mug x={150} y={160} />}
    </svg>
  )
}

function CloudEar({
  x,
  y,
  flip,
  fur,
  inner,
  shade,
}: {
  x: number
  y: number
  flip?: boolean
  fur: string
  inner: string
  shade: string
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <ellipse cx="0" cy="8" rx="20" ry="26" fill={fur} />
      <ellipse cx="-14" cy="2" rx="13" ry="15" fill={fur} />
      <ellipse cx="12" cy="-4" rx="12" ry="14" fill={shade} />
      <ellipse cx="-2" cy="10" rx="9" ry="14" fill={inner} opacity="0.8" />
    </g>
  )
}

function Star({ x, y, r, fill }: { x: number; y: number; r: number; fill: string }) {
  const points = Array.from({ length: 5 }, (_, i) => {
    const outer = -Math.PI / 2 + (i * 2 * Math.PI) / 5
    const inner = outer + Math.PI / 5
    return `${x + Math.cos(outer) * r},${y + Math.sin(outer) * r} ${x + Math.cos(inner) * r * 0.45},${y + Math.sin(inner) * r * 0.45}`
  }).join(' ')
  return <polygon points={points} fill={fill} />
}

function Holly({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="-7" cy="0" rx="8" ry="4" fill="#3eaa78" transform="rotate(-30 -7 0)" />
      <ellipse cx="7" cy="0" rx="8" ry="4" fill="#2f9468" transform="rotate(30 7 0)" />
      <circle cx="0" cy="2" r="3.2" fill="#e25b78" />
      <circle cx="-4" cy="6" r="2.4" fill="#e25b78" />
    </g>
  )
}

function Bow({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="-8" cy="0" rx="8" ry="6" fill="#f48fb1" />
      <ellipse cx="8" cy="0" rx="8" ry="6" fill="#f48fb1" />
      <circle cx="0" cy="0" r="3.5" fill="#e25b78" />
    </g>
  )
}

function Envelope({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="0" y="0" width="28" height="20" rx="3" fill="#fff" stroke="#f0c2d2" />
      <path d="M1 2 L14 12 L27 2" fill="none" stroke="#f4a0bd" strokeWidth="1.6" />
    </g>
  )
}

function Anchor({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill="none" stroke="#e2b15a" strokeWidth="2.4" strokeLinecap="round">
      <circle cx="12" cy="4" r="3" />
      <path d="M12 7 v16" />
      <path d="M5 14 h14" />
      <path d="M12 23 q-8 0 -8 -8" />
      <path d="M12 23 q8 0 8 -8" />
    </g>
  )
}

function Plush({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx="12" cy="12" r="12" fill="#fff4d2" />
      <circle cx="4" cy="6" r="5" fill="#fff4d2" />
      <circle cx="20" cy="6" r="5" fill="#fff4d2" />
      <circle cx="8" cy="12" r="1.4" fill="#3c2a36" />
      <circle cx="16" cy="12" r="1.4" fill="#3c2a36" />
    </g>
  )
}

function Basket({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M4 10 h24 v12 a8 8 0 0 1 -8 6 h-8 a8 8 0 0 1 -8 -6z" fill="#e7b089" />
      <path d="M8 10 q8 -12 16 0" fill="none" stroke="#c4896a" strokeWidth="2" />
      <circle cx="14" cy="8" r="4" fill="#e25b78" />
    </g>
  )
}

function Mug({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="2" y="8" width="22" height="18" rx="6" fill="#fff" stroke="#e7c4d2" />
      <path d="M24 12 h4 a6 6 0 0 1 0 12 h-4" fill="none" stroke="#e7c4d2" strokeWidth="2" />
      <path d="M8 6 q2 -4 0 -6" stroke="#c9d6de" strokeWidth="1.4" fill="none" />
      <path d="M14 5 q2 -4 0 -6" stroke="#c9d6de" strokeWidth="1.4" fill="none" />
    </g>
  )
}
