import {
  ALL_PIECES,
  BOX_PRICE,
  DECOR,
  ISLANDS,
  MATERIALS,
  NPCS,
  NPC_FAVORS,
  STICKERS,
  islandById,
  pieceById,
} from './catalog'
import { dayKey, daysBetween, yesterdayOf } from './time'
import { giftId } from './share'
import {
  STARTER_TITLES,
  type BoxTier,
  type Gift,
  type Loot,
  type MascotLook,
  type Plan,
  type Priority,
  type Quest,
  type QuestDraft,
  type Reward,
  type Save,
  type Settings,
  type Wearing,
} from './types'

const STARS: Record<Priority, number> = { Low: 8, Normal: 12, High: 18, Urgent: 26 }
const XP: Record<Priority, number> = { Low: 10, Normal: 14, High: 20, Urgent: 28 }
const PEARLS: Record<Priority, number> = { Low: 0, Normal: 0, High: 1, Urgent: 2 }
const PACE_STARS = { Gentle: 0, Steady: 1, Brisk: 3 } as const

export function uid(): string {
  return crypto.randomUUID()
}

export function xpNeedFor(level: number): number {
  return 24 + (level - 1) * 16
}

export function levelInfo(xp: number): { level: number; into: number; need: number } {
  let level = 1
  let left = Math.max(0, Math.floor(xp))
  while (level < 40) {
    const need = xpNeedFor(level)
    if (left < need) return { level, into: left, need }
    left -= need
    level += 1
  }
  return { level, into: left, need: xpNeedFor(level) }
}

export function islandsForLevel(level: number): string[] {
  return ISLANDS.filter((island) => level >= island.level).map((island) => island.id)
}

export function emptyStats(): Save['stats'] {
  return { plans: 0, sets: 0, boxesOpened: 0, focus: 0, early: 0, night: 0, fullHearts: 0 }
}

export function createDefaultSave(now = Date.now()): Save {
  const today = dayKey(now)
  return {
    version: 1,
    onboarded: false,
    playerName: 'Sophia',
    islandName: 'Cloudberry Cove',
    giverName: 'Clay',
    mascot: { name: 'Puff', fur: 'cream', accent: 'berry', charm: 'holly' },
    xp: 0,
    stars: 0,
    pearls: 0,
    hearts: 2,
    streak: 0,
    lastActiveDate: '',
    loginGiftDate: '',
    recapDate: '',
    passesLeft: 3,
    passesDate: today,
    greetDate: '',
    npcQuestDate: '',
    quests: [],
    plan: null,
    boxes: [],
    ownedPieces: [],
    wearing: {},
    decorOwned: [],
    materials: {},
    placements: [],
    currentIsland: 'cove',
    unlockedIslands: ['cove'],
    visitedIslands: ['cove'],
    letters: [],
    acceptedGifts: [],
    achievements: {},
    totalCompleted: 0,
    today: { date: today, completed: 0, stars: 0, pearls: 0 },
    history: [],
    stats: emptyStats(),
    settings: { mute: false, haptics: true },
  }
}

function emptyDay(date: string): Save['today'] {
  return { date, completed: 0, stars: 0, pearls: 0 }
}

function addToday(today: Save['today'], date: string, add: Partial<Save['today']>): Save['today'] {
  const base = today.date === date ? today : emptyDay(date)
  return {
    date,
    completed: base.completed + (add.completed ?? 0),
    stars: base.stars + (add.stars ?? 0),
    pearls: base.pearls + (add.pearls ?? 0),
  }
}

function bumpHistory(history: Save['history'], day: Save['today']): Save['history'] {
  const rest = history.filter((h) => h.date !== day.date)
  return [...rest, day].sort((a, b) => (a.date < b.date ? -1 : 1)).slice(-60)
}

export function grantAchievements(save: Save, now: number): { save: Save; fresh: string[] } {
  const achievements = { ...save.achievements }
  const fresh: string[] = []
  for (const sticker of STICKERS) {
    if (!achievements[sticker.id] && sticker.test(save)) {
      achievements[sticker.id] = now
      fresh.push(sticker.id)
    }
  }
  if (!fresh.length) return { save, fresh }
  return { save: { ...save, achievements }, fresh }
}

