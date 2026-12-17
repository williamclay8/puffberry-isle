import { useEffect, useState } from 'react'
import { dayKey } from '../game/time'
import { CATEGORY_TINT, type Quest } from '../game/types'
import { go, useRoute } from '../route'
import { useGame } from '../state/GameProvider'
import { BottomNav } from '../ui/BottomNav'
import { Button, Sheet } from '../ui/Bits'
import { draftFromQuest, emptyDraft, QuestForm } from './QuestForm'

type Tab = 'today' | 'open' | 'done'

export function Quests() {
  const game = useGame()
  const route = useRoute()
  const [tab, setTab] = useState<Tab>('open')
  const [editing, setEditing] = useState<Quest | 'new' | null>(null)
  const [detail, setDetail] = useState<Quest | null>(null)
  const [armedDelete, setArmedDelete] = useState<string | null>(null)
  const today = dayKey(Date.now())
  const plan = game.save.plan && game.save.plan.date === today ? game.save.plan : null

  useEffect(() => {
    if (route.path === '/quests/new') {
      setEditing('new')
      go('/quests')
    }
  }, [route.path])

  const open = game.save.quests.filter((quest) => !quest.completedAt)
  const done = game.save.quests.filter((quest) => quest.completedAt).sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0))
  const todayQuests = plan ? plan.questIds.map((id) => game.save.quests.find((quest) => quest.id === id)).filter((q): q is Quest => !!q) : []
  const rows = tab === 'today' ? todayQuests : tab === 'done' ? done : open
  const live = detail ? game.save.quests.find((quest) => quest.id === detail.id) ?? null : null

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Quests</h1>
          <p className="quiet">{open.length} open · {game.save.today.completed} done today</p>
        </div>
      </header>
      <div className="seg">
        {(['today', 'open', 'done'] as Tab[]).map((item) => (
          <button key={item} className={tab === item ? 'on' : ''} onClick={() => setTab(item)}>
            {item === 'today' ? 'Today' : item === 'open' ? 'Open' : 'Done'}
          </button>
        ))}
      </div>
      <div className="page-body">
        {tab === 'today' && !plan && <p className="empty">Plan a little set and a chest waits at the end of it.</p>}
        {rows.length === 0 && tab !== 'today' && <p className="empty">{tab === 'done' ? 'Finished quests will rest here.' : 'Nothing open. Add one small thing.'}</p>}
        <ul className="list">
          {rows.map((quest, index) => (
            <li key={quest.id}>
              <button className="quest-row" onClick={() => setDetail(quest)}>
                <span className="num">{index + 1}</span>
                <span>
                  <small style={{ color: CATEGORY_TINT[quest.category] }}>
                    {quest.category} · {quest.priority} priority · {quest.pace}
                    {quest.from ? ` · ${quest.from}` : ''}
                  </small>
                  <strong>{quest.title}</strong>
                </span>
                <Caret />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="dock">
        <Button onClick={() => go('/plan')}>Plan my day</Button>
        <Button tone="aqua" onClick={() => setEditing('new')}>
          + One quest
        </Button>
      </div>
      <BottomNav />
      {editing && (
        <Sheet title={editing === 'new' ? 'One quest' : 'Edit quest'} onClose={() => setEditing(null)}>
          <QuestForm
            initial={editing === 'new' ? emptyDraft() : draftFromQuest(editing)}
            submitLabel={editing === 'new' ? 'Add quest' : 'Save quest'}
            onCancel={() => setEditing(null)}
            onSubmit={(draft) => {
              if (editing === 'new') game.addQuest(draft)
              else game.updateQuest(editing.id, draft)
              setEditing(null)
              setDetail(null)
            }}
          />
        </Sheet>
      )}
      {live && (
        <Sheet title={live.title} onClose={() => setDetail(null)}>
          <p className="quiet">
            {live.category} · {live.priority} priority · {live.pace}
            {live.due ? ` · due ${live.due}` : ''}
            {live.repeat !== 'none' ? ` · ${live.repeat}` : ''}
          </p>
          {live.notes && <p>{live.notes}</p>}
          {live.subtasks.length > 0 && (
            <ul className="steps">
              {live.subtasks.map((sub) => (
                <li key={sub.id}>
                  <button className={sub.done ? 'step on' : 'step'} onClick={() => game.toggleSubtask(live.id, sub.id)}>
                    <i />
                    {sub.title}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {!live.completedAt && (
            <div className="split">
              <Button tone="cream" onClick={() => game.moveQuest(live.id, -1)}>Up</Button>
              <Button tone="cream" onClick={() => game.moveQuest(live.id, 1)}>Down</Button>
            </div>
          )}
          <div className="split">
            {!live.completedAt && <Button onClick={() => { game.completeQuest(live.id); setDetail(null) }}>I did it!</Button>}
            <Button tone="aqua" onClick={() => setEditing(live)}>Edit</Button>
          </div>
          {armedDelete === live.id ? (
            <div className="stack">
              <p>Delete “{live.title}”? It leaves this phone.</p>
              <div className="split">
                <Button tone="cream" onClick={() => setArmedDelete(null)}>Keep it</Button>
                <Button
                  data-testid="confirm-delete"
                  onClick={() => {
                    game.deleteQuest(live.id)
                    setDetail(null)
                    setArmedDelete(null)
                  }}
                >
                  Delete
                </Button>
              </div>
            </div>
          ) : (
            <Button tone="ghost" data-testid="delete-quest" onClick={() => setArmedDelete(live.id)}>
              Delete quest
            </Button>
          )}
        </Sheet>
      )}
    </div>
  )
}

function Caret() {
  return (
    <svg viewBox="0 0 12 12" className="caret" aria-hidden>
      <path d="M4 2 l4 4 l-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}
