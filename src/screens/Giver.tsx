import { useState } from 'react'
import { CATEGORIES, PACES, PRIORITIES, type Category, type Gift, type Pace, type Priority } from '../game/types'
import { giftShareUrl } from '../game/share'
import { go } from '../route'
import { useGame } from '../state/GameProvider'
import { Button, Chips } from '../ui/Bits'

interface Row {
  title: string
  category: Category
  priority: Priority
  pace: Pace
}

const blank = (): Row => ({ title: '', category: 'Life', priority: 'Normal', pace: 'Steady' })

export function Giver() {
  const game = useGame()
  const [from, setFrom] = useState(game.save.giverName || 'Clay')
  const [note, setNote] = useState('A little quest, whenever you are ready.')
  const [rows, setRows] = useState<Row[]>([blank()])
  const [link, setLink] = useState('')

  const build = (): Gift | null => {
    const quests = rows
      .map((row) => ({ ...row, title: row.title.trim() }))
      .filter((row) => row.title)
      .slice(0, 8)
    if (!quests.length) return null
    return {
      v: 1,
      from: from.trim() || 'Clay',
      note: note.trim(),
      sentAt: Date.now(),
      quests: quests.map((row) => ({ ...row, repeat: 'none' as const })),
    }
  }

  const publish = () => {
    const gift = build()
    if (!gift) {
      game.toast('Add at least one quest.')
      return null
    }
    const url = giftShareUrl(gift, window.location.href, import.meta.env.BASE_URL)
    setLink(url)
    return url
  }

  return (
    <div className="page giver">
      <header className="page-head">
        {game.save.onboarded && (
          <button className="back" onClick={() => go('/')}>
            Island
          </button>
        )}
        <div>
          <h1>Quest desk</h1>
          <p className="quiet">Write something for {game.save.playerName}. The link itself carries the quests. Nothing is sent to a server.</p>
        </div>
      </header>
      <div className="page-body stack">
        <label className="field">
          Your name
          <input data-testid="giver-from" value={from} maxLength={40} onChange={(e) => setFrom(e.target.value)} />
        </label>
        <label className="field">
          A note
          <textarea value={note} maxLength={280} rows={2} onChange={(e) => setNote(e.target.value)} />
        </label>
        {rows.map((row, index) => (
          <fieldset key={index} className="giver-card">
            <legend>Quest {index + 1}</legend>
            <input
              data-testid={index === 0 ? 'giver-title' : undefined}
              value={row.title}
              maxLength={80}
              placeholder="A walk around the block"
              onChange={(e) => setRows(rows.map((item, i) => (i === index ? { ...item, title: e.target.value } : item)))}
            />
            <Chips label="Category" value={row.category} options={CATEGORIES} onChange={(category) => setRows(rows.map((item, i) => (i === index ? { ...item, category } : item)))} />
            <Chips label="Priority" value={row.priority} options={PRIORITIES} onChange={(priority) => setRows(rows.map((item, i) => (i === index ? { ...item, priority } : item)))} />
            <Chips label="Pace" value={row.pace} options={PACES} onChange={(pace) => setRows(rows.map((item, i) => (i === index ? { ...item, pace } : item)))} />
            {rows.length > 1 && (
              <button type="button" className="texty" onClick={() => setRows(rows.filter((_, i) => i !== index))}>
                Remove
              </button>
            )}
          </fieldset>
        ))}
        {rows.length < 8 && (
          <Button tone="cream" onClick={() => setRows([...rows, blank()])}>
            + Another quest
          </Button>
        )}
        <Button
          data-testid="giver-copy"
          onClick={async () => {
            const url = publish()
            if (!url) return
            try {
              await navigator.clipboard.writeText(url)
              game.toast('Link copied.')
            } catch {
              game.toast('Link is ready below. Press and hold to copy.')
            }
          }}
        >
          Copy link for {game.save.playerName}
        </Button>
        <Button
          tone="aqua"
          onClick={async () => {
            const url = publish()
            if (!url) return
            if (navigator.share) {
              try {
                await navigator.share({ title: `A quest for ${game.save.playerName}`, url })
              } catch {
                /* dismissed share sheet */
              }
            } else {
              game.toast('Sharing is not on this browser. The link is below.')
            }
          }}
        >
          Share…
        </Button>
        {link && (
          <label className="field">
            Link
            <textarea data-testid="share-link" readOnly value={link} rows={4} onFocus={(e) => e.currentTarget.select()} />
          </label>
        )}
      </div>
    </div>
  )
}
