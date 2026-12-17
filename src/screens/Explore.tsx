import { useEffect, useState } from 'react'
import { decorById, islandById, NPCS } from '../game/catalog'
import { islandDisplayName, levelInfo, pickNextQuest, planProgress, weekCount } from '../game/logic'
import { suggestSteps } from '../game/suggestions'
import { formatClock, skyMood } from '../game/time'
import { CATEGORY_TINT, type Quest } from '../game/types'
import { go } from '../route'
import { useGame } from '../state/GameProvider'
import { DecorGlyph } from '../art/Decor'
import { IslandScene } from '../art/IslandScene'
import { Mascot } from '../art/Mascot'
import { Npc } from '../art/Npc'
import { BottomNav } from '../ui/BottomNav'
import { Button, Hearts, Sheet } from '../ui/Bits'

export function Explore() {
  const game = useGame()
  const { save } = game
  const sky = skyMood()
  const [tab, setTab] = useState<'quest' | 'fun'>('quest')
  const [clock, setClock] = useState(() => formatClock())
  const [levelOpen, setLevelOpen] = useState(false)
  const [askOpen, setAskOpen] = useState(false)
  const [npcOpen, setNpcOpen] = useState(false)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [lineIndex, setLineIndex] = useState(0)
  const [starPop, setStarPop] = useState(false)
  const next = pickNextQuest(save)
  const progress = planProgress(save)
  const npc = NPCS[islandById(save.currentIsland).npc]
  const placements = save.placements.filter((item) => item.islandId === save.currentIsland)
  const info = levelInfo(save.xp)

  useEffect(() => {
    const id = window.setInterval(() => setClock(formatClock()), 30_000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    const id = window.setInterval(() => setLineIndex((index) => index + 1), 8000)
    return () => window.clearInterval(id)
  }, [npc.id])

  useEffect(() => {
    setStarPop(true)
    const id = window.setTimeout(() => setStarPop(false), 500)
    return () => window.clearTimeout(id)
  }, [save.stars])

  const finish = (quest: Quest) => {
    if (quest.subtasks.some((sub) => !sub.done)) setConfirmId(quest.id)
    else game.completeQuest(quest.id)
  }

  return (
    <div className="explore">
      <div
        className={`scene phase-${sky.phase}`}
        onClick={(event) => {
          if (!game.placeDecorId) return
          const rect = event.currentTarget.getBoundingClientRect()
          game.placeDecor(
            ((event.clientX - rect.left) / rect.width) * 100,
            ((event.clientY - rect.top) / rect.height) * 100,
          )
        }}
      >
        <IslandScene islandId={save.currentIsland} phase={sky.phase} winter={sky.snow} />
        {placements.map((item) => (
          <button
            key={item.id}
            className="placed"
            style={{ left: `${item.x}%`, top: `${item.y}%` }}
            onClick={(event) => {
              event.stopPropagation()
              game.removePlacement(item.id)
            }}
            aria-label={`Pick up ${decorById(item.decorId)?.name ?? 'decoration'}`}
          >
            <DecorGlyph id={item.decorId} />
          </button>
        ))}
        <div className={game.reward ? 'mascot-wrap celebrate' : 'mascot-wrap'}>
          <Mascot look={save.mascot} wearing={save.wearing} size={168} />
        </div>
        <button className="npc-wrap" onClick={(event) => { event.stopPropagation(); setNpcOpen(true) }} aria-label={npc.name}>
          <Npc id={npc.id} />
        </button>
        <button className="npc-bubble" onClick={(event) => { event.stopPropagation(); setNpcOpen(true) }}>
          <b>{npc.name}</b>
          <span>{npc.lines[lineIndex % npc.lines.length]}</span>
        </button>
        <header className="topbar">
          <button className="island-pill" onClick={() => go('/fly')}>
            <MapMark />
            <span>
              <strong>{islandDisplayName(save)}</strong>
              <small data-testid="clock">
                {clock.time} {clock.zone}
              </small>
            </span>
            <Caret />
          </button>
          <div className="top-actions">
            <div className={starPop ? 'star-pill pop' : 'star-pill'}>
              <StarIcon /> {save.stars}
            </div>
            <button className="icon-btn" aria-label="Mailbox" onClick={() => go('/mail')}>
              <MailIcon />
              {save.letters.some((letter) => !letter.read) && <em className="dot" />}
            </button>
            <button className="icon-btn" aria-label="Settings" onClick={() => go('/settings')}>
              <GearIcon />
            </button>
          </div>
        </header>
        <div className="hud-row">
          <button className="level-pill" onClick={() => setLevelOpen(true)}>
            <span>Lv. {info.level}</span>
            <Hearts n={save.hearts} />
          </button>
          <button className="ask-pill" onClick={() => setAskOpen(true)}>
            <span className="qmark">?</span> Ask
          </button>
        </div>
        {game.placeDecorId && (
          <div className="place-banner" onClick={(event) => event.stopPropagation()}>
            <span>Tap the grass for {decorById(game.placeDecorId)?.name}</span>
            <button onClick={() => game.setPlaceMode(null)}>Cancel</button>
          </div>
        )}
      </div>
      {!game.placeDecorId && (
        <section className="qcard" aria-label="Next quest">
          <div className="qcard-tabs">
            <button className={tab === 'quest' ? 'tab-pill on' : 'tab-pill'} onClick={() => setTab('quest')}>
              <BookIcon /> Next quest {progress ? `${progress.done}/${progress.total}` : ''}
            </button>
            <button className={tab === 'fun' ? 'tab-pill on' : 'tab-pill'} onClick={() => setTab('fun')}>
              <SunMini /> Island fun
            </button>
          </div>
          {tab === 'quest' ? (
            <QuestPane quest={next} onDone={finish} passes={save.passesLeft} onPass={(id) => game.passQuest(id)} onToggle={game.toggleSubtask} />
          ) : (
            <div className="fun-pane">
              <p>{sky.label}</p>
              <p>
                {progress
                  ? progress.chestClaimed
                    ? 'Today’s chest is already tucked in Boxes.'
                    : `${progress.done} of ${progress.total} planned. A bloom chest waits at the end.`
                  : 'Plan a little set and a chest waits at the end.'}
              </p>
              <div className="split">
                <Button tone="aqua" onClick={() => go('/focus')}>
                  Focus timer
                </Button>
                <Button tone="cream" onClick={() => go('/recap')}>
                  Evening recap
                </Button>
              </div>
            </div>
          )}
        </section>
      )}
      <BottomNav />
      {levelOpen && (
        <Sheet title={`${save.playerName}’s glow`} onClose={() => setLevelOpen(false)}>
          <p className="quiet">
            Level {info.level} · {info.into}/{info.need} xp to the next
          </p>
          <div className="level-bar">
            <span style={{ width: `${Math.min(100, (info.into / info.need) * 100)}%` }} />
          </div>
          <p>
            Streak {save.streak} {save.streak === 1 ? 'day' : 'days'} · {weekCount(save)} quests these last 7 days · {save.pearls} pearls
          </p>
          <div className="split">
            <Button tone="cream" onClick={() => go('/stickers')}>
              Sticker book
            </Button>
            <Button tone="aqua" onClick={() => go('/recap')}>
              Today’s recap
            </Button>
          </div>
        </Sheet>
      )}
      {askOpen && <AskSheet quest={next} onClose={() => setAskOpen(false)} />}
      {npcOpen && (
        <Sheet title={npc.name} onClose={() => setNpcOpen(false)}>
          <div className="npc-sheet">
            <Npc id={npc.id} size={96} />
            <p>{npc.lines[lineIndex % npc.lines.length]}</p>
          </div>
          <div className="split">
            <Button
              tone="cream"
              onClick={() => {
                const fresh = game.greet()
                if (fresh) game.toast(`${npc.name} glows a little brighter.`)
              }}
            >
              Say hello
            </Button>
            <Button
              onClick={() => {
                const title = game.acceptNpcQuest()
                setNpcOpen(false)
                if (title) go('/quests')
              }}
            >
              Tiny favor
            </Button>
          </div>
        </Sheet>
      )}
      {confirmId && (
        <Sheet title="Finish this quest?" onClose={() => setConfirmId(null)}>
          <p>A few steps are still open. You can finish anyway.</p>
          <div className="split">
            <Button tone="cream" onClick={() => setConfirmId(null)}>
              Not yet
            </Button>
            <Button
              onClick={() => {
                game.completeQuest(confirmId)
                setConfirmId(null)
              }}
            >
              I did it
            </Button>
          </div>
        </Sheet>
      )}
    </div>
  )
}

function QuestPane({
  quest,
  passes,
  onDone,
  onPass,
  onToggle,
}: {
  quest: Quest | null
  passes: number
  onDone: (quest: Quest) => void
  onPass: (id: string) => void
  onToggle: (questId: string, subId: string) => void
}) {
  if (!quest) {
    return (
      <div className="qcard-body">
        <div>
          <div className="q-kicker">The day is clear</div>
          <h3 className="q-title">Add a quest when you are ready</h3>
        </div>
        <Button onClick={() => go('/quests/new')}>+ One quest</Button>
      </div>
    )
  }
  return (
    <>
      <div className="qcard-body">
        <div>
          <div className="q-kicker" style={{ color: CATEGORY_TINT[quest.category] }}>
            {quest.category}
            {quest.from ? ` · from ${quest.from}` : ''}
          </div>
          <h3 className="q-title" data-testid="quest-title">
            {quest.title}
          </h3>
          {quest.due && <p className="quiet">Due {quest.due}{quest.dueTime ? ` · ${quest.dueTime}` : ''}</p>}
        </div>
        <div className="q-actions">
          <Button data-testid="did-it" onClick={() => onDone(quest)}>
            <Check /> I did it!
          </Button>
          <Button data-testid="pass" tone="aqua" onClick={() => onPass(quest.id)} disabled={passes <= 0}>
            Pass {passes}
          </Button>
        </div>
      </div>
      {quest.subtasks.length > 0 && (
        <ul className="steps">
          {quest.subtasks.map((sub) => (
            <li key={sub.id}>
              <button className={sub.done ? 'step on' : 'step'} onClick={() => onToggle(quest.id, sub.id)}>
                <i />
                {sub.title}
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

function AskSheet({ quest, onClose }: { quest: Quest | null; onClose: () => void }) {
  const game = useGame()
  const steps = quest ? suggestSteps(quest) : ['Name the quest first', 'Make the first step tiny', 'Stop while it still feels kind']
  return (
    <Sheet title="Ask" onClose={onClose}>
      <p className="quiet">{quest ? `For “${quest.title}”` : 'Add a quest, then I can break it into steps.'}</p>
      <ol className="suggest">
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      {quest && (
        <Button
          onClick={() => {
            const existing = new Set(quest.subtasks.map((sub) => sub.title))
            const merged = [...quest.subtasks.map((sub) => sub.title), ...steps.filter((step) => !existing.has(step))].slice(0, 8)
            game.updateQuest(quest.id, {
              title: quest.title,
              category: quest.category,
              priority: quest.priority,
              pace: quest.pace,
              due: quest.due,
              dueTime: quest.dueTime,
              repeat: quest.repeat,
              notes: quest.notes,
              from: quest.from,
              subtasks: merged,
            })
            game.toast('Steps added to the quest.')
            onClose()
          }}
        >
          Add these steps
        </Button>
      )}
    </Sheet>
  )
}

function MapMark() {
  return (
    <svg viewBox="0 0 24 24" className="mini" aria-hidden>
      <path d="M4 6 l6 -2 l4 2 l6 -2 v14 l-6 2 l-4 -2 l-6 2z" fill="#8fd4e4" stroke="#3aabb0" />
    </svg>
  )
}
function Caret() {
  return (
    <svg viewBox="0 0 12 12" className="caret" aria-hidden>
      <path d="M2 4 l4 4 l4 -4" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}
function StarIcon() {
  return (
    <svg viewBox="0 0 20 20" className="mini" aria-hidden>
      <path d="M10 2 l2 5 h5 l-4 3 l2 5 l-5 -3 l-5 3 l2 -5 l-4 -3 h5z" fill="#f5c14b" />
    </svg>
  )
}
function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" className="mini" aria-hidden>
      <rect x="3" y="6" width="18" height="12" rx="3" fill="#fff" stroke="#e07aa8" />
      <path d="M4 8 l8 6 l8 -6" fill="none" stroke="#e07aa8" />
    </svg>
  )
}
function GearIcon() {
  return (
    <svg viewBox="0 0 24 24" className="mini" aria-hidden>
      <circle cx="12" cy="12" r="3" fill="none" stroke="#8a6d84" strokeWidth="2" />
      <path d="M12 4 v3 M12 17 v3 M4 12 h3 M17 12 h3 M6 6 l2 2 M16 16 l2 2 M18 6 l-2 2 M8 16 l-2 2" stroke="#8a6d84" strokeWidth="1.6" />
    </svg>
  )
}
function BookIcon() {
  return (
    <svg viewBox="0 0 20 20" className="mini" aria-hidden>
      <path d="M4 3 h8 a3 3 0 0 1 3 3 v11 H7 a3 3 0 0 0 -3 3z" fill="#f7c6d8" />
    </svg>
  )
}
function SunMini() {
  return (
    <svg viewBox="0 0 20 20" className="mini" aria-hidden>
      <circle cx="10" cy="10" r="4" fill="#f6d56a" />
      <path d="M10 2 v3 M10 15 v3 M2 10 h3 M15 10 h3" stroke="#e2b15a" />
    </svg>
  )
}
function Check() {
  return (
    <svg viewBox="0 0 16 16" className="mini" aria-hidden>
      <path d="M3 8 l3 3 l7 -7" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  )
}
