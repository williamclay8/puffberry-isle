import { useState } from 'react'
import { islandById, stickerById } from '../game/catalog'
import { decodeGift } from '../game/share'
import { dayKey } from '../game/time'
import { go, useRoute } from '../route'
import { useGame } from '../state/GameProvider'
import { Confetti, Button } from '../ui/Bits'
import { ChestArt } from '../art/Decor'
import { lootText } from './Boxes'

export function RewardOverlay() {
  const game = useGame()
  const reward = game.reward
  if (!reward) return null
  return (
    <div className="overlay" data-testid="reward-card">
      <Confetti />
      <article className="reward">
        <p className="eyebrow">You did it</p>
        <h2>{reward.title}</h2>
        <ul className="reward-row">
          <li>+{reward.stars} stars</li>
          {reward.pearls > 0 && (
            <li>
              +{reward.pearls} pearl{reward.pearls === 1 ? '' : 's'}
            </li>
          )}
          <li>+{reward.xp} xp</li>
          {reward.hearts > 0 && <li>+{reward.hearts} heart</li>}
        </ul>
        {reward.boxes.length > 0 && <p>A {reward.boxes.join(' and ')} box is waiting in Boxes.</p>}
        {reward.setDone && <p>The daily set is complete. That bloom chest is yours.</p>}
        {reward.newLevels.length > 0 && (
          <p>
            Level {reward.newLevels[reward.newLevels.length - 1]}
            {reward.newIslands.length
              ? ` · ${reward.newIslands.map((id) => islandById(id).name).join(', ')} can be visited`
              : ''}
          </p>
        )}
        {reward.stickers.length > 0 && (
          <p>New sticker: {reward.stickers.map((id) => stickerById(id)?.name).filter(Boolean).join(', ')}</p>
        )}
        <Button onClick={game.dismissReward}>Wonderful</Button>
      </article>
    </div>
  )
}

export function LootOverlay() {
  const game = useGame()
  if (!game.loot) return null
  return (
    <div className="overlay">
      <Confetti />
      <article className="reward">
        <ChestArt tier="bloom" open />
        <p className="eyebrow">The box opens</p>
        <h2>{lootText(game.loot)}</h2>
        <Button onClick={game.dismissLoot}>Lovely</Button>
      </article>
    </div>
  )
}

export function LoginOverlay() {
  const game = useGame()
  const route = useRoute()
  const today = dayKey(Date.now())
  const [phase, setPhase] = useState<'closed' | 'open' | 'gone'>('closed')
  const [gift, setGift] = useState<{ stars: number; pearls: number } | null>(null)
  if (phase === 'gone') return null
  if (!game.save.onboarded || route.path === '/giver' || route.path === '/gift') return null
  if (game.reward) return null
  if (game.save.loginGiftDate === today && phase === 'closed') return null
  return (
    <div className="overlay">
      {phase === 'open' && <Confetti />}
      <article className="reward">
        {phase === 'closed' ? (
          <>
            <p className="eyebrow">Morning parcel</p>
            <h2>For {game.save.playerName}</h2>
            <p>The island left a little something on the step.</p>
            <Button
              onClick={() => {
                const got = game.claimLogin()
                if (!got) {
                  setPhase('gone')
                  return
                }
                setGift(got)
                setPhase('open')
              }}
            >
              Open
            </Button>
          </>
        ) : (
          <>
            <p className="eyebrow">Tucked in</p>
            <h2>+{gift?.stars ?? 0} stars</h2>
            {!!gift?.pearls && <p>+{gift.pearls} pearl, for the streak.</p>}
            <Button onClick={() => setPhase('gone')}>To the island</Button>
          </>
        )}
      </article>
    </div>
  )
}

export function GiftOverlay() {
  const route = useRoute()
  const game = useGame()
  if (route.path !== '/gift') return null
  const gift = decodeGift(route.params.get('d') ?? window.location.hash)
  return (
    <div className="overlay">
      <article className="reward gift-card">
        {!gift ? (
          <>
            <h2>This letter got smudged</h2>
            <p>Ask {game.save.giverName} for a fresh link.</p>
            <Button onClick={() => go(game.save.onboarded ? '/mail' : '/')}>Close</Button>
          </>
        ) : (
          <>
            <p className="eyebrow">A letter from {gift.from}</p>
            <h2>For {game.save.playerName}</h2>
            {gift.note && <p>{gift.note}</p>}
            <ul className="suggest">
              {gift.quests.map((quest) => (
                <li key={quest.title}>
                  {quest.title}
                  <small>
                    {' '}
                    · {quest.category} · {quest.priority}
                  </small>
                </li>
              ))}
            </ul>
            <div className="split">
              <Button tone="cream" onClick={() => go(game.save.onboarded ? '/' : '/')}>
                Not now
              </Button>
              <Button
                data-testid="gift-accept"
                onClick={() => {
                  const status = game.acceptGift(gift)
                  if (status === 'duplicate') game.toast('That letter is already on the island.')
                  else game.toast('The quests are in your log, and the letter is in the mailbox.')
                  go(game.save.onboarded ? '/mail' : '/')
                }}
              >
                Accept
              </Button>
            </div>
          </>
        )}
      </article>
    </div>
  )
}