function renewOne(quest: Quest, today: string): Quest {
  if (!quest.completedAt || quest.repeat === 'none') return quest
  const done = dayKey(quest.completedAt)
  const due =
    quest.repeat === 'daily' ? done < today : quest.repeat === 'weekly' ? daysBetween(done, today) >= 7 : false
  if (!due) return quest
  return {
    ...quest,
    completedAt: undefined,
    passedOn: undefined,
    subtasks: quest.subtasks.map((s) => ({ ...s, done: false })),
  }
}

export function renewQuests(quests: Quest[], today: string): Quest[] {
  let changed = false
  const next = quests.map((quest) => {
    const renewed = renewOne(quest, today)
    if (renewed !== quest) changed = true
    return renewed
  })
  return changed ? next : quests
}

export function applyTick(save: Save, now: number): Save {
  const today = dayKey(now)
  const quests = renewQuests(save.quests, today)
  if (!save.onboarded) {
    if (save.passesDate === today && quests === save.quests) return save
    return {
      ...save,
      quests,
      passesDate: today,
      passesLeft: save.passesDate === today ? save.passesLeft : 3,
    }
  }
  if (save.passesDate === today && save.lastActiveDate === today) {
    if (quests === save.quests) return save
    return { ...save, quests }
  }
  let streak = 1
  if (save.lastActiveDate === yesterdayOf(today)) streak = save.streak + 1
  else if (save.lastActiveDate === today) streak = save.streak
  let history = save.history
  if (save.today.date && save.today.date !== today && (save.today.completed || save.today.stars || save.today.pearls)) {
    history = bumpHistory(history, save.today)
  }
  return {
    ...save,
    quests,
    history,
    passesDate: today,
    passesLeft: 3,
    hearts: 2,
    lastActiveDate: today,
    streak,
    today: save.today.date === today ? save.today : emptyDay(today),
  }
}

export interface OnboardInput {
  playerName: string
  islandName: string
  giverName: string
  mascot: MascotLook
  starters: string[]
}

const STARTER_META: Array<Pick<QuestDraft, 'category' | 'priority' | 'pace'>> = [
  { category: 'Health', priority: 'Normal', pace: 'Steady' },
  { category: 'Self-care', priority: 'Low', pace: 'Gentle' },
  { category: 'Social', priority: 'Normal', pace: 'Steady' },
]

export function makeQuest(draft: QuestDraft, now = Date.now()): Quest {
  return {
    id: uid(),
    title: draft.title.trim().slice(0, 80),
    category: draft.category,
    priority: draft.priority,
    pace: draft.pace,
    due: draft.due || undefined,
    dueTime: draft.dueTime || undefined,
    repeat: draft.repeat,
    subtasks: draft.subtasks
      .map((title) => title.trim())
      .filter(Boolean)
      .slice(0, 8)
      .map((title) => ({ id: uid(), title: title.slice(0, 80), done: false })),
    notes: draft.notes?.trim().slice(0, 280) || undefined,
    createdAt: now,
    from: draft.from?.trim().slice(0, 40) || undefined,
  }
}

export function applyOnboard(save: Save, input: OnboardInput, now: number): { save: Save; fresh: string[] } {
  if (save.onboarded) return { save, fresh: [] }
  const today = dayKey(now)
  const starters = STARTER_META.map((meta, index) =>
    makeQuest(
      {
        ...meta,
        title: input.starters[index]?.trim() || STARTER_TITLES[index],
        repeat: 'none',
        subtasks: [],
      },
      now + index,
    ),
  )
  const ownedPieces = save.ownedPieces.includes('cloud-cap') ? save.ownedPieces : [...save.ownedPieces, 'cloud-cap']
  const decorOwned = save.decorOwned.includes('holly') ? save.decorOwned : [...save.decorOwned, 'holly']
  const next: Save = {
    ...save,
    onboarded: true,
    playerName: input.playerName.trim().slice(0, 24) || 'Sophia',
    islandName: input.islandName.trim().slice(0, 32) || 'Cloudberry Cove',
    giverName: input.giverName.trim().slice(0, 24) || 'Clay',
    mascot: {
      name: input.mascot.name.trim().slice(0, 16) || 'Puff',
      fur: input.mascot.fur,
      accent: input.mascot.accent,
      charm: input.mascot.charm,
    },
    quests: [...save.quests, ...starters],
    ownedPieces,
    wearing: { hat: 'cloud-cap', ...save.wearing },
    decorOwned,
    streak: Math.max(1, save.streak || 1),
    lastActiveDate: today,
    passesDate: today,
    passesLeft: 3,
    hearts: Math.max(2, save.hearts),
    currentIsland: 'cove',
    unlockedIslands: islandsForLevel(levelInfo(save.xp).level),
    visitedIslands: save.visitedIslands.includes('cove') ? save.visitedIslands : ['cove', ...save.visitedIslands],
  }
  return grantAchievements(next, now)
}

