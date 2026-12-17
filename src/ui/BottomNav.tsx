import { useGame } from '../state/GameProvider'
import { useRoute, go } from '../route'
import { cx } from './cx'

const TABS = [
  { path: '/', id: 'explore', label: 'Explore' },
  { path: '/quests', id: 'quests', label: 'Quests' },
  { path: '/boxes', id: 'boxes', label: 'Boxes' },
  { path: '/bag', id: 'bag', label: 'Bag' },
  { path: '/outfits', id: 'outfits', label: 'Outfits' },
  { path: '/fly', id: 'fly', label: 'Fly' },
] as const

export function BottomNav() {
  const route = useRoute()
  const { save } = useGame()
  const open = save.quests.filter((quest) => !quest.completedAt).length
  return (
    <nav className="nav" aria-label="Island">
      {TABS.map((tab) => {
        const active = route.path === tab.path
        const badge = tab.id === 'quests' ? open : tab.id === 'boxes' ? save.boxes.length : 0
        return (
          <button key={tab.id} className={active ? 'active' : ''} data-testid={`nav-${tab.id}`} onClick={() => go(tab.path)}>
            <span className={cx('ico', tab.id)}>
              <NavGlyph id={tab.id} />
              {badge > 0 && <em>{badge > 9 ? '9+' : badge}</em>}
            </span>
            {tab.label}
          </button>
        )
      })}
    </nav>
  )
}

function NavGlyph({ id }: { id: (typeof TABS)[number]['id'] }) {
  if (id === 'quests') {
    return (
      <svg viewBox="0 0 32 32" aria-hidden>
        <rect x="7" y="5" width="18" height="22" rx="4" fill="currentColor" />
        <path d="M11 12 h10 M11 17 h10 M11 22 h6" stroke="#fff" strokeWidth="1.8" />
      </svg>
    )
  }
  if (id === 'boxes') {
    return (
      <svg viewBox="0 0 32 32" aria-hidden>
        <rect x="6" y="14" width="20" height="12" rx="3" fill="currentColor" />
        <path d="M6 16 L16 8 L26 16" fill="currentColor" />
        <path d="M16 8 v18" stroke="#fff" strokeWidth="1.6" />
      </svg>
    )
  }
  if (id === 'bag') {
    return (
      <svg viewBox="0 0 32 32" aria-hidden>
        <rect x="8" y="12" width="16" height="14" rx="4" fill="currentColor" />
        <path d="M12 12 v-2 a4 4 0 0 1 8 0 v2" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
    )
  }
  if (id === 'outfits') {
    return (
      <svg viewBox="0 0 32 32" aria-hidden>
        <path d="M10 12 l6 -4 l6 4 l2 4 -4 1 v9 h-8 v-9 l-4 -1z" fill="currentColor" />
      </svg>
    )
  }
  if (id === 'fly') {
    return (
      <svg viewBox="0 0 32 32" aria-hidden>
        <path d="M16 22 c-4 -4 -8 -4 -12 -2 c4 -6 8 -8 12 -12 c4 4 8 6 12 12 c-4 -2 -8 -2 -12 2z" fill="currentColor" />
        <circle cx="16" cy="18" r="3" fill="#fff" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 32 32" aria-hidden>
      <circle cx="16" cy="16" r="8" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <path d="M16 8 v8 l5 3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}
