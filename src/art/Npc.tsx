export function Npc({ id, size = 86 }: { id: string; size?: number }) {
  return (
    <svg viewBox="0 0 80 80" width={size} height={size} aria-hidden>
      {id === 'flurry' && <Flurry />}
      {id === 'pebble' && <Pebble />}
      {id === 'cap' && <Cap />}
      {id === 'nim' && <Nim />}
      {(id === 'lumen' || !['flurry', 'pebble', 'cap', 'nim'].includes(id)) && <Lumen />}
    </svg>
  )
}

function Lumen() {
  return (
    <g>
      <ellipse cx="40" cy="70" rx="16" ry="4" fill="#d7b48a" opacity="0.35" />
      <ellipse cx="22" cy="40" rx="10" ry="7" fill="#fff4c2" opacity="0.8" transform="rotate(-20 22 40)" />
      <ellipse cx="58" cy="40" rx="10" ry="7" fill="#fff4c2" opacity="0.8" transform="rotate(20 58 40)" />
      <circle cx="40" cy="42" r="22" fill="#ffe9a8" />
      <circle cx="40" cy="48" r="12" fill="#fff6cf" />
      <circle cx="33" cy="40" r="2.2" fill="#5a4636" />
      <circle cx="47" cy="40" r="2.2" fill="#5a4636" />
      <path d="M36 48 q4 4 8 0" stroke="#c4896a" fill="none" strokeWidth="1.5" />
      <circle cx="28" cy="46" r="3" fill="#f4b6c8" opacity="0.7" />
      <circle cx="52" cy="46" r="3" fill="#f4b6c8" opacity="0.7" />
      <path d="M34 22 q6 -10 6 0" stroke="#e2b15a" fill="none" />
      <circle cx="40" cy="14" r="3" fill="#fff" />
    </g>
  )
}

function Flurry() {
  return (
    <g>
      <ellipse cx="40" cy="70" rx="18" ry="4" fill="#b9cbe0" opacity="0.45" />
      <ellipse cx="40" cy="46" rx="24" ry="20" fill="#f7fbff" />
      <ellipse cx="18" cy="50" rx="8" ry="6" fill="#e7f2fb" />
      <ellipse cx="62" cy="50" rx="8" ry="6" fill="#e7f2fb" />
      <circle cx="32" cy="44" r="2" fill="#5c6b7a" />
      <circle cx="48" cy="44" r="2" fill="#5c6b7a" />
      <ellipse cx="40" cy="50" rx="3" ry="2" fill="#f0a0b4" />
      <path d="M28 40 q12 6 24 0 q-4 10 -12 8 q-8 2 -12 -8z" fill="#f48fb1" />
    </g>
  )
}

function Pebble() {
  return (
    <g>
      <ellipse cx="40" cy="70" rx="16" ry="4" fill="#d9c2a0" opacity="0.4" />
      <ellipse cx="40" cy="36" rx="16" ry="12" fill="#f2c9a0" />
      <ellipse cx="40" cy="50" rx="20" ry="16" fill="#e7b48a" />
      <circle cx="33" cy="50" r="2" fill="#5a4636" />
      <circle cx="47" cy="50" r="2" fill="#5a4636" />
      <path d="M36 56 q4 3 8 0" stroke="#8c5a42" fill="none" />
      <path d="M24 58 h-6 M56 58 h6" stroke="#c4896a" strokeWidth="2" />
    </g>
  )
}

function Cap() {
  return (
    <g>
      <ellipse cx="40" cy="70" rx="14" ry="4" fill="#b7c9a4" opacity="0.5" />
      <rect x="32" y="44" width="16" height="20" rx="8" fill="#fff6ea" />
      <ellipse cx="40" cy="36" rx="24" ry="16" fill="#e25b78" />
      <circle cx="30" cy="32" r="3" fill="#fff" />
      <circle cx="44" cy="28" r="2.4" fill="#fff" />
      <circle cx="36" cy="50" r="1.6" fill="#5a4636" />
      <circle cx="46" cy="50" r="1.6" fill="#5a4636" />
      <path d="M30 66 h6 M44 66 h6" stroke="#c4896a" strokeWidth="3" strokeLinecap="round" />
    </g>
  )
}

function Nim() {
  return (
    <g>
      <circle cx="40" cy="42" r="18" fill="#fff4c2" opacity="0.35" />
      <polygon points="40,14 46,34 68,36 50,48 56,68 40,56 24,68 30,48 12,36 34,34" fill="#fff6d4" />
      <circle cx="34" cy="42" r="2" fill="#5a4636" />
      <circle cx="46" cy="42" r="2" fill="#5a4636" />
      <path d="M36 50 q4 4 8 0" stroke="#e2b15a" fill="none" />
    </g>
  )
}
