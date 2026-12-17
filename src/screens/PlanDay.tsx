import { useState } from 'react'
import { go } from '../route'
import { useGame } from '../state/GameProvider'
import { Button } from '../ui/Bits'

export function PlanDay() {
  const game = useGame()
  const open = game.save.quests.filter((quest) => !quest.completedAt)
  const [size, setSize] = useState<3 | 5>(game.save.plan?.size ?? 3)
  const [ids, setIds] = useState<string[]>(() => {
    const todayIds = game.save.plan?.questIds ?? []
    return todayIds.filter((id) => open.some((quest) => quest.id === id)).slice(0, 5)
  })
  const toggle = (id: string) => {
    setIds((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id)
      if (current.length >= size) return current
      return [...current, id]
    })
  }
  const move = (index: number, dir: -1 | 1) => {
    setIds((current) => {
      const next = current.slice()
      const swap = index + dir
      if (swap < 0 || swap >= next.length) return current
      ;[next[index], next[swap]] = [next[swap], next[index]]
      return next
    })
  }
  return (
    <div className="page">
      <header className="page-head">
        <button className="back" onClick={() => go('/quests')}>Back</button>
        <div>
          <h1>Plan my day</h1>
          <p className="quiet">Choose {size}. Finish the set for a bloom chest and a pearl.</p>
        </div>
      </header>
      <div className="page-body">
        <div className="seg">
          <button className={size === 3 ? 'on' : ''} onClick={() => { setSize(3); setIds((current) => current.slice(0, 3)) }}>3 quests</button>
          <button className={size === 5 ? 'on' : ''} onClick={() => setSize(5)}>5 quests</button>
        </div>
        <h2>In today’s set · {ids.length}/{size}</h2>
        <ul className="list">
          {ids.map((id, index) => {
            const quest = open.find((item) => item.id === id)
            if (!quest) return null
            return (
              <li key={id} className="plan-row">
                <span>{index + 1}. {quest.title}</span>
                <span>
                  <button onClick={() => move(index, -1)} aria-label="Move up">↑</button>
                  <button onClick={() => move(index, 1)} aria-label="Move down">↓</button>
                </span>
              </li>
            )
          })}
        </ul>
        <h2>Open quests</h2>
        <ul className="list">
          {open.map((quest) => (
            <li key={quest.id}>
              <button className={ids.includes(quest.id) ? 'quest-row picked' : 'quest-row'} onClick={() => toggle(quest.id)}>
                <span className={ids.includes(quest.id) ? 'check on' : 'check'} />
                <span>
                  <small>{quest.category}</small>
                  <strong>{quest.title}</strong>
                </span>
              </button>
            </li>
          ))}
        </ul>
        {open.length === 0 && <p className="empty">Add a quest before planning the day.</p>}
      </div>
      <div className="dock single">
        <Button
          onClick={() => {
            game.setPlan(size, ids)
            go('/')
          }}
          disabled={ids.length === 0}
        >
          Save today’s set
        </Button>
      </div>
    </div>
  )
}