export function applyAddQuest(save: Save, draft: QuestDraft, now: number): { save: Save; quest: Quest | null } {
  const title = draft.title.trim()
  if (!title) return { save, quest: null }
  const quest = makeQuest(draft, now)
  return { save: { ...save, quests: [quest, ...save.quests] }, quest }
}

export function applyUpdateQuest(save: Save, id: string, draft: QuestDraft): Save {
  return {
    ...save,
    quests: save.quests.map((quest) => {
      if (quest.id !== id) return quest
      const subtasks = draft.subtasks
        .map((title) => title.trim())
        .filter(Boolean)
        .slice(0, 8)
        .map((title, index) => {
          const existing = quest.subtasks[index]
          return existing && existing.title === title
            ? existing
            : { id: existing?.id ?? uid(), title: title.slice(0, 80), done: existing?.title === title ? existing.done : false }
        })
      return {
        ...quest,
        title: draft.title.trim().slice(0, 80) || quest.title,
        category: draft.category,
        priority: draft.priority,
        pace: draft.pace,
        due: draft.due || undefined,
        dueTime: draft.dueTime || undefined,
        repeat: draft.repeat,
        notes: draft.notes?.trim().slice(0, 280) || undefined,
        subtasks,
      }
    }),
  }
}

export function applyDeleteQuest(save: Save, id: string): Save {
  return {
    ...save,
    quests: save.quests.filter((q) => q.id !== id),
    plan: save.plan ? { ...save.plan, questIds: save.plan.questIds.filter((q) => q !== id) } : null,
  }
}

export function applyMoveQuest(save: Save, id: string, dir: -1 | 1): Save {
  const open = save.quests.filter((q) => !q.completedAt)
  const index = open.findIndex((q) => q.id === id)
  const swap = index + dir
  if (index < 0 || swap < 0 || swap >= open.length) return save
  const a = open[index].id
  const b = open[swap].id
  const quests = save.quests.slice()
  const ia = quests.findIndex((q) => q.id === a)
  const ib = quests.findIndex((q) => q.id === b)
  ;[quests[ia], quests[ib]] = [quests[ib], quests[ia]]
  return { ...save, quests }
}

export function applyToggleSubtask(save: Save, questId: string, subId: string): Save {
  return {
    ...save,
    quests: save.quests.map((quest) =>
      quest.id !== questId
        ? quest
        : {
            ...quest,
            subtasks: quest.subtasks.map((sub) => (sub.id === subId ? { ...sub, done: !sub.done } : sub)),
          },
    ),
  }
}

function priorityRank(priority: Priority): number {
  return { Urgent: 0, High: 1, Normal: 2, Low: 3 }[priority]
}

function urgency(quest: Quest, today: string): number {
  if (!quest.due) return 50
  if (quest.due < today) return 0
  if (quest.due === today) return 1
  return 10
}

export function pickNextQuest(save: Save, today = dayKey(Date.now())): Quest | null {
  const open = save.quests.filter((q) => !q.completedAt)
  const plan = save.plan && save.plan.date === today ? save.plan : null
  if (plan) {
    for (const id of plan.questIds) {
      const quest = open.find((q) => q.id === id && q.passedOn !== today)
      if (quest) return quest
    }
  }
  const candidates = open.filter((q) => q.passedOn !== today)
  candidates.sort((a, b) => {
    const byDue = urgency(a, today) - urgency(b, today)
    if (byDue) return byDue
    const byPriority = priorityRank(a.priority) - priorityRank(b.priority)
    if (byPriority) return byPriority
    return save.quests.indexOf(a) - save.quests.indexOf(b)
  })
  return candidates[0] ?? open[0] ?? null
}

