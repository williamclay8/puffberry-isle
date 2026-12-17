import { STICKERS } from '../game/catalog'
import { weekCount } from '../game/logic'
import { go } from '../route'
import { useGame } from '../state/GameProvider'

export function Stickers() {
  const { save } = useGame()
  const unlocked = Object.keys(save.achievements).length
  return (
    <div className="page">
      <header className="page-head">
        <button className="back" onClick={() => go('/')}>Island</button>
        <div>
          <h1>Sticker book</h1>
          <p className="quiet">{unlocked} of {STICKERS.length} · {weekCount(save)} quests in the last 7 days · {save.totalCompleted} all together</p>
        </div>
      </header>
      <div className="page-body">
        <div className="sticker-grid">
          {STICKERS.map((sticker) => {
            const got = save.achievements[sticker.id]
            return (
              <article key={sticker.id} className={got ? 'sticker' : 'sticker locked'}>
                <span>{got ? '✿' : ''}</span>
                <strong>{got ? sticker.name : '???'}</strong>
                <small>{sticker.hint}</small>
              </article>
            )
          })}
        </div>
      </div>
    </div>
  )
}
