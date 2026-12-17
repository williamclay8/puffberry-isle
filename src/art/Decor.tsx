export function DecorGlyph({ id, size = 54 }: { id: string; size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden>
      {id === 'lights' && <Lights />}
      {id === 'cane' && <Cane />}
      {id === 'bush' && <Bush />}
      {id === 'stool' && <Stool />}
      {id === 'shells' && <Shells />}
      {id === 'lantern' && <Lantern />}
      {id === 'snowpal' && <Snowpal />}
      {id === 'blanket' && <Blanket />}
      {id === 'sprout' && <Sprout />}
      {(id === 'holly' || !known(id)) && <HollyDecor />}
    </svg>
  )
}

function known(id: string) {
  return ['lights', 'cane', 'bush', 'stool', 'shells', 'lantern', 'snowpal', 'blanket', 'sprout', 'holly'].includes(id)
}

function HollyDecor() {
  return (
    <g>
      <ellipse cx="22" cy="36" rx="14" ry="7" fill="#3eaa78" transform="rotate(-30 22 36)" />
      <ellipse cx="42" cy="36" rx="14" ry="7" fill="#2f9468" transform="rotate(30 42 36)" />
      <circle cx="32" cy="34" r="6" fill="#e25b78" />
      <circle cx="24" cy="42" r="4" fill="#e25b78" />
      <circle cx="40" cy="42" r="4" fill="#e25b78" />
    </g>
  )
}

function Lights() {
  return (
    <g>
      <path d="M8 18 Q32 8 56 18" fill="none" stroke="#e7c48a" strokeWidth="2" />
      <circle cx="16" cy="28" r="5" fill="#f48fb1" />
      <circle cx="32" cy="24" r="5" fill="#f6d56a" />
      <circle cx="48" cy="28" r="5" fill="#7ec8e3" />
    </g>
  )
}

function Cane() {
  return (
    <g>
      <path d="M40 14 a12 12 0 0 0 -12 12 v26" stroke="#e25b78" strokeWidth="8" fill="none" strokeLinecap="round" />
      <path d="M40 14 a12 12 0 0 0 -12 12 v4" stroke="#fff" strokeWidth="8" fill="none" strokeLinecap="round" />
    </g>
  )
}

function Bush() {
  return (
    <g>
      <ellipse cx="32" cy="40" rx="20" ry="14" fill="#7dcea0" />
      <ellipse cx="20" cy="36" rx="12" ry="10" fill="#68c090" />
      <circle cx="24" cy="30" r="4" fill="#e25b78" />
      <circle cx="36" cy="28" r="4" fill="#f48fb1" />
      <circle cx="42" cy="36" r="3" fill="#e25b78" />
    </g>
  )
}

function Stool() {
  return (
    <g>
      <rect x="28" y="36" width="8" height="16" rx="3" fill="#fff1dc" />
      <ellipse cx="32" cy="30" rx="18" ry="12" fill="#e25b78" />
      <circle cx="24" cy="26" r="3" fill="#fff" />
      <circle cx="36" cy="24" r="2" fill="#fff" />
    </g>
  )
}

function Shells() {
  return (
    <g>
      <path d="M16 40 q8 -16 16 0 q-8 8 -16 0z" fill="#f7c6d8" />
      <ellipse cx="40" cy="42" rx="8" ry="6" fill="#b7e6ea" />
      <ellipse cx="30" cy="48" rx="6" ry="4" fill="#fff" />
    </g>
  )
}

function Lantern() {
  return (
    <g>
      <rect x="22" y="18" width="20" height="28" rx="6" fill="#f6d56a" />
      <rect x="28" y="12" width="8" height="8" rx="2" fill="#e2b15a" />
      <path d="M32 46 v8" stroke="#e2b15a" />
      <circle cx="32" cy="32" r="4" fill="#fff6d4" />
    </g>
  )
}

function Snowpal() {
  return (
    <g>
      <circle cx="32" cy="44" r="12" fill="#f7fbff" />
      <circle cx="32" cy="28" r="9" fill="#fff" />
      <circle cx="29" cy="27" r="1.3" fill="#5c6b7a" />
      <circle cx="35" cy="27" r="1.3" fill="#5c6b7a" />
      <path d="M24 30 q8 4 16 0" fill="#f48fb1" />
    </g>
  )
}

function Blanket() {
  return (
    <g>
      <rect x="10" y="28" width="44" height="22" rx="6" fill="#f7c6d8" />
      <path d="M10 36 h44 M22 28 v22 M42 28 v22" stroke="#fff" strokeWidth="2" />
    </g>
  )
}

function Sprout() {
  return (
    <g>
      <path d="M20 48 h24 l-4 8 h-16z" fill="#e7b089" />
      <path d="M32 48 v-16" stroke="#3eaa78" strokeWidth="2" />
      <ellipse cx="26" cy="30" rx="8" ry="5" fill="#7dcea0" />
      <ellipse cx="38" cy="30" rx="8" ry="5" fill="#68c090" />
      <circle cx="32" cy="22" r="4" fill="#f48fb1" />
    </g>
  )
}

export function ChestArt({ tier, open }: { tier: 'sprig' | 'bloom' | 'pearl'; open?: boolean }) {
  const lid = tier === 'pearl' ? '#e7d4ff' : tier === 'bloom' ? '#f7c6d8' : '#c8f0d8'
  const body = tier === 'pearl' ? '#c9b6f2' : tier === 'bloom' ? '#f48fb1' : '#8fd9b0'
  return (
    <svg viewBox="0 0 80 70" className={open ? 'chest is-open' : 'chest'} aria-hidden>
      <ellipse cx="40" cy="64" rx="24" ry="4" fill="#e7c4d2" opacity="0.45" />
      <g className="chest-lid">
        <path d="M14 32 V24 a12 12 0 0 1 12 -12 h28 a12 12 0 0 1 12 12 v8z" fill={lid} />
        <rect x="36" y="16" width="8" height="16" rx="2" fill="#f6d56a" />
      </g>
      <rect x="12" y="32" width="56" height="26" rx="8" fill={body} />
      <rect x="36" y="32" width="8" height="18" fill="#f6d56a" />
      <circle cx="40" cy="48" r="4" fill="#fff6d4" />
    </svg>
  )
}

export function PlantArt({ stage }: { stage: number }) {
  const grow = Math.max(0, Math.min(4, stage))
  return (
    <svg viewBox="0 0 160 180" className="plant" aria-hidden>
      <ellipse cx="80" cy="168" rx="46" ry="8" fill="#e7c4d2" opacity="0.35" />
      <path d="M48 120 h64 l-8 36 h-48z" fill="#e7b089" />
      <path d="M52 120 h56 l-2 8 h-52z" fill="#c4896a" />
      <ellipse cx="80" cy="118" rx="34" ry="8" fill="#8c5a42" />
      {grow >= 1 && <path d="M80 118 v-28" stroke="#3eaa78" strokeWidth="4" strokeLinecap="round" />}
      {grow >= 2 && <ellipse cx="64" cy="92" rx="16" ry="9" fill="#7dcea0" />}
      {grow >= 3 && <ellipse cx="98" cy="84" rx="16" ry="9" fill="#68c090" />}
      {grow >= 4 && (
        <g>
          <circle cx="80" cy="62" r="14" fill="#f7c6d8" />
          <circle cx="80" cy="62" r="6" fill="#f6d56a" />
        </g>
      )}
      {grow === 0 && <ellipse cx="80" cy="112" rx="6" ry="4" fill="#c9a06a" />}
    </svg>
  )
}