export function planProgress(save: Save, today = dayKey(Date.now())): {
  done: number
  total: number
  chestClaimed: boolean
} | null {
  if (!save.plan || save.plan.date !== today || save.plan.questIds.length === 0) return null
  const done = save.plan.questIds.filter((id) => save.quests.some((q) => q.id === id && q.completedAt)).length
  return { done, total: save.plan.questIds.length, chestClaimed: save.plan.chestClaimed }
}

export function applyPass(save: Save, id: string, now: number): { save: Save; ok: boolean } {
  const today = dayKey(now)
  let passesLeft = save.passesLeft
  let passesDate = save.passesDate
  if (passesDate !== today) {
    passesLeft = 3
    passesDate = today
  }
  const quest = save.quests.find((q) => q.id === id)
  if (!quest || quest.completedAt || passesLeft <= 0) return { save, ok: false }
  const quests = save.quests.map((item) => (item.id === id ? { ...item, passedOn: today } : item))
  let plan = save.plan
  if (plan && plan.date === today && plan.questIds.includes(id)) {
    plan = { ...plan, questIds: [...plan.questIds.filter((q) => q !== id), id] }
  }
  return { ok: true, save: { ...save, quests, plan, passesLeft: passesLeft - 1, passesDate } }
}

export function applySetPlan(
  save: Save,
  size: 3 | 5,
  ids: string[],
  now: number,
): { save: Save; fresh: string[] } {
  const today = dayKey(now)
  const open = new Set(save.quests.filter((q) => !q.completedAt).map((q) => q.id))
  const questIds = ids.filter((id, index) => open.has(id) && ids.indexOf(id) === index).slice(0, size)
  const plan: Plan = { date: today, size, questIds, chestClaimed: false }
  const firstToday = save.plan?.date !== today
  const next: Save = {
    ...save,
    plan,
    stats: { ...save.stats, plans: save.stats.plans + (firstToday ? 1 : 0) },
  }
  return grantAchievements(next, now)
}

export function applyComplete(save: Save, id: string, now: number): { save: Save; reward: Reward } | null {
  const quest = save.quests.find((q) => q.id === id)
  if (!quest || quest.completedAt) return null
  const today = dayKey(now)
  const hour = new Date(now).getHours()
  let stars = STARS[quest.priority] + PACE_STARS[quest.pace]
  const xp = XP[quest.priority]
  let pearls = PEARLS[quest.priority]
  const firstToday = !save.quests.some((q) => q.completedAt && dayKey(q.completedAt) === today)
  if (firstToday && save.streak >= 3) pearls += 1
  if (quest.subtasks.length > 0 && quest.subtasks.every((s) => s.done)) stars += 3

  let hearts = save.hearts
  let heartGain = 0
  if (hearts < 5) {
    hearts += 1
    heartGain = 1
  } else {
    stars += 2
  }

  const boxes = save.boxes.slice()
  const earned: BoxTier[] = []
  const totalCompleted = save.totalCompleted + 1
  if (totalCompleted % 3 === 0) {
    boxes.push({ id: uid(), tier: 'sprig' })
    earned.push('sprig')
  }

  let plan = save.plan
  let setDone = false
  if (plan && plan.date === today && plan.questIds.includes(id) && !plan.chestClaimed) {
    const doneAfter = plan.questIds.filter(
      (qid) => qid === id || save.quests.some((q) => q.id === qid && q.completedAt),
    ).length
    if (doneAfter === plan.questIds.length) {
      boxes.push({ id: uid(), tier: 'bloom' })
      earned.push('bloom')
      plan = { ...plan, chestClaimed: true }
      setDone = true
      pearls += 1
      stars += 15
    }
  }

  const beforeLevel = levelInfo(save.xp).level
  const after = levelInfo(save.xp + xp)
  const newLevels: number[] = []
  for (let level = beforeLevel + 1; level <= after.level; level++) newLevels.push(level)
  const unlocked = islandsForLevel(after.level)
  const newIslands = unlocked.filter((islandId) => !save.unlockedIslands.includes(islandId))

  const stats = { ...save.stats }
  if (hour >= 5 && hour < 9) stats.early += 1
  if (hour >= 20 || hour < 5) stats.night += 1
  if (hearts === 5 && save.hearts < 5) stats.fullHearts += 1
  if (setDone) stats.sets += 1

  const quests = save.quests.map((item) =>
    item.id === id
      ? { ...item, completedAt: now, subtasks: item.subtasks.map((s) => ({ ...s, done: true })) }
      : item,
  )

  const draft: Save = {
    ...save,
    quests,
    stars: save.stars + stars,
    pearls: save.pearls + pearls,
    xp: save.xp + xp,
    hearts,
    boxes,
    plan,
    totalCompleted,
    unlockedIslands: unlocked,
    stats,
    today: addToday(save.today, today, { completed: 1, stars, pearls }),
  }
  const granted = grantAchievements(draft, now)
  return {
    save: granted.save,
    reward: {
      title: quest.title,
      stars,
      pearls,
      xp,
      hearts: heartGain,
      boxes: earned,
      setDone,
      newLevels,
      newIslands,
      stickers: granted.fresh,
    },
  }
}

