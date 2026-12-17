export function MiniIsle({ id }: { id: string }) {
  if (id === 'snowdrop') {
    return (
      <svg viewBox="0 0 64 64" className="mini-isle" aria-hidden>
        <rect width="64" height="64" rx="16" fill="#cfe6ff" />
        <circle cx="48" cy="16" r="7" fill="#fff6c8" />
        <path d="M0 42 Q30 30 64 44 V64 H0 Z" fill="#f7fbff" />
        <path d="M24 38 L32 28 L40 38 V50 H24 Z" fill="#f4b7cc" />
        <rect x="29" y="42" width="6" height="8" rx="1" fill="#7ec8c6" />
      </svg>
    )
  }
  if (id === 'tideglass') {
    return (
      <svg viewBox="0 0 64 64" className="mini-isle" aria-hidden>
        <rect width="64" height="64" rx="16" fill="#9fe4f2" />
        <path d="M0 40 Q32 32 64 42 V64 H0 Z" fill="#ffe3b0" />
        <path d="M0 50 Q32 44 64 52 V64 H0 Z" fill="#7fd0e4" />
        <path d="M16 40 C16 28 28 22 28 40" fill="#7dce7a" />
        <rect x="26" y="28" width="3" height="14" fill="#e7c39a" />
      </svg>
    )
  }
  if (id === 'mossbutton') {
    return (
      <svg viewBox="0 0 64 64" className="mini-isle" aria-hidden>
        <rect width="64" height="64" rx="16" fill="#d7f0c4" />
        <ellipse cx="22" cy="40" rx="12" ry="6" fill="#8d5a46" />
        <ellipse cx="22" cy="34" rx="14" ry="10" fill="#f07aa8" />
        <circle cx="17" cy="32" r="2" fill="#fff6ee" />
        <circle cx="24" cy="30" r="2" fill="#fff6ee" />
        <ellipse cx="44" cy="46" rx="10" ry="5" fill="#8d5a46" />
        <ellipse cx="44" cy="40" rx="12" ry="8" fill="#f2c14e" />
      </svg>
    )
  }
  if (id === 'lantern') {
    return (
      <svg viewBox="0 0 64 64" className="mini-isle" aria-hidden>
        <rect width="64" height="64" rx="16" fill="#2a2458" />
        <circle cx="16" cy="18" r="1.2" fill="#fff6d4" />
        <circle cx="30" cy="12" r="1" fill="#fff6d4" />
        <circle cx="48" cy="20" r="1.2" fill="#fff6d4" />
        <path d="M20 28 V18" stroke="#f6d56a" strokeWidth="1.4" />
        <rect x="14" y="28" width="12" height="14" rx="3" fill="#f6d56a" />
        <path d="M46 36 V24" stroke="#f6d56a" strokeWidth="1.4" />
        <rect x="40" y="36" width="12" height="14" rx="3" fill="#ffe9a8" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 64 64" className="mini-isle" aria-hidden>
      <rect width="64" height="64" rx="16" fill="#c9e8ff" />
      <circle cx="46" cy="16" r="7" fill="#ffe28a" />
      <path d="M0 40 Q32 28 64 42 V64 H0 Z" fill="#b7e6a4" />
      <circle cx="16" cy="36" r="8" fill="#f7b7d0" />
      <rect x="14.5" y="36" width="3" height="10" fill="#e7c39a" />
      <path d="M36 38 L44 28 L52 38 V50 H36 Z" fill="#f4a0c0" />
      <rect x="42" y="42" width="5" height="8" rx="1" fill="#7ec8c6" />
    </svg>
  )
}
