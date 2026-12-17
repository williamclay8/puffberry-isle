import { createDefaultSave } from './logic'
import {
  CATEGORIES,
  PACES,
  PRIORITIES,
  type Quest,
  type Save,
} from './types'

export const STORAGE_KEY = 'puffberry-isle-save-v1'

export function loadSave(): Save {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createDefaultSave()
    return normalizeSave(JSON.parse(raw)) ?? createDefaultSave()
  } catch {
    return createDefaultSave()
  }
}

export function persistSave(save: Save) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(save))
}

function isOneOf<T extends string>(value: unknown, allowed: readonly T[]): value is T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value)
}

function normalizeQuest(value: unknown): Quest | null {
  if (!value || typeof value !== 'object') return null
  const q = value as Partial<Quest>
  if (typeof q.id !== 'string' || typeof q.title !== 'string' || !q.title.trim()) return null
  const subtasks = Array.isArray(q.subtasks)
    ? q.subtasks
        .filter((s): s is Quest['subtasks'][number] => !!s && typeof s === 'object' && typeof s.title === 'string')
        .slice(0, 8)
        .map((s) => ({
          id: typeof s.id === 'string' ? s.id : crypto.randomUUID(),
          title: s.title.trim().slice(0, 80),
          done: !!s.done,
        }))
        .filter((s) => s.title)
    : []
  return {
    id: q.id,
    title: q.title.trim().slice(0, 80),
    category: isOneOf(q.category, CATEGORIES) ? q.category : 'Life',
    priority: isOneOf(q.priority, PRIORITIES) ? q.priority : 'Normal',
    pace: isOneOf(q.pace, PACES) ? q.pace : 'Steady',
    due: typeof q.due === 'string' ? q.due : undefined,
    dueTime: typeof q.dueTime === 'string' ? q.dueTime : undefined,
    repeat: q.repeat === 'daily' || q.repeat === 'weekly' ? q.repeat : 'none',
    subtasks,
    notes: typeof q.notes === 'string' ? q.notes.slice(0, 280) : undefined,
    createdAt: typeof q.createdAt === 'number' ? q.createdAt : Date.now(),
    completedAt: typeof q.completedAt === 'number' ? q.completedAt : undefined,
    passedOn: typeof q.passedOn === 'string' ? q.passedOn : undefined,
    from: typeof q.from === 'string' ? q.from.slice(0, 40) : undefined,
  }
}

export function normalizeSave(data: unknown): Save | null {
  if (!data || typeof data !== 'object') return null
  const s = data as Partial<Save>
  if (s.version !== 1 || !Array.isArray(s.quests)) return null
  const base = createDefaultSave()
  const mascot = { ...base.mascot, ...(s.mascot ?? {}) }
  return {
    ...base,
    ...s,
    version: 1,
    playerName: typeof s.playerName === 'string' && s.playerName.trim() ? s.playerName.slice(0, 24) : base.playerName,
    islandName: typeof s.islandName === 'string' && s.islandName.trim() ? s.islandName.slice(0, 32) : base.islandName,
    giverName: typeof s.giverName === 'string' && s.giverName.trim() ? s.giverName.slice(0, 24) : base.giverName,
    mascot: {
      name: typeof mascot.name === 'string' && mascot.name.trim() ? mascot.name.slice(0, 16) : 'Puff',
      fur: mascot.fur ?? 'cream',
      accent: mascot.accent ?? 'berry',
      charm: mascot.charm ?? 'holly',
    },
    wearing: { ...(s.wearing ?? {}) },
    settings: { ...base.settings, ...(s.settings ?? {}) },
    stats: { ...base.stats, ...(s.stats ?? {}) },
    today: s.today && typeof s.today.date === 'string' ? s.today : base.today,
    history: Array.isArray(s.history) ? s.history.filter((h) => h && typeof h.date === 'string') : [],
    materials: s.materials && typeof s.materials === 'object' ? s.materials : {},
    achievements: s.achievements && typeof s.achievements === 'object' ? s.achievements : {},
    quests: s.quests.map(normalizeQuest).filter((q): q is Quest => !!q),
    boxes: Array.isArray(s.boxes) ? s.boxes.filter((b) => b && typeof b.id === 'string') : [],
    letters: Array.isArray(s.letters) ? s.letters : [],
    placements: Array.isArray(s.placements) ? s.placements : [],
    ownedPieces: Array.isArray(s.ownedPieces) ? s.ownedPieces.filter((id) => typeof id === 'string') : [],
    decorOwned: Array.isArray(s.decorOwned) ? s.decorOwned.filter((id) => typeof id === 'string') : [],
    unlockedIslands:
      Array.isArray(s.unlockedIslands) && s.unlockedIslands.length ? s.unlockedIslands : ['cove'],
    visitedIslands: Array.isArray(s.visitedIslands) && s.visitedIslands.length ? s.visitedIslands : ['cove'],
    acceptedGifts: Array.isArray(s.acceptedGifts) ? s.acceptedGifts : [],
    plan: s.plan && Array.isArray(s.plan.questIds) ? s.plan : null,
  }
}
