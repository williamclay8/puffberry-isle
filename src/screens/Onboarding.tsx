import { useState } from 'react'
import { STARTER_TITLES, ACCENTS, CHARMS, FURS, type AccentId, type CharmId, type FurId } from '../game/types'
import { useGame } from '../state/GameProvider'
import { Mascot } from '../art/Mascot'
import { Button } from '../ui/Bits'

export function Onboarding() {
  const game = useGame()
  const [step, setStep] = useState(0)
  const [playerName, setPlayerName] = useState(game.save.playerName || 'Sophia')
  const [islandName, setIslandName] = useState(game.save.islandName || 'Cloudberry Cove')
  const [giverName, setGiverName] = useState(game.save.giverName || 'Clay')
  const [mascotName, setMascotName] = useState('Puff')
  const [fur, setFur] = useState<FurId>('cream')
  const [accent, setAccent] = useState<AccentId>('berry')
  const [charm, setCharm] = useState<CharmId>('holly')
  const [starters, setStarters] = useState([...STARTER_TITLES])
  const look = { name: mascotName || 'Puff', fur, accent, charm }

  return (
    <div className="onboard">
      <div className="onboard-sky">
        <Mascot look={look} size={step === 1 ? 200 : 140} />
      </div>
      <div className="onboard-card">
        <div className="dots" aria-hidden>
          {[0, 1, 2].map((dot) => (
            <i key={dot} className={dot === step ? 'on' : ''} />
          ))}
        </div>
        {step === 0 && (
          <>
            <h1>This island is yours, {playerName.trim() || 'friend'}.</h1>
            <p className="quiet">Real tasks become quests. Finishing them lights the cottage and fills the wardrobe.</p>
            <label className="field">Your name
              <input data-testid="player-name" value={playerName} maxLength={24} onChange={(e) => setPlayerName(e.target.value)} />
            </label>
            <label className="field">Island name
              <input data-testid="island-name" value={islandName} maxLength={32} onChange={(e) => setIslandName(e.target.value)} />
            </label>
            <div className="chips">
              {['Cloudberry Cove', 'Lantern Lane', 'Peachmilk Bay'].map((name) => (
                <button type="button" key={name} className={islandName === name ? 'chip on' : 'chip'} onClick={() => setIslandName(name)}>
                  {name}
                </button>
              ))}
            </div>
            <label className="field">Who sends you quests?
              <input data-testid="giver-name" value={giverName} maxLength={24} onChange={(e) => setGiverName(e.target.value)} />
            </label>
            <Button data-testid="onboard-next" onClick={() => setStep(1)}>Next</Button>
          </>
        )}
        {step === 1 && (
          <>
            <h1>Meet your puffpup.</h1>
            <p className="quiet">A cloud-eared pup who waits on the path, not a hurry.</p>
            <label className="field">Name
              <input data-testid="mascot-name" value={mascotName} maxLength={16} onChange={(e) => setMascotName(e.target.value)} />
            </label>
            <div className="swatches">
              {FURS.map((item) => (
                <button key={item.id} className={fur === item.id ? 'swatch on' : 'swatch'} style={{ background: item.body }} aria-label={item.label} onClick={() => setFur(item.id)} />
              ))}
            </div>
            <div className="swatches">
              {ACCENTS.map((item) => (
                <button key={item.id} className={accent === item.id ? 'swatch on' : 'swatch'} style={{ background: item.color }} aria-label={item.label} onClick={() => setAccent(item.id)} />
              ))}
            </div>
            <div className="chips">
              {CHARMS.map((item) => (
                <button type="button" key={item.id} className={charm === item.id ? 'chip on' : 'chip'} onClick={() => setCharm(item.id)}>
                  {item.label}
                </button>
              ))}
            </div>
            <div className="split">
              <Button tone="cream" onClick={() => setStep(0)}>Back</Button>
              <Button onClick={() => setStep(2)}>Next</Button>
            </div>
          </>
        )}
        {step === 2 && (
          <>
            <h1>Three small starters.</h1>
            <p className="quiet">Edit them, or keep them. {giverName.trim() || 'Clay'} can send more later.</p>
            {starters.map((title, index) => (
              <label key={index} className="field">
                Quest {index + 1}
                <input
                  value={title}
                  maxLength={80}
                  onChange={(event) => setStarters(starters.map((item, i) => (i === index ? event.target.value : item)))}
                />
              </label>
            ))}
            <div className="split">
              <Button tone="cream" onClick={() => setStep(1)}>Back</Button>
              <Button
                data-testid="onboard-begin"
                onClick={() =>
                  game.onboard({
                    playerName,
                    islandName,
                    giverName,
                    mascot: look,
                    starters,
                  })
                }
              >
                Begin on the island
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
