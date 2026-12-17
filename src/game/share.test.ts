import { describe, expect, it } from 'vitest'
import { buildShareUrl, decodeGift, encodeGift, giftShareUrl } from './share'
import type { Gift } from './types'

const gift: Gift = {
  v: 1,
  from: 'Clay',
  note: 'For Sophia — a café stop ✿',
  sentAt: 1734393600000,
  quests: [
    {
      title: 'Drop off Amazon',
      category: 'Errands',
      priority: 'Normal',
      pace: 'Steady',
      repeat: 'none',
      subtasks: ['Find the package', 'Walk it over'],
    },
  ],
}

describe('share links', () => {
  it('round-trips unicode quests', () => {
    const decoded = decodeGift(encodeGift(gift))
    expect(decoded).toEqual(gift)
  })

  it('reads a code out of a full link', () => {
    const code = encodeGift(gift)
    const link = `https://play.example/games/puff/#gift?d=${code}`
    expect(decodeGift(link)?.from).toBe('Clay')
    expect(decodeGift(link)?.quests[0].title).toBe('Drop off Amazon')
  })

  it('builds from the runtime origin and a subpath', () => {
    const href = 'https://play.example/games/puff/index.html'
    const url = giftShareUrl(gift, href, './')
    expect(url.startsWith('https://play.example/games/puff/#gift?d=')).toBe(true)
    expect(url.includes('localhost')).toBe(false)
    expect(decodeGift(url)?.note).toContain('Sophia')
  })

  it('builds GitHub Pages links on the project subpath', () => {
    const href = 'https://williamclay8.github.io/puffberry-isle/#/giver'
    expect(buildShareUrl('/giver', href, '/puffberry-isle/')).toBe(
      'https://williamclay8.github.io/puffberry-isle/#/giver',
    )
    const url = giftShareUrl(gift, href, '/puffberry-isle/')
    expect(url.startsWith('https://williamclay8.github.io/puffberry-isle/#gift?d=')).toBe(true)
    expect(decodeGift(url)?.from).toBe('Clay')
  })

  it('keeps an absolute base and a directory URL', () => {
    const fromDir = buildShareUrl('giver', 'https://play.example/games/puff/', './')
    expect(fromDir).toBe('https://play.example/games/puff/#giver')
    const absolute = buildShareUrl('gift?d=abc', 'https://play.example/elsewhere', '/games/puff/')
    expect(absolute).toBe('https://play.example/games/puff/#gift?d=abc')
  })

  it('rejects an empty bundle', () => {
    expect(decodeGift(encodeGift({ ...gift, quests: [] }))).toBeNull()
  })
})
