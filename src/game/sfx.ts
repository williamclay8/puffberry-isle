import type { Settings } from './types'

let ctx: AudioContext | null = null

export function unlockAudio() {
  const audio = context()
  if (audio.state === 'suspended') void audio.resume()
}

function context(): AudioContext {
  if (!ctx) ctx = new AudioContext()
  return ctx
}

function tone(freq: number, at: number, dur: number, gainValue: number, type: OscillatorType = 'sine') {
  const audio = context()
  const osc = audio.createOscillator()
  const gain = audio.createGain()
  osc.type = type
  osc.frequency.value = freq
  gain.gain.setValueAtTime(0.0001, at)
  gain.gain.exponentialRampToValueAtTime(gainValue, at + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  osc.connect(gain)
  gain.connect(audio.destination)
  osc.start(at)
  osc.stop(at + dur + 0.02)
}

export function playSound(settings: Settings, kind: 'tap' | 'complete' | 'box' | 'gift' | 'level') {
  if (settings.mute) return
  try {
    unlockAudio()
    const audio = context()
    const t = audio.currentTime + 0.01
    if (kind === 'tap') {
      tone(740, t, 0.09, 0.03)
      return
    }
    if (kind === 'complete') {
      ;[523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => tone(freq, t + i * 0.09, 0.34, 0.045, 'triangle'))
      return
    }
    if (kind === 'box') {
      ;[880, 1174, 1568, 1318].forEach((freq, i) => tone(freq, t + i * 0.07, 0.28, 0.04, 'sine'))
      return
    }
    if (kind === 'level') {
      ;[392, 523.25, 659.25, 784, 1046.5].forEach((freq, i) => tone(freq, t + i * 0.1, 0.4, 0.05, 'triangle'))
      return
    }
    tone(659, t, 0.18, 0.04)
    tone(880, t + 0.12, 0.22, 0.04)
  } catch {
    /* audio is a treat, never a blocker */
  }
}

export function haptic(settings: Settings, pattern: number | number[]) {
  if (!settings.haptics) return
  try {
    navigator.vibrate?.(pattern)
  } catch {
    /* some browsers expose vibrate and still refuse it */
  }
}
