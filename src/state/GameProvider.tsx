import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { stickerById } from '../game/catalog'
import {
  applyAcceptGift,
  applyAddQuest,
  applyBuyBox,
  applyBuyPiece,
  applyClaimLogin,
  applyClaimRecap,
  applyComplete,
  applyDeleteQuest,
  applyFocus,
  applyGreet,
  applyMoveQuest,
  applyNpcQuest,
  applyOnboard,
  applyOpenBox,
  applyPass,
  applyPlace,
  applyProfile,
  applyReadLetter,
  applyRemovePlacement,
  applySetPlan,
  applySetWearing,
  applySettings,
  applyTick,
  applyToggleSubtask,
  applyTravel,
  applyUpdateQuest,
  createDefaultSave,
  uid,
  type OnboardInput,
} from '../game/logic'
import { haptic, playSound, unlockAudio } from '../game/sfx'
import { loadSave, normalizeSave, persistSave } from '../game/storage'
import type { BoxTier, Gift, Loot, QuestDraft, Reward, Save, Settings, Wearing } from '../game/types'

interface Toast {
  id: string
  text: string
}

interface GameApi {
  save: Save
  reward: Reward | null
  toasts: Toast[]
  placeDecorId: string | null
  loot: Loot | null
  dismissReward: () => void
  dismissLoot: () => void
  setPlaceMode: (decorId: string | null) => void
  onboard: (input: OnboardInput) => void
  addQuest: (draft: QuestDraft) => boolean
  updateQuest: (id: string, draft: QuestDraft) => void
  deleteQuest: (id: string) => void
  moveQuest: (id: string, dir: -1 | 1) => void
  toggleSubtask: (questId: string, subId: string) => void
  completeQuest: (id: string) => void
  passQuest: (id: string) => boolean
  setPlan: (size: 3 | 5, ids: string[]) => void
  openBox: (id: string) => void
  buyBox: (tier: BoxTier) => boolean
  buyPiece: (id: string) => boolean
  setWearing: (wearing: Wearing) => void
  placeDecor: (x: number, y: number) => void
  removePlacement: (id: string) => void
  travel: (islandId: string) => boolean
  acceptGift: (gift: Gift) => 'ok' | 'duplicate'
  readLetter: (id: string) => void
  claimLogin: () => { stars: number; pearls: number } | null
  claimRecap: () => number | null
  finishFocus: () => { stars: number; decor: boolean }
  greet: () => boolean
  acceptNpcQuest: () => string | null
  updateProfile: (patch: Parameters<typeof applyProfile>[1]) => void
  updateSettings: (patch: Partial<Settings>) => void
  importSave: (raw: unknown) => boolean
  reset: () => void
  toast: (text: string) => void
}

const GameContext = createContext<GameApi | null>(null)

