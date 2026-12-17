import type { Save, WearSlot } from './types'

export interface IslandDef {
  id: string
  name: string
  level: number
  blurb: string
  npc: string
}

export const ISLANDS: IslandDef[] = [
  {
    id: 'cove',
    name: 'Cloudberry Cove',
    level: 1,
    blurb: 'A berry-sweet meadow and a round little cottage.',
    npc: 'lumen',
  },
  {
    id: 'snowdrop',
    name: 'Snowdrop Isle',
    level: 2,
    blurb: 'Quiet snow, warm windows, cocoa weather.',
    npc: 'flurry',
  },
  {
    id: 'tideglass',
    name: 'Tideglass Shore',
    level: 4,
    blurb: 'Soft sand and sea glass that catches the light.',
    npc: 'pebble',
  },
  {
    id: 'mossbutton',
    name: 'Mossbutton Wood',
    level: 6,
    blurb: 'Oversized mushrooms and dappled afternoon light.',
    npc: 'cap',
  },
  {
    id: 'lantern',
    name: 'Lantern Sky',
    level: 8,
    blurb: 'A night island of floating lamps and slow stars.',
    npc: 'nim',
  },
]

export function islandById(id: string): IslandDef {
  return ISLANDS.find((island) => island.id === id) ?? ISLANDS[0]
}

export interface PieceDef {
  id: string
  collectionId: string
  name: string
  slot: WearSlot
  pearls: number
}

export interface CollectionDef {
  id: string
  name: string
  blurb: string
  pieces: PieceDef[]
}

function pieces(
  collectionId: string,
  rows: Array<[string, string, WearSlot, number]>,
): PieceDef[] {
  return rows.map(([id, name, slot, pearls]) => ({ id, collectionId, name, slot, pearls }))
}

export const COLLECTIONS: CollectionDef[] = [
  {
    id: 'cloud',
    name: 'Cloud Post',
    blurb: 'A mail cap, a little vest, and letters for the day.',
    pieces: pieces('cloud', [
      ['cloud-cap', 'Post cap', 'hat', 4],
      ['cloud-vest', 'Mail vest', 'top', 4],
      ['cloud-scarf', 'Blush scarf', 'neck', 4],
      ['cloud-mail', 'Love letter', 'held', 6],
    ]),
  },
  {
    id: 'prince',
    name: 'Sky Prince',
    blurb: 'A small crown for days that need a little ceremony.',
    pieces: pieces('prince', [
      ['prince-crown', 'Star crown', 'hat', 6],
      ['prince-cape', 'Dusk cape', 'top', 6],
      ['prince-brooch', 'Star brooch', 'neck', 6],
      ['prince-wand', 'Kind wand', 'held', 8],
    ]),
  },
  {
    id: 'sailor',
    name: 'Little Sailor',
    blurb: 'Shore leave, even if the day stays on land.',
    pieces: pieces('sailor', [
      ['sailor-cap', 'Sailor cap', 'hat', 4],
      ['sailor-top', 'Sailor top', 'top', 4],
      ['sailor-tie', 'Neckerchief', 'neck', 4],
      ['sailor-anchor', 'Anchor charm', 'held', 6],
    ]),
  },
  {
    id: 'lullaby',
    name: 'Lullaby',
    blurb: 'For slow evenings and early nights.',
    pieces: pieces('lullaby', [
      ['lulla-cap', 'Nightcap', 'hat', 4],
      ['lulla-pj', 'Moon pajamas', 'top', 4],
      ['lulla-locket', 'Moon locket', 'neck', 4],
      ['lulla-plush', 'Star plush', 'held', 6],
    ]),
  },
  {
    id: 'market',
    name: 'Berry Market',
    blurb: 'A beret, an apron, and something sweet to carry.',
    pieces: pieces('market', [
      ['market-beret', 'Berry beret', 'hat', 4],
      ['market-apron', 'Market apron', 'top', 4],
      ['market-pin', 'Berry pin', 'neck', 4],
      ['market-basket', 'Little basket', 'held', 6],
    ]),
  },
  {
    id: 'snow',
    name: 'First Snow',
    blurb: 'The snowy look. Hearty quests and streaks leave pearls for it.',
    pieces: pieces('snow', [
      ['snow-muffs', 'Earmuff bow', 'hat', 8],
      ['snow-coat', 'Snow coat', 'top', 8],
      ['snow-holly', 'Holly brooch', 'neck', 8],
      ['snow-mug', 'Cocoa mug', 'held', 8],
    ]),
  },
]

