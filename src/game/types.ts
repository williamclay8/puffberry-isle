export const CATEGORIES = ['Life', 'Work', 'Health', 'Home', 'Errands', 'Social', 'Self-care'] as const
export type Category = (typeof CATEGORIES)[number]

export const PRIORITIES = ['Low', 'Normal', 'High', 'Urgent'] as const
export type Priority = (typeof PRIORITIES)[number]

export const PACES = ['Gentle', 'Steady', 'Brisk'] as const
export type Pace = (typeof PACES)[number]

export const REPEATS = ['none', 'daily', 'weekly'] as const
export type Repeat = (typeof REPEATS)[number]

export const FURS = [
  { id: 'cream', label: 'Cream cloud', body: '#FFF6EA', belly: '#FFFFFF', shade: '#F4E2CF' },
  { id: 'blush', label: 'Blush', body: '#FFE0EA', belly: '#FFF7FA', shade: '#F6C6D6' },
  { id: 'lilac', label: 'Lilac', body: '#EDE4FF', belly: '#FBF8FF', shade: '#D9CEF5' },
  { id: 'mint', label: 'Mint', body: '#DFF8EE', belly: '#F6FFFB', shade: '#C3E8D8' },
  { id: 'butter', label: 'Butter', body: '#FFF3C9', belly: '#FFFCEE', shade: '#F3E2A4' },
] as const
export type FurId = (typeof FURS)[number]['id']

export const ACCENTS = [
  { id: 'berry', label: 'Berry', color: '#E57A9A', deep: '#C45478' },
  { id: 'cocoa', label: 'Cocoa', color: '#C4896A', deep: '#8C5A42' },
  { id: 'sea', label: 'Sea glass', color: '#6EC4C8', deep: '#3E969C' },
] as const
export type AccentId = (typeof ACCENTS)[number]['id']

export const CHARMS = [
  { id: 'holly', label: 'Holly' },
  { id: 'bow', label: 'Bow' },
  { id: 'star', label: 'Star clip' },
  { id: 'scarf', label: 'Scarf' },
  { id: 'none', label: 'None' },
] as const
export type CharmId = (typeof CHARMS)[number]['id']

export interface MascotLook {
  name: string
  fur: FurId
  accent: AccentId
  charm: CharmId
}

export interface Subtask {
  id: string
  title: string
  done: boolean
}

export interface Quest {
  id: string
  title: string
  category: Category
  priority: Priority
  pace: Pace
  due?: string
  dueTime?: string
  repeat: Repeat
  subtasks: Subtask[]
  notes?: string
  createdAt: number
  completedAt?: number
  passedOn?: string
  from?: string
}

export interface QuestDraft {
  title: string
  category: Category
  priority: Priority
  pace: Pace
  due?: string
  dueTime?: string
  repeat: Repeat
  subtasks: string[]
  notes?: string
  from?: string
}

export interface Plan {
  date: string
  size: 3 | 5
  questIds: string[]
  chestClaimed: boolean
}

export type BoxTier = 'sprig' | 'bloom' | 'pearl'

export interface Box {
  id: string
  tier: BoxTier
}

export type WearSlot = 'hat' | 'top' | 'neck' | 'held'

export type Wearing = Partial<Record<WearSlot, string>>

export interface Placement {
  id: string
  decorId: string
  islandId: string
  x: number
  y: number
}

export interface Letter {
  id: string
  from: string
  note: string
  questTitles: string[]
  at: number
  read: boolean
}

export interface DayStat {
  date: string
  completed: number
  stars: number
  pearls: number
}

export interface Stats {
  plans: number
  sets: number
  boxesOpened: number
  focus: number
  early: number
  night: number
  fullHearts: number
}

export interface Settings {
  mute: boolean
  haptics: boolean
}

export interface GiftQuest {
  title: string
  category: Category
  priority: Priority
  pace: Pace
  due?: string
  dueTime?: string
  repeat?: Repeat
  subtasks?: string[]
  notes?: string
}

export interface Gift {
  v: 1
  from: string
  note: string
  sentAt: number
  quests: GiftQuest[]
}

export interface Save {
  version: 1
  onboarded: boolean
  playerName: string
  islandName: string
  giverName: string
  mascot: MascotLook
  xp: number
  stars: number
  pearls: number
  hearts: number
  streak: number
  lastActiveDate: string
  loginGiftDate: string
  recapDate: string
  passesLeft: number
  passesDate: string
  greetDate: string
  npcQuestDate: string
  quests: Quest[]
  plan: Plan | null
  boxes: Box[]
  ownedPieces: string[]
  wearing: Wearing
  decorOwned: string[]
  materials: Record<string, number>
  placements: Placement[]
  currentIsland: string
  unlockedIslands: string[]
  visitedIslands: string[]
  letters: Letter[]
  acceptedGifts: string[]
  achievements: Record<string, number>
  totalCompleted: number
  today: DayStat
  history: DayStat[]
  stats: Stats
  settings: Settings
}

export type Loot =
  | { kind: 'stars'; amount: number }
  | { kind: 'pearls'; amount: number }
  | { kind: 'decor'; id: string }
  | { kind: 'material'; id: string }
  | { kind: 'piece'; id: string }

export interface Reward {
  title: string
  stars: number
  pearls: number
  xp: number
  hearts: number
  boxes: BoxTier[]
  setDone: boolean
  newLevels: number[]
  newIslands: string[]
  stickers: string[]
}

export const STARTER_TITLES = [
  'Drink a glass of water',
  'Step outside for two minutes',
  'Send a kind note',
]

export const CATEGORY_TINT: Record<Category, string> = {
  Life: '#e07aa8',
  Work: '#7aa2e3',
  Health: '#6bc49a',
  Home: '#e0a15a',
  Errands: '#3aabb0',
  Social: '#b07ad4',
  'Self-care': '#e589b0',
}
