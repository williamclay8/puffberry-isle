import { MiniIsle } from '../art/MiniIsle'
import { ISLANDS } from '../game/catalog'
import { islandDisplayName, levelInfo } from '../game/logic'
import { go } from '../route'
import { useGame } from '../state/GameProvider'
import { BottomNav } from '../ui/BottomNav'
import { Button } from '../ui/Bits'

export function Fly() {
  const game = useGame()
  const level = levelInfo(game.save.xp).level
  return (
    <div className="page fly-page">
      <header className="page-head">
        <div>
          <h1>Fly</h1>
          <p className="quiet">Level {level}. New islands wake up as you do.</p>
        </div>
      </header>
      <div className="page-body">
        {ISLANDS.map((island) => {
          const unlocked = game.save.unlockedIslands.includes(island.id)
          const here = game.save.currentIsland === island.id
          const name = island.id === 'cove' ? islandDisplayName(game.save, 'cove') : island.name
          return (
            <article key={island.id} className={here ? 'island-card here' : 'island-card'}>
              <MiniIsle id={island.id} />
              <div>
                <h2>{name}</h2>
                <p className="quiet">{island.blurb}</p>
                {here && <span className="here-tag">You are here</span>}
                {!unlocked && <span className="lock-tag">Opens at level {island.level}</span>}
              </div>
              <Button
                tone={here ? 'cream' : 'pink'}
                disabled={!unlocked || here}
                onClick={() => {
                  if (game.travel(island.id)) go('/')
                }}
              >
                {here ? 'Home' : unlocked ? 'Travel' : 'Locked'}
              </Button>
            </article>
          )
        })}
      </div>
      <BottomNav />
    </div>
  )
}
