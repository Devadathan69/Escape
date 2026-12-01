import { Howl } from 'howler'
import { DEFAULT_SETTINGS } from '../engine/model'
import type { Settings } from '../engine/types'

type Cue = 'click' | 'pin' | 'solve' | 'chapter' | 'ending' | 'alert'
let active = false
let levels = DEFAULT_SETTINGS
let ambient: Howl | undefined
const cues = new Map<Cue, Howl>()
export function audioSettings(next: Settings) {
  levels = next
  ambient?.volume((next.master * next.music) / 10000)
  for (const sound of cues.values()) sound.volume((next.master * next.effects) / 10000)
}
export function audioStart() {
  if (typeof window === 'undefined') return
  active = true
  if (!ambient)
    ambient = new Howl({
      src: ['/assets/audio/night-shift.wav'],
      loop: true,
      volume: (levels.master * levels.music) / 10000,
    })
  if (!ambient.playing() && !document.hidden) ambient.play()
}
export function audioPause() {
  active = false
  ambient?.pause()
}
export function audioCue(kind: Cue) {
  if (!active || typeof window === 'undefined' || document.hidden || !levels.master || !levels.effects) return
  let sound = cues.get(kind)
  if (!sound) {
    sound = new Howl({ src: ['/assets/audio/' + kind + '.wav'], volume: (levels.master * levels.effects) / 10000 })
    cues.set(kind, sound)
  }
  sound.play()
}
