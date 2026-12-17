import { last7, planProgress, recapLine } from '../game/logic'
import { dayKey } from '../game/time'
import { go } from '../route'
import { useGame } from '../state/GameProvider'
import { Button } from '../ui/Bits'

export function Recap() {
  const game = useGame()
  const today = dayKey(Date.now())
  const done = game.save.quests.filter((quest) => quest.completedAt && dayKey(quest.completedAt) === today)
  const progress = planProgress(game.save, today)
  const claimed = game.save.recapDate === today
  const dots = last7(game.save)
  return (
    <div className="page">
      <header className="page-head">
        <button className="back" onClick={() => go('/')}>Island</button>
        <div>
          <h1>This evening</h1>
          <p className="quiet">{recapLine(game.save.playerName, done.length)}</p>
        </div>
      </header>
      <div className="page-body stack">
        <div className="week">
          {dots.map((day) => (
            <div key={day.date} className={day.count ? 'day on' : 'day'}>
              <i />
              <span>{day.label}</span>
            </div>
          ))}
        </div>
        <p>
          {done.length} finished · +{game.save.today.stars} stars today · streak {game.save.streak}
        </p>
        {progress && <p>{progress.done}/{progress.total} of the daily set{progress.chestClaimed ? ', chest claimed' : ''}.</p>}
        <ul className="list">
          {done.map((quest) => (
            <li key={quest.id} className="plan-row">
              <span>{quest.title}</span>
              <small>{quest.category}</small>
            </li>
          ))}
        </ul>
        {done.length === 0 && <p className="empty">Nothing crossed off yet. The cottage kept the lights on anyway.</p>}
        <Button
          disabled={claimed}
          onClick={() => {
            const stars = game.claimRecap()
            if (stars) game.toast(`Cocoa bonus: +${stars} stars.`)
          }}
        >
          {claimed ? 'Cocoa already sipped' : 'Sip cocoa · +4 stars'}
        </Button>
      </div>
    </div>
  )
}
