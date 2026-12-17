import { useId, useMemo } from 'react'
import type { Phase } from '../game/time'

interface Pal {
  sky: [string, string, string]
  hill: string
  hill2: string
  ground: string
  path: string
  leaf: string
  leaf2: string
  roof: string
  wall: string
  door: string
  trunk: string
  sea?: string
}

function palette(island: string, phase: Phase): Pal {
  const night = phase === 'night' || island === 'lantern'
  if (island === 'snowdrop') {
    return {
      sky: night ? ['#24365f', '#4d6494', '#d7e4f8'] : ['#d5ecff', '#eef6ff', '#fff'],
      hill: '#e7f1fb',
      hill2: '#f7fbff',
      ground: '#f4f8ff',
      path: '#e4eef8',
      leaf: '#d5e7f6',
      leaf2: '#ffffff',
      roof: '#f7c6d8',
      wall: '#fff',
      door: '#7ec8c8',
      trunk: '#c9b39a',
    }
  }
  if (island === 'tideglass') {
    return {
      sky: night ? ['#16324a', '#3d6d86', '#f2d7b5'] : ['#8fdfff', '#d9f6ff', '#fff3d2'],
      hill: '#b7e6c8',
      hill2: '#d8f3c8',
      ground: '#ffe3b8',
      path: '#fff0d2',
      leaf: '#67b96a',
      leaf2: '#8fd48a',
      roof: '#f2c98a',
      wall: '#fff8ee',
      door: '#5eb0c8',
      trunk: '#c48a62',
      sea: night ? '#1d4d66' : '#7fd4ea',
    }
  }
  if (island === 'mossbutton') {
    return {
      sky: night ? ['#243528', '#4d6a58', '#e7c4de'] : ['#d7f3e4', '#e7f8d8', '#f8e4f2'],
      hill: '#b7d9a4',
      hill2: '#d3ecc0',
      ground: '#c6e6b0',
      path: '#ead8b4',
      leaf: '#e25b78',
      leaf2: '#f7d2c4',
      roof: '#9ccc8a',
      wall: '#fff6ea',
      door: '#d98b9a',
      trunk: '#fff1dc',
    }
  }
  if (island === 'lantern') {
    return {
      sky: ['#141433', '#2a2158', '#4d3d78'],
      hill: '#2a2348',
      hill2: '#3a315c',
      ground: '#322a52',
      path: '#4a416c',
      leaf: '#6d5b92',
      leaf2: '#f6d56a',
      roof: '#3d4d8a',
      wall: '#2a2348',
      door: '#f6d56a',
      trunk: '#6d5b92',
    }
  }
  if (night) {
    return {
      sky: ['#241f58', '#3d4d86', '#6d5c92'],
      hill: '#d7e8b4',
      hill2: '#f0c6da',
      ground: '#b7d99a',
      path: '#f0d7b0',
      leaf: '#f3b7d8',
      leaf2: '#e7a8cc',
      roof: '#f09ab8',
      wall: '#fff6ee',
      door: '#7fd0cf',
      trunk: '#e7c39a',
    }
  }
  if (phase === 'dusk') {
    return {
      sky: ['#f7b7a3', '#f8d2e8', '#c9e7f8'],
      hill: '#f0c2d4',
      hill2: '#d7e8b8',
      ground: '#d5f0bc',
      path: '#f6e2c4',
      leaf: '#f3b7d4',
      leaf2: '#f7cfe4',
      roof: '#f4a0c0',
      wall: '#fff8f2',
      door: '#7fd0cf',
      trunk: '#e7c39a',
    }
  }
  if (phase === 'dawn') {
    return {
      sky: ['#f8d7c4', '#fde7f2', '#c7ecf8'],
      hill: '#f3c9da',
      hill2: '#d9eebc',
      ground: '#d8f3c4',
      path: '#f6e4c8',
      leaf: '#f6c0da',
      leaf2: '#f8d5e6',
      roof: '#f4a8c8',
      wall: '#fff8f2',
      door: '#7fd0cf',
      trunk: '#e7c39a',
    }
  }
  return {
    sky: ['#9ee7f6', '#d9f7fb', '#ffe4f1'],
    hill: '#d7f0b8',
    hill2: '#f3c6dd',
    ground: '#c9efb4',
    path: '#f6e2c2',
    leaf: '#f3b7d8',
    leaf2: '#f7c6e0',
    roof: '#f4a0c0',
    wall: '#fff6ee',
    door: '#7fd0cf',
    trunk: '#e7c39a',
  }
}