function unownedDecor(save: Save) {
  return DECOR.filter((d) => !save.decorOwned.includes(d.id) && d.id !== 'sprout')
}

function unownedPieces(save: Save, pred: (pearls: number) => boolean = () => true) {
  return ALL_PIECES.filter((p) => !save.ownedPieces.includes(p.id) && pred(p.pearls))
}

function pick<T>(items: T[], rng: () => number): T {
  const index = Math.min(items.length - 1, Math.floor(rng() * items.length))
  return items[index]
}

export function rollLoot(save: Save, tier: BoxTier, rng: () => number): Loot {
  const roll = rng()
  if (tier === 'sprig') {
    if (roll < 0.34) return { kind: 'stars', amount: 8 + Math.floor(rng() * 10) }
    if (roll < 0.58) return { kind: 'material', id: pick(MATERIALS, rng).id }
    if (roll < 0.82) {
      const decor = unownedDecor(save)
      if (!decor.length) return { kind: 'stars', amount: 12 }
      return { kind: 'decor', id: pick(decor, rng).id }
    }
    const pieces = unownedPieces(save, (cost) => cost <= 4)
    if (!pieces.length) return { kind: 'pearls', amount: 1 }
    return { kind: 'piece', id: pick(pieces, rng).id }
  }
  if (tier === 'bloom') {
    if (roll < 0.2) return { kind: 'pearls', amount: 1 }
    if (roll < 0.5) {
      const decor = unownedDecor(save)
      if (decor.length) return { kind: 'decor', id: pick(decor, rng).id }
    }
    const pieces = unownedPieces(save, (cost) => cost <= 6)
    if (pieces.length) return { kind: 'piece', id: pick(pieces, rng).id }
    return { kind: 'pearls', amount: 2 }
  }
  const pieces = unownedPieces(save)
  if (pieces.length && roll < 0.85) {
    const pricey = pieces.filter((p) => p.pearls >= 8)
    const pool = rng() < 0.65 && pricey.length ? pricey : pieces
    return { kind: 'piece', id: pick(pool, rng).id }
  }
  const decor = unownedDecor(save)
  if (decor.length) return { kind: 'decor', id: pick(decor, rng).id }
  return { kind: 'pearls', amount: 3 }
}

function applyLoot(save: Save, loot: Loot): { save: Save; loot: Loot } {
  if (loot.kind === 'stars') return { save: { ...save, stars: save.stars + loot.amount }, loot }
  if (loot.kind === 'pearls') return { save: { ...save, pearls: save.pearls + loot.amount }, loot }
  if (loot.kind === 'material') {
    return {
      save: { ...save, materials: { ...save.materials, [loot.id]: (save.materials[loot.id] ?? 0) + 1 } },
      loot,
    }
  }
  if (loot.kind === 'decor') {
    if (save.decorOwned.includes(loot.id)) {
      return { save: { ...save, stars: save.stars + 8 }, loot: { kind: 'stars', amount: 8 } }
    }
    return { save: { ...save, decorOwned: [...save.decorOwned, loot.id] }, loot }
  }
  if (save.ownedPieces.includes(loot.id)) {
    return { save: { ...save, pearls: save.pearls + 1 }, loot: { kind: 'pearls', amount: 1 } }
  }
  return { save: { ...save, ownedPieces: [...save.ownedPieces, loot.id] }, loot }
}