export function GameProvider({ children }: { children: ReactNode }) {
  const [save, setSave] = useState<Save>(() => loadSave())
  const [reward, setReward] = useState<Reward | null>(null)
  const [loot, setLoot] = useState<Loot | null>(null)
  const [toasts, setToasts] = useState<Toast[]>([])
  const [placeDecorId, setPlaceDecorId] = useState<string | null>(null)
  const saveRef = useRef(save)
  saveRef.current = save

  const toast = useCallback((text: string) => {
    const id = uid()
    setToasts((current) => [...current.slice(-3), { id, text }])
    window.setTimeout(() => setToasts((current) => current.filter((item) => item.id !== id)), 3200)
  }, [])

  const noteFresh = useCallback(
    (fresh: string[]) => {
      if (!fresh.length) return
      const names = fresh.map((id) => stickerById(id)?.name).filter((name): name is string => !!name)
      if (names.length) toast(`New sticker: ${names.join(', ')}`)
    },
    [toast],
  )

  useEffect(() => {
    setSave((current) => applyTick(current, Date.now()))
  }, [])

  useEffect(() => {
    persistSave(save)
  }, [save])

  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === 'visible') setSave((current) => applyTick(current, Date.now()))
    }
    const onHide = () => persistSave(saveRef.current)
    document.addEventListener('visibilitychange', onVis)
    window.addEventListener('pagehide', onHide)
    const resume = () => unlockAudio()
    window.addEventListener('pointerdown', resume)
    return () => {
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('pagehide', onHide)
      window.removeEventListener('pointerdown', resume)
    }
  }, [])

  const api = useMemo<GameApi>(() => {
    const now = () => Date.now()
    return {
      save,
      reward,
      toasts,
      placeDecorId,
      loot,
      toast,
      dismissReward: () => setReward(null),
      dismissLoot: () => setLoot(null),
      setPlaceMode: (decorId) => setPlaceDecorId(decorId),
      onboard: (input) => {
        const result = applyOnboard(saveRef.current, input, now())
        setSave(result.save)
        playSound(result.save.settings, 'gift')
      },
      addQuest: (draft) => {
        const result = applyAddQuest(saveRef.current, draft, now())
        if (!result.quest) return false
        setSave(result.save)
        playSound(result.save.settings, 'tap')
        return true
      },
      updateQuest: (id, draft) => setSave(applyUpdateQuest(saveRef.current, id, draft)),
      deleteQuest: (id) => setSave(applyDeleteQuest(saveRef.current, id)),
      moveQuest: (id, dir) => setSave(applyMoveQuest(saveRef.current, id, dir)),
      toggleSubtask: (questId, subId) => {
        setSave(applyToggleSubtask(saveRef.current, questId, subId))
        playSound(saveRef.current.settings, 'tap')
      },
      completeQuest: (id) => {
        const result = applyComplete(saveRef.current, id, now())
        if (!result) return
        setSave(result.save)
        setReward(result.reward)
        playSound(result.save.settings, result.reward.newLevels.length ? 'level' : 'complete')
        haptic(result.save.settings, result.reward.newLevels.length ? [16, 40, 16, 40, 24] : [12, 36, 16])
      },
      passQuest: (id) => {
        const result = applyPass(saveRef.current, id, now())
        setSave(result.save)
        if (!result.ok) toast('No passes left today.')
        else playSound(result.save.settings, 'tap')
        return result.ok
      },
      setPlan: (size, ids) => {
        const result = applySetPlan(saveRef.current, size, ids, now())
        setSave(result.save)
        noteFresh(result.fresh)
        toast(ids.length ? 'Today is planned.' : 'The day plan is clear.')
      },
      openBox: (id) => {
        const result = applyOpenBox(saveRef.current, id, Math.random, now())
        if (!result) return
        setSave(result.save)
        setLoot(result.loot)
        noteFresh(result.fresh)
        playSound(result.save.settings, 'box')
        haptic(result.save.settings, [10, 30, 10, 30, 20])
      },
      buyBox: (tier) => {
        const result = applyBuyBox(saveRef.current, tier, now())
        setSave(result.save)
        if (!result.ok) toast(result.reason ?? 'Not yet.')
        else toast('Tucked into Boxes.')
        return result.ok
      },
      buyPiece: (id) => {
        const result = applyBuyPiece(saveRef.current, id, now())
        setSave(result.save)
        if (!result.ok) toast(result.reason ?? 'Not yet.')
        else {
          toast('Hung in the wardrobe.')
          noteFresh(result.fresh)
          playSound(result.save.settings, 'gift')
        }
        return result.ok
      },
      setWearing: (wearing) => {
        setSave(applySetWearing(saveRef.current, wearing))
        playSound(saveRef.current.settings, 'tap')
        toast('Look saved.')
      },
      placeDecor: (x, y) => {
        if (!placeDecorId) return
        const result = applyPlace(saveRef.current, placeDecorId, x, y, now())
        setSave(result.save)
        if (!result.ok) toast(result.reason ?? 'Not placed.')
        else {
          noteFresh(result.fresh)
          setPlaceDecorId(null)
          playSound(result.save.settings, 'tap')
        }
      },
      removePlacement: (id) => {
        setSave(applyRemovePlacement(saveRef.current, id))
        toast('Back in the bag.')
      },
      travel: (islandId) => {
        const result = applyTravel(saveRef.current, islandId, now())
        setSave(result.save)
        if (!result.ok) toast(result.reason ?? 'Not yet.')
        else if (result.fresh.length) noteFresh(result.fresh)
        if (result.ok) playSound(result.save.settings, 'gift')
        return result.ok
      },
      acceptGift: (gift) => {
        const result = applyAcceptGift(saveRef.current, gift, now())
        setSave(result.save)
        if (result.status === 'ok') {
          noteFresh(result.fresh)
          playSound(result.save.settings, 'gift')
          haptic(result.save.settings, [12, 24, 12])
        }
        return result.status
      },
      readLetter: (id) => setSave(applyReadLetter(saveRef.current, id)),
      claimLogin: () => {
        const result = applyClaimLogin(saveRef.current, now())
        setSave(result.save)
        if (result.already) return null
        playSound(result.save.settings, 'gift')
        return { stars: result.stars, pearls: result.pearls }
      },
      claimRecap: () => {
        const result = applyClaimRecap(saveRef.current, now())
        setSave(result.save)
        if (result.already) return null
        playSound(result.save.settings, 'complete')
        return result.stars
      },
      finishFocus: () => {
        const result = applyFocus(saveRef.current, now())
        setSave(result.save)
        noteFresh(result.fresh)
        playSound(result.save.settings, 'complete')
        if (result.newIslands.length) toast('A new island is awake.')
        return { stars: result.stars, decor: result.decor }
      },
      greet: () => {
        const result = applyGreet(saveRef.current, now())
        setSave(result.save)
        if (result.already) toast('You already said hello today.')
        else playSound(result.save.settings, 'tap')
        return !result.already
      },
      acceptNpcQuest: () => {
        const result = applyNpcQuest(saveRef.current, now())
        setSave(result.save)
        if (result.already) {
          toast('Today’s tiny favor is already in the log.')
          return null
        }
        toast('A tiny favor joined your quests.')
        return result.title ?? null
      },
      updateProfile: (patch) => setSave(applyProfile(saveRef.current, patch)),
      updateSettings: (patch) => setSave(applySettings(saveRef.current, patch)),
      importSave: (raw) => {
        const next = normalizeSave(raw)
        if (!next) return false
        setSave(applyTick(next, now()))
        setReward(null)
        toast('Backup restored.')
        return true
      },
      reset: () => {
        const fresh = createDefaultSave()
        setSave(fresh)
        setReward(null)
        setLoot(null)
        setPlaceDecorId(null)
        persistSave(fresh)
      },
    }
  }, [save, reward, toasts, placeDecorId, loot, toast, noteFresh])

  return <GameContext.Provider value={api}>{children}</GameContext.Provider>
}

export function useGame(): GameApi {
  const ctx = useContext(GameContext)
  if (!ctx) throw new Error('useGame must be used inside GameProvider')
  return ctx
}