export const ALL_PIECES: PieceDef[] = COLLECTIONS.flatMap((c) => c.pieces)

export function pieceById(id: string): PieceDef | undefined {
  return ALL_PIECES.find((p) => p.id === id)
}

export function collectionById(id: string): CollectionDef | undefined {
  return COLLECTIONS.find((c) => c.id === id)
}

export function ownedInCollection(owned: string[], collectionId: string): number {
  const collection = collectionById(collectionId)
  if (!collection) return 0
  return collection.pieces.filter((p) => owned.includes(p.id)).length
}

export function completedCollections(owned: string[]): number {
  return COLLECTIONS.filter((c) => c.pieces.every((p) => owned.includes(p.id))).length
}

export interface DecorDef {
  id: string
  name: string
  blurb: string
}

export const DECOR: DecorDef[] = [
  { id: 'holly', name: 'Holly sprig', blurb: 'A bright bit of winter.' },
  { id: 'lights', name: 'String lights', blurb: 'They glow even at noon.' },
  { id: 'cane', name: 'Candy cane', blurb: 'Strictly decorative. Mostly.' },
  { id: 'bush', name: 'Berry bush', blurb: 'Cloudberries, if you squint kindly.' },
  { id: 'stool', name: 'Mushroom stool', blurb: 'For a very small guest.' },
  { id: 'shells', name: 'Sea-glass scatter', blurb: 'A pocketful of shore.' },
  { id: 'lantern', name: 'Star lantern', blurb: 'A light that prefers evenings.' },
  { id: 'snowpal', name: 'Tiny snow pal', blurb: 'Scarf included. Melting not included.' },
  { id: 'blanket', name: 'Picnic quilt', blurb: 'Sit a minute. The quest can wait.' },
  { id: 'sprout', name: 'Flower pot', blurb: 'Grown during a focus hour.' },
]

export function decorById(id: string): DecorDef | undefined {
  return DECOR.find((d) => d.id === id)
}

export interface MaterialDef {
  id: string
  name: string
}

export const MATERIALS: MaterialDef[] = [
  { id: 'ribbon', name: 'Blush ribbon' },
  { id: 'cloudberry', name: 'Cloudberry' },
  { id: 'seaglass', name: 'Sea glass' },
  { id: 'snowflake', name: 'Paper snowflake' },
  { id: 'button', name: 'Moss button' },
  { id: 'stardust', name: 'Jar of stardust' },
]

export interface NpcDef {
  id: string
  name: string
  lines: string[]
}

export const NPCS: Record<string, NpcDef> = {
  lumen: {
    id: 'lumen',
    name: 'Lumen',
    lines: [
      'The path looks nicer when you are on it.',
      'One small quest is a whole adventure.',
      'I kept the window-light on for you.',
      'You do not have to hurry. The island waits.',
    ],
  },
  flurry: {
    id: 'flurry',
    name: 'Flurry',
    lines: [
      'Snow is just the sky tucking things in.',
      'Cocoa weather is quest weather.',
      'Your footprints look like a story.',
    ],
  },
  pebble: {
    id: 'pebble',
    name: 'Pebble',
    lines: [
      'The tide brought nothing urgent.',
      'Shells are just finished waves.',
      'Wading counts, even two steps.',
    ],
  },
  cap: {
    id: 'cap',
    name: 'Cap',
    lines: [
      'Mushrooms grow while nobody is watching.',
      'A tiny task can be a tall one.',
      'The wood is proud of slow feet.',
    ],
  },
  nim: {
    id: 'nim',
    name: 'Nim',
    lines: [
      'Stars are patient. You can be, too.',
      'Night quests can be very small.',
      'I saved you a lantern.',
    ],
  },
}