export function applyOpenBox(
  save: Save,
  boxId: string,
  rng: () => number,
  now: number,
): { save: Save; loot: Loot; fresh: string[] } | null {
  const box = save.boxes.find((b) => b.id === boxId)
  if (!box) return null
  const rolled = rollLoot(save, box.tier, rng)
  const applied = applyLoot({ ...save, boxes: save.boxes.filter((b) => b.id !== boxId) }, rolled)
  const next: Save = {
    ...applied.save,
    stats: { ...applied.save.stats, boxesOpened: applied.save.stats.boxesOpened + 1 },
  }
  const granted = grantAchievements(next, now)
  return { save: granted.save, loot: applied.loot, fresh: granted.fresh }
}

export function applyBuyBox(save: Save, tier: BoxTier, now: number): { save: Save; ok: boolean; reason?: string } {
  const price = BOX_PRICE[tier]
  if (save.stars < price.stars) return { save, ok: false, reason: `That one is ${price.stars} stars.` }
  if (save.pearls < price.pearls) return { save, ok: false, reason: `That one is ${price.pearls} pearls.` }
  return {
    ok: true,
    save: {
      ...save,
      stars: save.stars - price.stars,
      pearls: save.pearls - price.pearls,
      boxes: [...save.boxes, { id: uid(), tier }],
      today: addToday(save.today, dayKey(now), {}),
    },
  }
}

export function applyBuyPiece(
  save: Save,
  pieceId: string,
  now: number,
): { save: Save; ok: boolean; reason?: string; fresh: string[] } {
  const piece = pieceById(pieceId)
  if (!piece) return { save, ok: false, reason: 'That piece wandered off.', fresh: [] }
  if (save.ownedPieces.includes(pieceId)) return { save, ok: false, reason: 'Already in the wardrobe.', fresh: [] }
  if (save.pearls < piece.pearls) return { save, ok: false, reason: `${piece.pearls} pearls still to gather.`, fresh: [] }
  const next: Save = { ...save, pearls: save.pearls - piece.pearls, ownedPieces: [...save.ownedPieces, pieceId] }
  const granted = grantAchievements(next, now)
  return { save: granted.save, ok: true, fresh: granted.fresh }
}

export function applySetWearing(save: Save, wearing: Wearing): Save {
  const next: Wearing = {}
  for (const slot of ['hat', 'top', 'neck', 'held'] as const) {
    const id = wearing[slot]
    if (id && save.ownedPieces.includes(id) && pieceById(id)?.slot === slot) next[slot] = id
  }
  return { ...save, wearing: next }
}

export function applyPlace(
  save: Save,
  decorId: string,
  x: number,
  y: number,
  now: number,
): { save: Save; ok: boolean; reason?: string; fresh: string[] } {
  if (!save.decorOwned.includes(decorId)) return { save, ok: false, reason: 'That is not in the bag yet.', fresh: [] }
  const spot = { x: clamp(x, 8, 92), y: clamp(y, 46, 90) }
  const existing = save.placements.find((p) => p.decorId === decorId)
  const placements = existing
    ? save.placements.map((p) => (p.decorId === decorId ? { ...p, islandId: save.currentIsland, ...spot } : p))
    : [...save.placements, { id: uid(), decorId, islandId: save.currentIsland, ...spot }]
  if (!existing && placements.filter((p) => p.islandId === save.currentIsland).length > 10) {
    return { save, ok: false, reason: 'This meadow is happily full.', fresh: [] }
  }
  const granted = grantAchievements({ ...save, placements }, now)
  return { save: granted.save, ok: true, fresh: granted.fresh }
}

export function applyRemovePlacement(save: Save, id: string): Save {
  return { ...save, placements: save.placements.filter((p) => p.id !== id) }
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}

