import { useEffect, useRef, useState } from 'react'
import { go } from '../route'
import { useGame } from '../state/GameProvider'
import { PlantArt } from '../art/Decor'
import { Button } from '../ui/Bits'

const KEY = 'puffberry-focus'

export function Focus() {
  const game = useGame()
  const [preset, setPreset] = useState(25)
  const [running, setRunning] = useState<{ end: number; total: number } | null>(null)
  const [left, setLeft] = useState(25 * 60)
  const finished = useRef(false)

  useEffect(() => {
    const raw = sessionStorage.getItem(KEY)
    if (!raw) return
    try {
      const data = JSON.parse(raw) as { end: number; total: number }
      if (data.end > Date.now()) setRunning(data)
      else sessionStorage.removeItem(KEY)
    } catch {
      sessionStorage.removeItem(KEY)
    }
  }, [])

  useEffect(() => {
    if (!running) return
    const tick = () => {
      const secs = Math.max(0, Math.ceil((running.end - Date.now()) / 1000))
      setLeft(secs)
      if (secs <= 0 && !finished.current) {
        finished.current = true
        sessionStorage.removeItem(KEY)
        const result = game.finishFocus()
        game.toast(result.decor ? `+${result.stars} stars, and a flower pot is in your bag.` : `+${result.stars} stars. The plant kept you company.`)
        setRunning(null)
      }
    }
    tick()
    const id = window.setInterval(tick, 250)
    return () => window.clearInterval(id)
  }, [running, game])

  const total = running?.total ?? preset * 60
  const stage = running ? Math.min(4, Math.floor((1 - left / total) * 5)) : 0
  const mins = String(Math.floor(left / 60)).padStart(2, '0')
  const secs = String(left % 60).padStart(2, '0')

  return (
    <div className="page focus-page">
      <header className="page-head">
        <button className="back" onClick={() => go('/')}>Island</button>
        <div>
          <h1>Focus</h1>
          <p className="quiet">The plant grows while you stay with one thing.</p>
        </div>
      </header>
      <div className="page-body focus-body">
        <PlantArt stage={stage} />
        <p className="clock-face">{mins}:{secs}</p>
        {!running && (
          <div className="seg">
            {[5, 15, 25].map((minutes) => (
              <button
                key={minutes}
                className={preset === minutes ? 'on' : ''}
                onClick={() => {
                  setPreset(minutes)
                  setLeft(minutes * 60)
                }}
              >
                {minutes} min
              </button>
            ))}
          </div>
        )}
        {!running ? (
          <Button
            onClick={() => {
              finished.current = false
              const totalSecs = preset * 60
              const next = { end: Date.now() + totalSecs * 1000, total: totalSecs }
              sessionStorage.setItem(KEY, JSON.stringify(next))
              setRunning(next)
            }}
          >
            Begin
          </Button>
        ) : (
          <Button
            tone="cream"
            onClick={() => {
              sessionStorage.removeItem(KEY)
              setRunning(null)
              setLeft(preset * 60)
              game.toast('The sprout will wait.')
            }}
          >
            Stop for now
          </Button>
        )}
      </div>
    </div>
  )
}
