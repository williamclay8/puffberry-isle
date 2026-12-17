import { useState } from 'react'
import { decodeGift } from '../game/share'
import { go } from '../route'
import { useGame } from '../state/GameProvider'
import { Button, Sheet } from '../ui/Bits'
import type { Letter } from '../game/types'

export function Mail() {
  const game = useGame()
  const [code, setCode] = useState('')
  const [open, setOpen] = useState<Letter | null>(null)
  const live = open ? game.save.letters.find((letter) => letter.id === open.id) ?? null : null
  return (
    <div className="page">
      <header className="page-head">
        <button className="back" onClick={() => go('/')}>Island</button>
        <div>
          <h1>Mailbox</h1>
          <p className="quiet">Letters from {game.save.giverName} land here.</p>
        </div>
      </header>
      <div className="page-body">
        {game.save.letters.length === 0 && <p className="empty">The mailbox is quiet. A shared quest link becomes a letter.</p>}
        <ul className="list">
          {game.save.letters.map((letter) => (
            <li key={letter.id}>
              <button
                className="quest-row"
                onClick={() => {
                  setOpen(letter)
                  game.readLetter(letter.id)
                }}
              >
                <span className={letter.read ? 'seal' : 'seal unread'} />
                <span>
                  <small>{letter.from}</small>
                  <strong>{letter.questTitles[0]}{letter.questTitles.length > 1 ? ` +${letter.questTitles.length - 1}` : ''}</strong>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <h2>I have a letter code</h2>
        <textarea value={code} onChange={(event) => setCode(event.target.value)} rows={3} placeholder="Paste a link or code from Clay" />
        <Button
          onClick={() => {
            const gift = decodeGift(code)
            if (!gift) {
              game.toast('That letter could not be read.')
              return
            }
            const status = game.acceptGift(gift)
            if (status === 'duplicate') game.toast('That letter is already on the island.')
            else {
              game.toast(`Quests from ${gift.from} are in the log.`)
              setCode('')
            }
          }}
        >
          Accept letter
        </Button>
      </div>
      {live && (
        <Sheet title={`From ${live.from}`} onClose={() => setOpen(null)}>
          <article className="paper">
            <p>{live.note}</p>
            <ul>
              {live.questTitles.map((title) => (
                <li key={title}>{title}</li>
              ))}
            </ul>
            <p className="quiet">These are already in the quest log.</p>
          </article>
          <Button onClick={() => go('/quests')}>See quests</Button>
        </Sheet>
      )}
    </div>
  )
}