export interface FavorDef {
  title: string
  category: Save['quests'][number]['category']
  priority: Save['quests'][number]['priority']
  pace: Save['quests'][number]['pace']
}

export const NPC_FAVORS: FavorDef[] = [
  { title: 'Fill a glass of water', category: 'Health', priority: 'Low', pace: 'Gentle' },
  { title: 'Open a window for one minute', category: 'Self-care', priority: 'Low', pace: 'Gentle' },
  { title: 'Put one thing back where it lives', category: 'Home', priority: 'Low', pace: 'Steady' },
  { title: 'Step outside and name three sounds', category: 'Self-care', priority: 'Low', pace: 'Gentle' },
  { title: 'Write tomorrow’s first tiny step', category: 'Life', priority: 'Normal', pace: 'Steady' },
  { title: 'Stretch both shoulders', category: 'Health', priority: 'Low', pace: 'Gentle' },
]

export interface StickerDef {
  id: string
  name: string
  hint: string
  test: (save: Save) => boolean
}

export const STICKERS: StickerDef[] = [
  { id: 'first-step', name: 'First step', hint: 'Finish a quest', test: (s) => s.totalCompleted >= 1 },
  { id: 'handful', name: 'A handful', hint: 'Finish 10 quests', test: (s) => s.totalCompleted >= 10 },
  { id: 'bouquet', name: 'A bouquet', hint: 'Finish 25 quests', test: (s) => s.totalCompleted >= 25 },
  { id: 'planner', name: 'Day plan', hint: 'Plan a day', test: (s) => s.stats.plans >= 1 },
  { id: 'full-day', name: 'Full set', hint: 'Finish a daily set', test: (s) => s.stats.sets >= 1 },
  { id: 'streak-3', name: 'Three mornings', hint: 'Reach a 3-day streak', test: (s) => s.streak >= 3 },
  { id: 'streak-7', name: 'A whole week', hint: 'Reach a 7-day streak', test: (s) => s.streak >= 7 },
  { id: 'unboxed', name: 'Unboxed', hint: 'Open a mystery box', test: (s) => s.stats.boxesOpened >= 1 },
  { id: 'dressed', name: 'All mine', hint: 'Complete an outfit', test: (s) => completedCollections(s.ownedPieces) >= 1 },
  { id: 'traveler', name: 'Ferry ticket', hint: 'Visit another island', test: (s) => s.visitedIslands.length >= 2 },
  { id: 'decorator', name: 'Placed with care', hint: 'Decorate an island', test: (s) => s.placements.length >= 1 },
  { id: 'focused', name: 'Deep breath', hint: 'Finish a focus session', test: (s) => s.stats.focus >= 1 },
  { id: 'penpal', name: 'From the desk', hint: 'Accept a letter', test: (s) => s.letters.length >= 1 },
  { id: 'early-bird', name: 'Early light', hint: 'Finish a quest between 5 and 9am', test: (s) => s.stats.early >= 1 },
  { id: 'night-owl', name: 'Lantern hour', hint: 'Finish a quest at night', test: (s) => s.stats.night >= 1 },
  { id: 'glow', name: 'Full glow', hint: 'Fill every heart', test: (s) => s.stats.fullHearts >= 1 },
]

export function stickerById(id: string): StickerDef | undefined {
  return STICKERS.find((s) => s.id === id)
}

export const BOX_PRICE: Record<'sprig' | 'bloom' | 'pearl', { stars: number; pearls: number }> = {
  sprig: { stars: 40, pearls: 0 },
  bloom: { stars: 0, pearls: 3 },
  pearl: { stars: 0, pearls: 8 },
}
