import { useMemo, useState } from 'react'
import { COLLECTIONS, ownedInCollection, pieceById } from '../game/catalog'
import type { Wearing } from '../game/types'
import { useGame } from '../state/GameProvider'
import { Mascot } from '../art/Mascot'
import { BottomNav } from '../ui/BottomNav'
import { Button } from '../ui/Bits'

export function Outfits() {
  const game = useGame()
  const [filter, setFilter] = useState('all')
  const [selected, setSelected] = useState(COLLECTIONS[0].id)
  const [preview, setPreview] = useState<Wearing>(game.save.wearing)
  const collection = COLLECTIONS.find((item) => item.id === selected) ?? COLLECTIONS[0]
  const visible = filter === 'all' ? COLLECTIONS : COLLECTIONS.filter((item) => item.id === filter)
  const wearingNow = sameWear(preview, game.save.wearing)
  const previewLook = useMemo(() => preview, [preview])

  const togglePiece = (id: string) => {
    const piece = pieceById(id)
    if (!piece || !game.save.ownedPieces.includes(id)) return
    setPreview((current) => ({ ...current, [piece.slot]: current[piece.slot] === id ? undefined : id }))
  }

  return (
    <div className="page">
      <header className="page-head slim">
        <h1>Outfits</h1>
        <p className="quiet">{game.save.pearls} pearls to spend</p>
      </header>
      <div className="podium">
        <Mascot look={game.save.mascot} wearing={previewLook} size={150} />
      </div>
      <div className="page-body">
        <label className="field inline">
          <span className="label">Collection</span>
          <select value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="all">All collections</option>
            {COLLECTIONS.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
        </label>
        <div className="grid-3">
          {visible.map((item) => {
            const count = ownedInCollection(game.save.ownedPieces, item.id)
            const look: Wearing = {}
            for (const piece of item.pieces) look[piece.slot] = piece.id
            return (
              <button key={item.id} className={item.id === selected ? 'collection on' : 'collection'} onClick={() => setSelected(item.id)}>
                {count === item.pieces.length && <span className="mine">Mine</span>}
                <Mascot look={game.save.mascot} wearing={look} size={78} />
                <strong>{item.name}</strong>
                <small>{count}/{item.pieces.length}</small>
              </button>
            )
          })}
        </div>
        <p className="quiet">{collection.blurb}</p>
        <div className="piece-row">
          {collection.pieces.map((piece) => {
            const owned = game.save.ownedPieces.includes(piece.id)
            const on = preview[piece.slot] === piece.id
            return (
              <button
                key={piece.id}
                className={owned ? (on ? 'piece owned on' : 'piece owned') : 'piece locked'}
                onClick={() => {
                  if (owned) togglePiece(piece.id)
                  else if (game.buyPiece(piece.id)) setPreview((current) => ({ ...current, [piece.slot]: piece.id }))
                }}
              >
                <b>{piece.name}</b>
                <small>{owned ? (on ? 'Wearing' : 'Yours') : `${piece.pearls} pearls`}</small>
              </button>
            )
          })}
        </div>
      </div>
      <div className="dock">
        <Button disabled={wearingNow} onClick={() => game.setWearing(preview)}>
          Save
        </Button>
        <div className={wearingNow ? 'wearing on' : 'wearing'}>{wearingNow ? 'Wearing' : 'Not saved'}</div>
      </div>
      <BottomNav />
    </div>
  )
}

function sameWear(a: Wearing, b: Wearing) {
  return a.hat === b.hat && a.top === b.top && a.neck === b.neck && a.held === b.held
}
