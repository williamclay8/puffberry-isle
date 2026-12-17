import { BOX_PRICE, decorById, MATERIALS, pieceById } from '../game/catalog'
import type { BoxTier, Loot } from '../game/types'
import { useGame } from '../state/GameProvider'
import { ChestArt } from '../art/Decor'
import { BottomNav } from '../ui/BottomNav'
import { Button } from '../ui/Bits'

export function lootText(loot: Loot): string {
  if (loot.kind === 'stars') return `${loot.amount} stars`
  if (loot.kind === 'pearls') return `${loot.amount} pearl${loot.amount === 1 ? '' : 's'}`
  if (loot.kind === 'decor') return decorById(loot.id)?.name ?? 'A decoration'
  if (loot.kind === 'material') return MATERIALS.find((item) => item.id === loot.id)?.name ?? 'A treasure'
  return pieceById(loot.id)?.name ?? 'An outfit piece'
}

export function Boxes() {
  const game = useGame()
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Boxes</h1>
          <p className="quiet">Little chests from finished quests, sets, and trades.</p>
        </div>
      </header>
      <div className="page-body">
        {game.save.boxes.length === 0 && <p className="empty">No boxes yet. Every third quest leaves a sprig box.</p>}
        <div className="box-grid">
          {game.save.boxes.map((box) => (
            <button key={box.id} className="box-card" onClick={() => game.openBox(box.id)}>
              <ChestArt tier={box.tier} />
              <span>{box.tier}</span>
            </button>
          ))}
        </div>
        <h2>Trade</h2>
        <div className="stack">
          <Trade tier="sprig" label="Sprig box" cost="40 stars" disabled={game.save.stars < BOX_PRICE.sprig.stars} onBuy={() => game.buyBox('sprig')} />
          <Trade tier="bloom" label="Bloom box" cost="3 pearls" disabled={game.save.pearls < BOX_PRICE.bloom.pearls} onBuy={() => game.buyBox('bloom')} />
          <Trade tier="pearl" label="Pearl box" cost="8 pearls" disabled={game.save.pearls < BOX_PRICE.pearl.pearls} onBuy={() => game.buyBox('pearl')} />
        </div>
        <p className="quiet">You have {game.save.stars} stars and {game.save.pearls} pearls.</p>
      </div>
      <BottomNav />
    </div>
  )
}

function Trade({
  tier,
  label,
  cost,
  disabled,
  onBuy,
}: {
  tier: BoxTier
  label: string
  cost: string
  disabled: boolean
  onBuy: () => void
}) {
  return (
    <div className="trade">
      <ChestArt tier={tier} />
      <div>
        <strong>{label}</strong>
        <p className="quiet">{cost}</p>
      </div>
      <Button tone="cream" disabled={disabled} onClick={onBuy}>
        Trade
      </Button>
    </div>
  )
}
