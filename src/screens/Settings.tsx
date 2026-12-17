import { useEffect, useState } from 'react'
import { ACCENTS, CHARMS, FURS } from '../game/types'
import { go } from '../route'
import { useGame } from '../state/GameProvider'
import { Mascot } from '../art/Mascot'
import { Button } from '../ui/Bits'

export function Settings() {
  const game = useGame()
  const { save } = game
  const [playerName, setPlayerName] = useState(save.playerName)
  const [islandName, setIslandName] = useState(save.islandName)
  const [giverName, setGiverName] = useState(save.giverName)
  const [mascotName, setMascotName] = useState(save.mascot.name)
  const [fur, setFur] = useState(save.mascot.fur)
  const [accent, setAccent] = useState(save.mascot.accent)
  const [charm, setCharm] = useState(save.mascot.charm)
  const [backup, setBackup] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)
  const [install, setInstall] = useState<BeforeInstallPromptEvent | null>(null)

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault()
      setInstall(event as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    return () => window.removeEventListener('beforeinstallprompt', onPrompt)
  }, [])

  const saveProfile = () => {
    game.updateProfile({
      playerName,
      islandName,
      giverName,
      mascot: { name: mascotName, fur, accent, charm },
    })
    game.toast('Saved.')
  }

  return (
    <div className="page">
      <header className="page-head">
        <button className="back" onClick={() => go('/')}>Island</button>
        <h1>Settings</h1>
      </header>
      <div className="page-body stack">
        <div className="podium slim">
          <Mascot look={{ name: mascotName || 'Puff', fur, accent, charm }} wearing={save.wearing} size={120} />
        </div>
        <label className="field">Your name<input value={playerName} maxLength={24} onChange={(e) => setPlayerName(e.target.value)} /></label>
        <label className="field">Island name<input value={islandName} maxLength={32} onChange={(e) => setIslandName(e.target.value)} /></label>
        <label className="field">Quest giver<input value={giverName} maxLength={24} onChange={(e) => setGiverName(e.target.value)} /></label>
        <label className="field">Puffpup’s name<input value={mascotName} maxLength={16} onChange={(e) => setMascotName(e.target.value)} /></label>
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
        <Button onClick={saveProfile}>Save profile</Button>
        <label className="toggle">
          <input type="checkbox" checked={!save.settings.mute} onChange={(e) => game.updateSettings({ mute: !e.target.checked })} />
          Gentle sounds
        </label>
        <label className="toggle">
          <input type="checkbox" checked={save.settings.haptics} onChange={(e) => game.updateSettings({ haptics: e.target.checked })} />
          Haptics
        </label>
        <h2>Backup</h2>
        <p className="quiet">Everything lives on this phone. Export a copy before clearing the browser.</p>
        <div className="split">
          <Button
            tone="cream"
            onClick={() => {
              const blob = new Blob([JSON.stringify(save, null, 2)], { type: 'application/json' })
              const url = URL.createObjectURL(blob)
              const link = document.createElement('a')
              link.href = url
              link.download = 'puffberry-isle-save.json'
              link.click()
              URL.revokeObjectURL(url)
            }}
          >
            Download
          </Button>
          <Button
            tone="cream"
            onClick={() => {
              void navigator.clipboard?.writeText(JSON.stringify(save)).then(
                () => game.toast('Backup copied.'),
                () => game.toast('Copy failed. Try download.'),
              )
            }}
          >
            Copy JSON
          </Button>
        </div>
        <label className="field">
          Import a file
          <input
            type="file"
            accept="application/json"
            onChange={async (event) => {
              const file = event.target.files?.[0]
              if (!file) return
              try {
                const ok = game.importSave(JSON.parse(await file.text()))
                if (!ok) game.toast('That backup could not be read.')
              } catch {
                game.toast('That backup could not be read.')
              }
            }}
          />
        </label>
        <textarea value={backup} onChange={(e) => setBackup(e.target.value)} rows={3} placeholder="Or paste backup JSON" />
        <Button
          tone="aqua"
          onClick={() => {
            try {
              const ok = game.importSave(JSON.parse(backup))
              if (!ok) game.toast('That backup could not be read.')
            } catch {
              game.toast('That backup could not be read.')
            }
          }}
        >
          Restore pasted backup
        </Button>
        <h2>Quest giver desk</h2>
        <p className="quiet">{save.giverName} can open this on any phone and send a link. Nothing is uploaded.</p>
        <Button tone="cream" onClick={() => go('/giver')}>Open quest giver</Button>
        <h2>Home screen</h2>
        {install ? (
          <Button
            onClick={() => {
              void install.prompt()
              setInstall(null)
            }}
          >
            Install Puffberry
          </Button>
        ) : (
          <p className="quiet">On iPhone: Share, then Add to Home Screen. On Android: the browser menu, then Install or Add to Home screen.</p>
        )}
        <h2>Start over</h2>
        {!confirmReset ? (
          <Button tone="ghost" onClick={() => setConfirmReset(true)}>Erase this island</Button>
        ) : (
          <div className="stack">
            <p>This clears quests, outfits, and the island on this phone. Export a backup first if you might want it.</p>
            <div className="split">
              <Button tone="cream" onClick={() => setConfirmReset(false)}>Keep it</Button>
              <Button
                onClick={() => {
                  game.reset()
                  go('/')
                }}
              >
                Erase
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
}
