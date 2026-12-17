import { describe, expect, it } from 'vitest'
import {
  applyAcceptGift,
  applyBuyPiece,
  applyComplete,
  applyOnboard,
  applyPass,
  applySetPlan,
  applyTick,
  createDefaultSave,
  levelInfo,
  pickNextQuest,
  renewQuests,
} from './logic'
import { normalizeSave } from './storage'
import type { Quest, Save } from './types'

const NOW = new Date(2026, 11, 17, 15).getTime()
const TODAY = '2026-12-17'

function playable(partial: Partial<Save> = {}): Save {
  return {
    ...createDefaultSave(NOW),
    onboarded: true,
    lastActiveDate: TODAY,
    passesDate: TODAY,
    streak: 1,
    loginGiftDate: TODAY,
    ...partial,
  }
}

function quest(partial: Partial<Quest> & Pick<Quest, 'id' | 'title'>): Quest {
  return {
    category: 'Life',
    priority: 'Normal',
    pace: 'Steady',
    repeat: 'none',
    subtasks: [],
    createdAt: NOW,
    ...partial,
  }
}

describe('days and levels', () => {
  it('reaches level 2 from one urgent quest', () => {
    const save = playable({
      quests: [quest({ id: 'a', title: 'Call the clinic', priority: 'Urgent', category: 'Health' })],
    })
    const result = applyComplete(save, 'a', NOW)
    expect(result).not.toBeNull()
    expect(levelInfo(result!.save.xp).level).toBeGreaterThanOrEqual(2)
    expect(result!.save.unlockedIslands).toContain('snowdrop')
    expect(result!.reward.pearls).toBeGreaterThanOrEqual(2)
    expect(result!.save.quests[0].completedAt).toBe(NOW)
  })
})

describe('next quest and passes', () => {
  it('follows the daily plan, then skips a pass', () => {
    const save = playable({
      quests: [
        quest({ id: 'a', title: 'First', priority: 'Low' }),
        quest({ id: 'b', title: 'Second', priority: 'Urgent' }),
        quest({ id: 'c', title: 'Third' }),
      ],
    })
    const planned = applySetPlan(save, 3, ['c', 'a'], NOW).save
    expect(pickNextQuest(planned, TODAY)?.id).toBe('c')
    const passed = applyPass(planned, 'c', NOW)
    expect(passed.ok).toBe(true)
    expect(passed.save.passesLeft).toBe(2)
    expect(pickNextQuest(passed.save, TODAY)?.id).toBe('a')
    const dry = applyPass({ ...passed.save, passesLeft: 0 }, 'a', NOW)
    expect(dry.ok).toBe(false)
  })
})

describe('daily set chest', () => {
  it('awards a bloom box when the set is finished', () => {
    let save = playable({
      quests: [
        quest({ id: 'a', title: 'One' }),
        quest({ id: 'b', title: 'Two' }),
        quest({ id: 'c', title: 'Three' }),
      ],
    })
    save = applySetPlan(save, 3, ['a', 'b', 'c'], NOW).save
    save = applyComplete(save, 'a', NOW)!.save
    save = applyComplete(save, 'b', NOW)!.save
    const last = applyComplete(save, 'c', NOW)!
    expect(last.reward.setDone).toBe(true)
    expect(last.reward.boxes).toContain('bloom')
    expect(last.save.boxes.some((box) => box.tier === 'bloom')).toBe(true)
    expect(last.reward.pearls).toBeGreaterThanOrEqual(1)
    expect(last.save.stats.sets).toBe(1)
  })

  it('tucks a sprig box away on every third quest', () => {
    let save = playable()
    for (let i = 0; i < 3; i++) {
      save = {
        ...save,
        quests: [quest({ id: `q${i}`, title: `Task ${i}` }), ...save.quests],
      }
      save = applyComplete(save, `q${i}`, NOW)!.save
    }
    expect(save.totalCompleted).toBe(3)
    expect(save.boxes.some((box) => box.tier === 'sprig')).toBe(true)
  })
})

describe('renewal and streak', () => {
  it('brings a daily quest back the next morning', () => {
    const yesterday = new Date(2026, 11, 16, 18).getTime()
    const quests = renewQuests(
      [quest({ id: 'a', title: 'Water', repeat: 'daily', completedAt: yesterday })],
      TODAY,
    )
    expect(quests[0].completedAt).toBeUndefined()
  })

  it('grows a streak from yesterday and stays put if called twice', () => {
    const save = playable({ lastActiveDate: '2026-12-16', passesDate: '2026-12-16', streak: 4, hearts: 5 })
    const next = applyTick(save, NOW)
    expect(next.streak).toBe(5)
    expect(next.passesLeft).toBe(3)
    expect(next.hearts).toBe(2)
    const again = applyTick(next, NOW)
    expect(again.streak).toBe(5)
    expect(again.hearts).toBe(2)
  })

  it('starts the streak over after a gap', () => {
    const save = playable({ lastActiveDate: '2026-12-10', passesDate: '2026-12-10', streak: 6 })
    expect(applyTick(save, NOW).streak).toBe(1)
  })
})

describe('letters', () => {
  it('accepts a gift once', () => {
    const gift = {
      v: 1 as const,
      from: 'Clay',
      note: 'For the afternoon',
      sentAt: 50,
      quests: [
        {
          title: 'Drop off Amazon',
          category: 'Errands' as const,
          priority: 'Normal' as const,
          pace: 'Steady' as const,
          repeat: 'none' as const,
        },
      ],
    }
    const first = applyAcceptGift(playable(), gift, NOW)
    expect(first.status).toBe('ok')
    expect(first.save.quests[0].title).toBe('Drop off Amazon')
    expect(first.save.quests[0].from).toBe('Clay')
    expect(first.save.letters[0].read).toBe(false)
    const second = applyAcceptGift(first.save, gift, NOW)
    expect(second.status).toBe('duplicate')
    expect(second.save.quests).toHaveLength(1)
  })
})

describe('wardrobe and backup', () => {
  it('buys a snow piece with pearls', () => {
    const save = playable({ pearls: 8 })
    const bought = applyBuyPiece(save, 'snow-muffs', NOW)
    expect(bought.ok).toBe(true)
    expect(bought.save.pearls).toBe(0)
    expect(bought.save.ownedPieces).toContain('snow-muffs')
  })

  it('round-trips a save through normalize', () => {
    const onboarded = applyOnboard(createDefaultSave(NOW), {
      playerName: 'Sophia',
      islandName: 'Cloudberry Cove',
      giverName: 'Clay',
      mascot: { name: 'Puff', fur: 'lilac', accent: 'sea', charm: 'bow' },
      starters: ['Drink a glass of water', 'Step outside for two minutes', 'Send a kind note'],
    }, NOW).save
    const restored = normalizeSave(JSON.parse(JSON.stringify(onboarded)))
    expect(restored?.playerName).toBe('Sophia')
    expect(restored?.giverName).toBe('Clay')
    expect(restored?.mascot.fur).toBe('lilac')
    expect(restored?.quests).toHaveLength(3)
    expect(restored?.ownedPieces).toContain('cloud-cap')
  })
})