export function applyTravel(
  save: Save,
  islandId: string,
  now: number,
): { save: Save; ok: boolean; reason?: string; fresh: string[] } {
  const island = ISLANDS.find((item) => item.id === islandId)
  if (!island) return { save, ok: false, reason: 'That island is still a rumor.', fresh: [] }
  if (!save.unlockedIslands.includes(islandId)) {
    return { save, ok: false, reason: `${island.name} opens at level ${island.level}.`, fresh: [] }
  }
  if (save.currentIsland === islandId) return { save, ok: true, fresh: [] }
  const visited = save.visitedIslands.includes(islandId) ? save.visitedIslands : [...save.visitedIslands, islandId]
  const granted = grantAchievements({ ...save, currentIsland: islandId, visitedIslands: visited }, now)
  return { save: granted.save, ok: true, fresh: granted.fresh }
}

export function applyAcceptGift(
  save: Save,
  gift: Gift,
  now: number,
): { save: Save; status: 'ok' | 'duplicate'; fresh: string[] } {
  const id = giftId(gift)
  if (save.acceptedGifts.includes(id)) return { save, status: 'duplicate', fresh: [] }
  const quests = gift.quests.map((quest, index) =>
    makeQuest(
      {
        title: quest.title,
        category: quest.category,
        priority: quest.priority,
        pace: quest.pace,
        due: quest.due,
        dueTime: quest.dueTime,
        repeat: quest.repeat ?? 'none',
        subtasks: quest.subtasks ?? [],
        notes: quest.notes,
        from: gift.from,
      },
      now + index,
    ),
  )
  const note = gift.note.trim() || 'A little quest, whenever you are ready.'
  const next: Save = {
    ...save,
    quests: [...quests, ...save.quests],
    letters: [
      {
        id: uid(),
        from: gift.from,
        note,
        questTitles: quests.map((q) => q.title),
        at: now,
        read: false,
      },
      ...save.letters,
    ],
    acceptedGifts: [...save.acceptedGifts, id],
  }
  const granted = grantAchievements(next, now)
  return { save: granted.save, status: 'ok', fresh: granted.fresh }
}

export function applyReadLetter(save: Save, id: string): Save {
  return {
    ...save,
    letters: save.letters.map((letter) => (letter.id === id ? { ...letter, read: true } : letter)),
  }
}

export function applyClaimLogin(save: Save, now: number): {
  save: Save
  already: boolean
  stars: number
  pearls: number
  fresh: string[]
} {
  const today = dayKey(now)
  if (!save.onboarded || save.loginGiftDate === today) {
    return { save, already: true, stars: 0, pearls: 0, fresh: [] }
  }
  const stars = 5 + Math.min(Math.max(save.streak, 1), 12)
  const pearls = save.streak > 0 && save.streak % 3 === 0 ? 1 : 0
  const next: Save = {
    ...save,
    stars: save.stars + stars,
    pearls: save.pearls + pearls,
    loginGiftDate: today,
    today: addToday(save.today, today, { stars, pearls }),
  }
  const granted = grantAchievements(next, now)
  return { save: granted.save, already: false, stars, pearls, fresh: granted.fresh }
}

export function applyClaimRecap(save: Save, now: number): {
  save: Save
  already: boolean
  stars: number
  fresh: string[]
} {
  const today = dayKey(now)
  if (save.recapDate === today) return { save, already: true, stars: 0, fresh: [] }
  const stars = 4
  const next: Save = {
    ...save,
    stars: save.stars + stars,
    recapDate: today,
    today: addToday(save.today, today, { stars }),
  }
  const granted = grantAchievements(next, now)
  return { save: granted.save, already: false, stars, fresh: granted.fresh }
}

export function applyFocus(save: Save, now: number): {
  save: Save
  stars: number
  decor: boolean
  newIslands: string[]
  fresh: string[]
} {
  const before = levelInfo(save.xp).level
  let next: Save = {
    ...save,
    stars: save.stars + 6,
    xp: save.xp + 8,
    stats: { ...save.stats, focus: save.stats.focus + 1 },
    today: addToday(save.today, dayKey(now), { stars: 6 }),
  }
  const after = levelInfo(next.xp)
  const newIslands = islandsForLevel(after.level).filter((id) => !next.unlockedIslands.includes(id))
  if (after.level !== before) next = { ...next, unlockedIslands: islandsForLevel(after.level) }
  let decor = false
  if (next.stats.focus % 2 === 0 && !next.decorOwned.includes('sprout')) {
    next = { ...next, decorOwned: [...next.decorOwned, 'sprout'] }
    decor = true
  }
  const granted = grantAchievements(next, now)
  return { save: granted.save, stars: 6, decor, newIslands, fresh: granted.fresh }
}

