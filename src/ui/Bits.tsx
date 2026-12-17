import { useEffect, useMemo, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { cx } from './cx'

export function Button({
  tone = 'pink',
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'pink' | 'aqua' | 'cream' | 'ghost' }) {
  return <button {...props} className={cx('btn', `btn-${tone}`, className)} />
}

export function Sheet({
  title,
  onClose,
  children,
}: {
  title: string
  onClose: () => void
  children: ReactNode
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="sheet-back" onClick={onClose} role="presentation">
      <div className="sheet" role="dialog" aria-label={title} onClick={(event) => event.stopPropagation()}>
        <div className="sheet-grab" />
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  )
}

export function Chips<T extends string>({
  label,
  value,
  options,
  onChange,
  render,
}: {
  label: string
  value: T
  options: readonly T[]
  onChange: (value: T) => void
  render?: (value: T) => string
}) {
  return (
    <div className="field">
      <span className="label">{label}</span>
      <div className="chips">
        {options.map((option) => (
          <button
            type="button"
            key={option}
            className={option === value ? 'chip on' : 'chip'}
            onClick={() => onChange(option)}
          >
            {render ? render(option) : option}
          </button>
        ))}
      </div>
    </div>
  )
}

export function Hearts({ n }: { n: number }) {
  return (
    <span className="hearts" aria-label={`${n} of 5 hearts`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 20 18" className={i < n ? 'heart on' : 'heart'}>
          <path d="M10 16 C4 11 1 8 1 5 a4 4 0 0 1 7 -2 a4 4 0 0 1 7 2 c0 3 -3 6 -5 11z" />
        </svg>
      ))}
    </span>
  )
}

export function Confetti() {
  const bits = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.35,
        duration: 1.5 + Math.random() * 1.2,
        color: ['#ff8eb3', '#ffe08a', '#8fd4e4', '#fff', '#c9b6ff', '#9be7c4'][i % 6],
        size: 7 + (i % 5) * 2,
        round: i % 3 === 0,
      })),
    [],
  )
  return (
    <div className="confetti" aria-hidden>
      {bits.map((bit) => (
        <i
          key={bit.id}
          style={{
            left: `${bit.left}%`,
            animationDelay: `${bit.delay}s`,
            animationDuration: `${bit.duration}s`,
            background: bit.color,
            width: bit.size,
            height: bit.round ? bit.size : bit.size * 0.55,
            borderRadius: bit.round ? '50%' : '3px',
          }}
        />
      ))}
    </div>
  )
}

export function Toasts({ items }: { items: Array<{ id: string; text: string }> }) {
  if (!items.length) return null
  return (
    <div className="toast-wrap">
      {items.map((item) => (
        <div key={item.id} className="toast" role="status">
          {item.text}
        </div>
      ))}
    </div>
  )
}
