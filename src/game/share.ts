import { CATEGORIES, PACES, PRIORITIES, type Gift, type GiftQuest } from './types'

export function encodeGift(gift: Gift): string {
  const bytes = new TextEncoder().encode(JSON.stringify(gift))
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/g, '')
}

export function extractCode(input: string): string {
  const trimmed = input.trim()
  const hashIndex = trimmed.indexOf('#')
  const hash = hashIndex >= 0 ? trimmed.slice(hashIndex + 1) : trimmed
  const queryIndex = hash.indexOf('?')
  if (queryIndex >= 0) {
    const params = new URLSearchParams(hash.slice(queryIndex + 1))
    const d = params.get('d')
    if (d) return d
  }
  return trimmed
}

export function decodeGift(input: string): Gift | null {
  try {
    const code = extractCode(input).replaceAll('-', '+').replaceAll('_', '/')
    const pad = code.length % 4 === 0 ? '' : '='.repeat(4 - (code.length % 4))
    const bin = atob(code + pad)
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0))
    const json = new TextDecoder().decode(bytes)
    return sanitizeGift(JSON.parse(json))
  } catch {
    return null
  }
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : fallback
}

export function sanitizeGift(data: unknown): Gift | null {
  if (!data || typeof data !== 'object') return null
  const raw = data as Partial<Gift>
  if (raw.v !== 1 || !Array.isArray(raw.quests)) return null
  const quests: GiftQuest[] = []
  for (const item of raw.quests.slice(0, 12)) {
    if (!item || typeof item !== 'object') continue
    const q = item as Partial<GiftQuest>
    const title = typeof q.title === 'string' ? q.title.trim().slice(0, 80) : ''
    if (!title) continue
    const subtasks = Array.isArray(q.subtasks)
      ? q.subtasks
          .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
          .slice(0, 8)
          .map((s) => s.trim().slice(0, 80))
      : undefined
    quests.push({
      title,
      category: oneOf(q.category, CATEGORIES, 'Life'),
      priority: oneOf(q.priority, PRIORITIES, 'Normal'),
      pace: oneOf(q.pace, PACES, 'Steady'),
      due: typeof q.due === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(q.due) ? q.due : undefined,
      dueTime: typeof q.dueTime === 'string' && /^\d{2}:\d{2}$/.test(q.dueTime) ? q.dueTime : undefined,
      repeat: q.repeat === 'daily' || q.repeat === 'weekly' ? q.repeat : 'none',
      subtasks,
      notes: typeof q.notes === 'string' ? q.notes.trim().slice(0, 280) : undefined,
    })
  }
  if (!quests.length) return null
  return {
    v: 1,
    from: typeof raw.from === 'string' && raw.from.trim() ? raw.from.trim().slice(0, 40) : 'Clay',
    note: typeof raw.note === 'string' ? raw.note.trim().slice(0, 280) : '',
    sentAt: typeof raw.sentAt === 'number' && Number.isFinite(raw.sentAt) ? raw.sentAt : 0,
    quests,
  }
}

export function fnv(text: string): string {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0).toString(16)
}

export function giftId(gift: Gift): string {
  return fnv(JSON.stringify([gift.v, gift.from, gift.note, gift.sentAt, gift.quests]))
}

/** Share links follow the page that is actually open, including a subpath. */
export function buildShareUrl(hash: string, href: string, base = './'): string {
  const root = new URL(base || './', href)
  const url = new URL(root.href)
  url.hash = hash.replace(/^#/, '')
  return url.href
}

export function giftShareUrl(gift: Gift, href: string, base = './'): string {
  return buildShareUrl(`gift?d=${encodeGift(gift)}`, href, base)
}