export function applyGreet(save: Save, now: number): { save: Save; already: boolean; hearts: number } {
  const today = dayKey(now)
  if (save.greetDate === today) return { save, already: true, hearts: 0 }
  let hearts = save.hearts
  let heartGain = 0
  let stars = save.stars
  const stats = { ...save.stats }
  if (hearts < 5) {
    hearts += 1
    heartGain = 1
    if (hearts === 5) stats.fullHearts += 1
  } else {
    stars += 2
  }
  const granted = grantAchievements({ ...save, hearts, stars, greetDate: today, stats }, now)
  return { save: granted.save, already: false, hearts: heartGain }
}

export function npcFavorFor(now: number) {
  const key = dayKey(now)
  let n = 0
  for (const char of key) n += char.charCodeAt(0)
  return NPC_FAVORS[n % NPC_FAVORS.length]
}

export function applyNpcQuest(save: Save, now: number): { save: Save; already: boolean; title?: string } {
  const today = dayKey(now)
  if (save.npcQuestDate === today) return { save, already: true }
  const favor = npcFavorFor(now)
  const npc = NPCS[islandById(save.currentIsland).npc]
  const quest = makeQuest({ ...favor, repeat: 'none', subtasks: [], from: npc.name }, now)
  return {
    already: false,
    title: quest.title,
    save: { ...save, npcQuestDate: today, quests: [quest, ...save.quests] },
  }
}

export function applyProfile(
  save: Save,
  patch: Partial<Pick<Save, 'playerName' | 'islandName' | 'giverName' | 'mascot'>>,
): Save {
  return {
    ...save,
    playerName: patch.playerName !== undefined ? patch.playerName.trim().slice(0, 24) || save.playerName : save.playerName,
    islandName: patch.islandName !== undefined ? patch.islandName.trim().slice(0, 32) || save.islandName : save.islandName,
    giverName: patch.giverName !== undefined ? patch.giverName.trim().slice(0, 24) || save.giverName : save.giverName,
    mascot: patch.mascot
      ? {
          name: patch.mascot.name.trim().slice(0, 16) || save.mascot.name,
          fur: patch.mascot.fur,
          accent: patch.mascot.accent,
          charm: patch.mascot.charm,
        }
      : save.mascot,
  }
}

export function applySettings(save: Save, patch: Partial<Settings>): Save {
  return { ...save, settings: { ...save.settings, ...patch } }
}

export function last7(save: Save, now = Date.now()): Array<{ date: string; count: number; label: string }> {
  const days: Array<{ date: string; count: number; label: string }> = []
  const cursor = new Date(now)
  cursor.setHours(12, 0, 0, 0)
  for (let i = 6; i >= 0; i--) {
    const date = new Date(cursor)
    date.setDate(cursor.getDate() - i)
    const key = dayKey(date.getTime())
    const fromHistory = save.history.find((h) => h.date === key)?.completed ?? 0
    const fromToday = save.today.date === key ? save.today.completed : 0
    days.push({
      date: key,
      count: fromHistory + fromToday,
      label: date.toLocaleDateString(undefined, { weekday: 'narrow' }),
    })
  }
  return days
}

export function weekCount(save: Save, now = Date.now()): number {
  return last7(save, now).reduce((sum, day) => sum + day.count, 0)
}

export function recapLine(name: string, completed: number): string {
  if (completed <= 0) return `${name}, a quiet day still counts. The cottage kept its lights on.`
  if (completed === 1) return `One real thing, done. That is a good day, ${name}.`
  if (completed >= 3) return `${completed} quests finished. The windows are glowing for you.`
  return `${completed} things you actually did. The island noticed, ${name}.`
}

export function islandDisplayName(save: Save, islandId = save.currentIsland): string {
  if (islandId === 'cove') return save.islandName || 'Cloudberry Cove'
  return islandById(islandId).name
}
