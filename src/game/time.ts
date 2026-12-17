export type Phase = 'night' | 'dawn' | 'day' | 'dusk'

export function dayKey(ms: number): string {
  const d = new Date(ms)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function parseDay(day: string): Date {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

export function yesterdayOf(day: string): string {
  const date = parseDay(day)
  date.setDate(date.getDate() - 1)
  return dayKey(date.getTime())
}

export function daysBetween(fromDay: string, toDay: string): number {
  const a = parseDay(fromDay).getTime()
  const b = parseDay(toDay).getTime()
  return Math.round((b - a) / 86_400_000)
}

export interface SkyMood {
  phase: Phase
  snow: boolean
  label: string
}

export function skyMood(date = new Date()): SkyMood {
  const h = date.getHours()
  const month = date.getMonth()
  const snow = month === 11 || month === 0 || month === 1
  let phase: Phase
  let label: string
  if (h < 5 || h >= 21) {
    phase = 'night'
    label = 'Quiet night'
  } else if (h < 8) {
    phase = 'dawn'
    label = 'Early light'
  } else if (h >= 17) {
    phase = 'dusk'
    label = 'Golden evening'
  } else if (h < 12) {
    phase = 'day'
    label = 'Gentle morning'
  } else {
    phase = 'day'
    label = 'Soft afternoon'
  }
  if (snow) label = `${label} · a little snow`
  return { phase, snow, label }
}

export function formatClock(date = new Date()): { time: string; zone: string } {
  const parts = new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  }).formatToParts(date)
  const time = parts
    .filter((p) => p.type === 'hour' || p.type === 'minute' || p.type === 'dayPeriod' || p.type === 'literal')
    .map((p) => p.value)
    .join('')
    .replace(/\s+/g, ' ')
    .trim()
  const zone = parts.find((p) => p.type === 'timeZoneName')?.value ?? ''
  return { time, zone }
}

export function weekdayLabel(day: string): string {
  return parseDay(day).toLocaleDateString(undefined, { weekday: 'short' })
}