export function IslandScene({ islandId, phase, winter }: { islandId: string; phase: Phase; winter: boolean }) {
  const gid = useId().replace(/:/g, '')
  const pal = palette(islandId, phase)
  const night = phase === 'night' || islandId === 'lantern'
  const flakes = useMemo(
    () =>
      Array.from({ length: islandId === 'snowdrop' ? 18 : 12 }, (_, i) => ({
        id: i,
        left: (i * 17) % 100,
        delay: (i * 0.7) % 6,
        duration: 8 + (i % 5),
        size: 4 + (i % 4),
      })),
    [islandId],
  )
  return (
    <div className="island-art">
      <svg viewBox="0 0 390 560" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Island">
        <defs>
          <linearGradient id={`${gid}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={pal.sky[0]} />
            <stop offset="55%" stopColor={pal.sky[1]} />
            <stop offset="100%" stopColor={pal.sky[2]} />
          </linearGradient>
        </defs>
        <rect width="390" height="560" fill={`url(#${gid}-sky)`} />
        {night && <Stars />}
        {night ? (
          <g>
            <mask id={`${gid}-moon`} maskUnits="userSpaceOnUse">
              <rect width="390" height="560" fill="black" />
              <circle cx="312" cy="84" r="22" fill="white" />
              <circle cx="326" cy="76" r="18" fill="black" />
            </mask>
            <circle cx="312" cy="84" r="22" fill="#fff6d4" mask={`url(#${gid}-moon)`} />
          </g>
        ) : (
          <Sun dusk={phase === 'dusk'} />
        )}
        <g className="cloud">
          <Cloud cx={70} cy={88} />
          <Cloud cx={250} cy={70} scale={0.8} />
        </g>
        {pal.sea && (
          <g>
            <rect x="0" y="300" width="390" height="70" fill={pal.sea} />
            <path d="M0 312 q20 8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" fill="none" stroke="#fff" strokeOpacity="0.45" />
          </g>
        )}
        <ellipse cx="90" cy="340" rx="150" ry="70" fill={pal.hill} />
        <ellipse cx="300" cy="350" rx="160" ry="78" fill={pal.hill2} />
        <ellipse cx="195" cy="500" rx="250" ry="120" fill={pal.ground} />
        <path d="M30 500 Q180 455 370 530" stroke={pal.path} strokeWidth="64" fill="none" strokeLinecap="round" />
        {islandId === 'tideglass' ? (
          <>
            <Palm x={70} y={300} />
            <Palm x={320} y={310} flip />
          </>
        ) : islandId === 'mossbutton' ? (
          <>
            <Mushroom x={70} y={300} cap="#e25b78" />
            <Mushroom x={300} y={280} cap="#f3c6dd" scale={0.8} />
            <Mushroom x={40} y={360} cap="#f6d56a" scale={0.55} />
          </>
        ) : islandId === 'lantern' ? (
          <>
            <FloatRock x={60} y={250} />
            <FloatRock x={300} y={220} />
            <LanternHang x={120} y={180} />
            <LanternHang x={250} y={160} />
            <LanternHang x={190} y={210} />
          </>
        ) : (
          <>
            <CandyTree x={58} y={300} a={pal.leaf} b={pal.leaf2} trunk={pal.trunk} />
            <CandyTree x={330} y={292} a={pal.leaf2} b={pal.leaf} trunk={pal.trunk} scale={0.9} />
            {winter && <HolidayTree x={112} y={318} />}
          </>
        )}
        {islandId !== 'lantern' && (
          <Cottage
            x={148}
            y={250}
            roof={pal.roof}
            wall={pal.wall}
            door={pal.door}
            winter={winter && islandId !== 'tideglass'}
            glow={night || phase === 'dusk'}
            snow={islandId === 'snowdrop'}
          />
        )}
        {islandId === 'lantern' && <Gazebo x={150} y={300} />}
        {islandId === 'snowdrop' && <SnowDrift />}
        {islandId !== 'snowdrop' && islandId !== 'lantern' && <Flowers sand={islandId === 'tideglass'} />}
        {winter && islandId === 'cove' && <Mailbox x={292} y={390} />}
        <ellipse cx="196" cy="500" rx="70" ry="10" fill="#ffffff" opacity="0.18" />
      </svg>
      {winter && (
        <div className="snow" aria-hidden>
          {flakes.map((flake) => (
            <i
              key={flake.id}
              style={{
                left: `${flake.left}%`,
                animationDelay: `${flake.delay}s`,
                animationDuration: `${flake.duration}s`,
                width: flake.size,
                height: flake.size,
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function Cloud({ cx, cy, scale = 1 }: { cx: number; cy: number; scale?: number }) {
  return (
    <g transform={`translate(${cx} ${cy}) scale(${scale})`} fill="#fff" opacity="0.9">
      <ellipse cx="0" cy="0" rx="28" ry="16" />
      <ellipse cx="22" cy="6" rx="20" ry="12" />
      <ellipse cx="-20" cy="8" rx="16" ry="10" />
    </g>
  )
}

function Sun({ dusk }: { dusk: boolean }) {
  return (
    <g>
      <circle cx="312" cy="92" r="34" fill={dusk ? '#ffd0b0' : '#fff6c8'} opacity="0.55" />
      <circle cx="312" cy="92" r="22" fill={dusk ? '#ffb48a' : '#ffe28a'} />
    </g>
  )
}

function Stars() {
  const dots = [
    [40, 40],
    [80, 70],
    [140, 36],
    [200, 64],
    [250, 30],
    [40, 120],
    [360, 150],
    [180, 100],
  ]
  return (
    <g fill="#fff6d4">
      {dots.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={x % 3 === 0 ? 1.8 : 1.2} />
      ))}
    </g>
  )
}

function CandyTree({
  x,
  y,
  a,
  b,
  trunk,
  scale = 1,
}: {
  x: number
  y: number
  a: string
  b: string
  trunk: string
  scale?: number
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="-7" y="20" width="14" height="48" rx="6" fill={trunk} />
      <ellipse cx="-22" cy="12" rx="30" ry="24" fill={b} />
      <ellipse cx="22" cy="16" rx="28" ry="22" fill={a} />
      <ellipse cx="0" cy="-12" rx="34" ry="28" fill={a} />
      <ellipse cx="-10" cy="-22" rx="14" ry="8" fill="#fff" opacity="0.35" />
    </g>
  )
}

function HolidayTree({ x, y }: { x: number; y: number }) {
  const bulbs: Array<[number, number, string]> = [
    [-8, 8, '#f48fb1'],
    [10, 16, '#fff'],
    [-2, 28, '#f6d56a'],
    [12, 36, '#7ec8e3'],
  ]
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-6" y="48" width="12" height="18" rx="3" fill="#c48a62" />
      <polygon points="0,-34 40,52 -40,52" fill="#7dcea0" />
      <polygon points="0,-6 30,52 -30,52" fill="#68c090" />
      <polygon points="-8,-40 8,-40 0,-52" fill="#f6d56a" />
      {bulbs.map(([bx, by, fill]) => (
        <circle key={`${bx}-${by}`} cx={bx} cy={by} r="4" fill={fill} />
      ))}
    </g>
  )
}

function Cottage({
  x,
  y,
  roof,
  wall,
  door,
  winter,
  glow,
  snow,
}: {
  x: number
  y: number
  roof: string
  wall: string
  door: string
  winter: boolean
  glow: boolean
  snow: boolean
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="78" y="-8" width="16" height="28" rx="4" fill="#f0b7c8" />
      <ellipse cx="86" cy="-8" rx="8" ry="5" fill="#e7eef2" opacity={snow ? 1 : 0} />
      <ellipse cx="70" cy="36" rx="78" ry="48" fill={roof} />
      {snow && <ellipse cx="70" cy="18" rx="60" ry="18" fill="#fff" opacity="0.85" />}
      <ellipse cx="46" cy="18" rx="26" ry="12" fill="#fff" opacity="0.28" />
      <rect x="24" y="40" width="96" height="74" rx="20" fill={wall} />
      <rect x="28" y="52" width="18" height="18" rx="5" fill={glow ? '#ffe1a8' : '#d7f1f6'} />
      <rect x="98" y="52" width="16" height="16" rx="4" fill={glow ? '#ffe1a8' : '#d7f1f6'} />
      <rect x="54" y="62" width="36" height="52" rx="14" fill={door} />
      <path d="M72 78 c8 6 8 14 0 20 c-8 -6 -8 -14 0 -20" fill="#fff" />
      <circle cx="82" cy="98" r="3" fill="#f6d56a" />
      {winter && <LightsAlong />}
      <g transform="translate(-46 78)">
        <rect x="0" y="0" width="8" height="22" rx="2" fill="#fff" />
        <rect x="16" y="0" width="8" height="22" rx="2" fill="#fff" />
        <rect x="32" y="0" width="8" height="22" rx="2" fill="#fff" />
      </g>
    </g>
  )
}

function LightsAlong() {
  const bulbs = [20, 40, 60, 80, 100, 120]
  return (
    <g>
      <path d="M16 34 Q70 8 132 36" fill="none" stroke="#e7c48a" strokeWidth="1.5" />
      {bulbs.map((bx, i) => (
        <circle key={bx} cx={bx} cy={28 + (i % 2) * 6} r="3.2" fill={i % 2 ? '#f48fb1' : '#fff6c8'} />
      ))}
    </g>
  )
}

function Flowers({ sand }: { sand: boolean }) {
  const spots = sand
    ? [
        [40, 470, '#fff'],
        [80, 490, '#f7c6d8'],
        [300, 480, '#fff'],
        [340, 500, '#b7e6ea'],
      ]
    : [
        [36, 470, '#fff'],
        [70, 492, '#f7c6d8'],
        [300, 468, '#fff'],
        [336, 496, '#f48fb1'],
        [250, 500, '#fff'],
      ]
  return (
    <g>
      {spots.map(([x, y, fill]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <circle cx="0" cy="0" r="7" fill={fill as string} />
          <circle cx="0" cy="0" r="2.4" fill="#f6d56a" />
        </g>
      ))}
    </g>
  )
}

function Mailbox({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="8" y="10" width="6" height="36" rx="2" fill="#c48a62" />
      <rect x="-8" y="0" width="36" height="22" rx="8" fill="#f48fb1" />
      <rect x="-2" y="6" width="20" height="10" rx="3" fill="#fff" />
    </g>
  )
}

function Palm({ x, y, flip }: { x: number; y: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <path d="M0 80 Q10 40 6 0" stroke="#c48a62" strokeWidth="8" fill="none" />
      <ellipse cx="-20" cy="6" rx="28" ry="8" fill="#67b96a" transform="rotate(-20 -20 6)" />
      <ellipse cx="16" cy="2" rx="28" ry="8" fill="#8fd48a" transform="rotate(24 16 2)" />
      <ellipse cx="0" cy="-6" rx="22" ry="8" fill="#67b96a" transform="rotate(-70 0 -6)" />
    </g>
  )
}

function Mushroom({ x, y, cap, scale = 1 }: { x: number; y: number; cap: string; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="-10" y="10" width="20" height="40" rx="8" fill="#fff6ea" />
      <ellipse cx="0" cy="8" rx="36" ry="22" fill={cap} />
      <circle cx="-12" cy="2" r="4" fill="#fff" />
      <circle cx="8" cy="-2" r="3" fill="#fff" />
    </g>
  )
}

function SnowDrift() {
  return (
    <g fill="#fff">
      <ellipse cx="40" cy="470" rx="30" ry="10" />
      <ellipse cx="340" cy="490" rx="36" ry="12" />
      <circle cx="60" cy="430" r="10" />
      <circle cx="72" cy="424" r="7" />
    </g>
  )
}

function FloatRock({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="20" rx="40" ry="16" fill="#3a315c" />
      <ellipse cx="0" cy="10" rx="34" ry="18" fill="#6d5b92" />
      <ellipse cx="-8" cy="4" rx="12" ry="6" fill="#fff" opacity="0.15" />
    </g>
  )
}

function LanternHang({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0 v10" stroke="#e2b15a" />
      <rect x="-8" y="10" width="16" height="20" rx="4" fill="#f6d56a" />
      <circle cx="0" cy="20" r="3" fill="#fff6d4" />
    </g>
  )
}

function Gazebo({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <polygon points="70,10 130,70 10,70" fill="#3d4d8a" />
      <rect x="28" y="70" width="8" height="40" fill="#6d5b92" />
      <rect x="104" y="70" width="8" height="40" fill="#6d5b92" />
      <rect x="24" y="108" width="92" height="8" rx="3" fill="#4a416c" />
    </g>
  )
}
