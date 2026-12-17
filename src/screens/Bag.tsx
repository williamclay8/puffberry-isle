import { DECOR, MATERIALS, decorById } from '../game/catalog'
import { go } from '../route'
import { useGame } from '../state/GameProvider'
import { DecorGlyph } from '../art/Decor'
import { BottomNav } from '../ui/BottomNav'
import { Button } from '../ui/Bits'

export function Bag() {
  const game = useGame()
  const owned = DECOR.filter((item) => game.save.decorOwned.includes(item.id))
  const treasures = MATERIALS.filter((item) => (game.save.materials[item.id] ?? 0) > 0)
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Bag</h1>
          <p className="quiet">Decorations to set on the island, and little treasures.</p>
        </div>
      </header>
      <div className="page-body">
        <h2>Decorations</h2>
        {owned.length === 0 && <p className="empty">Boxes and focus hours leave things here.</p>}
        <div className="bag-grid">
          {owned.map((item) => {
            const placed = game.save.placements.find((spot) => spot.decorId === item.id)
            return (
              <article key={item.id} className="bag-item">
                <DecorGlyph id={item.id} />
                <strong>{item.name}</strong>
                <p className="quiet">{placed ? 'On the island' : item.blurb}</p>
                <Button
                  tone="cream"
                  onClick={() => {
                    game.setPlaceMode(item.id)
                    go('/')
                  }}
                >
                  {placed ? 'Move' : 'Place'}
                </Button>
              </article>
            )
          })}
        </div>
        <h2>Treasures</h2>
        {treasures.length === 0 && <p className="empty">Sprig boxes sometimes hold ribbons and berries.</p>}
        <ul className="list">
          {treasures.map((item) => (
            <li key={item.id} className="plan-row">
              <span>{item.name}</span>
              <b>×{game.save.materials[item.id]}</b>
            </li>
          ))}
        </ul>
        {game.placeDecorId && <p className="quiet">Placing {decorById(game.placeDecorId)?.name}.</p>}
      </div>
      <BottomNav />
    </div>
  )
}
