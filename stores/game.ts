'use client'
import { create } from 'zustand'
import { loadThrough } from '../content/catalog'
import {
  accessible,
  available,
  connect,
  decisionTrust,
  evaluate,
  finished,
  freshSave,
  unique,
} from '../engine/model'
import { award } from '../engine/rewards'
import { decideEnding } from '../engine/endings'
import {
  CHECKPOINT_CHAPTER,
  CROSSINGS,
  forkCheckpoint,
  pendingCrossing,
  recordCrossing,
  rememberCheckpoint,
} from '../engine/narrative'
import type { Chapter, CheckpointId, Difficulty, Save, Settings, StoryKey, WindowState } from '../engine/types'
import { audioCue, audioSettings } from '@/lib/audio'
import { checkReferences, MAX_SAVE_SIZE, parseSave } from '../lib/persistence/schema'
import { readSession, writeSession } from '@/lib/persistence/storage'
import { prepareOfflineEdition } from '../lib/offline'

interface Game {
  ready: boolean
  workspaceRevision: number
  save: Save
  chapter: Chapter | null
  library: Chapter[]
  unlockedChapters: number
  notice: string
  storageIssue: string
}
export const useGame = create<Game>(() => ({
  ready: false,
  workspaceRevision: 0,
  save: freshSave(),
  chapter: null,
  library: [],
  unlockedChapters: 1,
  notice: '',
  storageIssue: '',
}))
const get = useGame.getState
let currentWrite = Promise.resolve()
let booting: Promise<void> | undefined
let navigation = 0
function persist(s: Save) {
  currentWrite = currentWrite
    .then(() => writeSession(s))
    .catch((error: unknown) => {
      useGame.setState({ storageIssue: error instanceof Error ? error.message : 'Unable to save this session.' })
    })
}
function save(next: Save, notice?: string) {
  const s = award(next, get().library)
  useGame.setState({ save: s, unlockedChapters: s.maxChapter, ...(notice ? { notice } : {}) })
  persist(s)
}
function artifact(id: string) {
  return get()
    .library.flatMap((c) => c.artifacts)
    .find((a) => a.id === id)
}
function findPuzzle(id: string) {
  return get().chapter?.puzzles.find((p) => p.id === id)
}
function rewind(s: Save, n: number): Save {
  const earlier = (id: string) => Number(id.slice(1, 3)) < n
  const priorMap = <V>(row: Record<string, V>) =>
    Object.fromEntries(Object.entries(row).filter(([id]) => earlier(id)))
  const decisions = priorMap(s.decisions)
  return {
    ...s,
    chapter: n,
    maxChapter: n,
    ending: null,
    pendingSummary: null,
    windows: [],
    completed: s.completed.filter(earlier),
    evidence: s.evidence.filter(earlier),
    seen: s.seen.filter(earlier),
    restored: s.restored.filter(earlier),
    hints: priorMap(s.hints),
    attempts: priorMap(s.attempts),
    notes: priorMap(s.notes),
    placements: priorMap(s.placements),
    replies: priorMap(s.replies),
    story: Object.fromEntries(
      CROSSINGS.filter((row) => row.chapter < n && s.story[row.id]).map((row) => [row.id, s.story[row.id]]),
    ),
    captionAltered: n > 1 && s.captionAltered,
    checkpoints: Object.fromEntries(
      Object.entries(s.checkpoints).filter(([id]) => CHECKPOINT_CHAPTER[id as CheckpointId] < n),
    ),
    links: s.links.filter(([a, b]) => earlier(a) && earlier(b)),
    decisions,
    trust: decisionTrust(decisions),
  }
}
async function installState(next: Save, write = true) {
  const token = ++navigation
  const library = await loadThrough(next.maxChapter)
  if (token !== navigation) return
  checkReferences(next, library)
  audioSettings(next.settings)
  useGame.setState({
    save: next,
    library,
    chapter: library[next.chapter - 1],
    unlockedChapters: next.maxChapter,
    ready: true,
    workspaceRevision: token,
  })
  if (write) persist(next)
}
export const actions = {
  boot() {
    if (!booting)
      booting = (async () => {
        prepareOfflineEdition()
        const s = freshSave()
        s.settings.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        const { saved, issue } = await readSession()
        useGame.setState({ storageIssue: issue })
        try {
          await installState(saved ? parseSave(saved) : s, false)
        } catch {
          useGame.setState({
            storageIssue: 'The last save could not be loaded. You can import an exported copy in Settings.',
          })
          await installState(s, false)
        }
      })()
    return booting
  },
  async start(difficulty: Difficulty) {
    const old = get().save
    await installState({
      ...freshSave(difficulty, true),
      settings: old.settings,
      achievements: old.achievements,
      endings: old.endings,
    })
  },
  async resume() {
    await actions.boot()
  },
  async changeChapter(n: number) {
    const s = get().save
    if (!Number.isInteger(n) || n < 1 || n > s.maxChapter) return
    const c = get().library[n - 1]
    if (!c) return
    useGame.setState({ chapter: c })
    save({ ...s, chapter: n, pendingSummary: null, windows: [] })
  },
  async replayChapter(n: number) {
    const s = get().save
    if (Number.isInteger(n) && n >= 1 && n <= s.maxChapter) await installState(rewind(s, n))
  },
  async forkTimeline(id: CheckpointId) {
    const next = forkCheckpoint(get().save, id)
    if (!next) return
    await installState(next)
    const { chapter, save: current } = get()
    // A player may have answered the story decision from the completed case report.
    if (chapter && finished(chapter, current)) save({ ...current, pendingSummary: chapter.n })
  },
  async reset() {
    await installState({ ...freshSave(), settings: get().save.settings })
    useGame.setState({ notice: '' })
  },
  inspect(id: string) {
    const s = get().save,
      a = artifact(id)
    if (a && accessible(a, s) && !s.seen.includes(id)) save({ ...s, seen: [...s.seen, id] })
  },
  revealCaptionRevision() {
    const s = get().save
    if (s.captionAltered || s.chapter !== 1 || !s.seen.includes('c01a03')) return
    save({ ...s, captionAltered: true }, 'Family album · caption replaced while open')
    audioCue('alert')
  },
  chooseCrossing(id: StoryKey, value: string) {
    const s = get().save
    const next = recordCrossing(s, id, value)
    if (!next) return false
    const receipt = pendingCrossing(s)?.options.find((option) => option.id === value)?.receipt
    save(next, receipt)
    audioCue('chapter')
    return true
  },
  pin(id: string) {
    const s = get().save,
      a = artifact(id)
    if (
      !a ||
      !accessible(a, s) ||
      !s.seen.includes(id) ||
      (a.deleted && !s.restored.includes(id)) ||
      s.evidence.includes(id)
    )
      return false
    save({ ...s, evidence: [...s.evidence, id] }, 'Pinned to the evidence board · ' + a.title)
    audioCue('pin')
    return true
  },
  restore(id: string) {
    const s = get().save,
      a = artifact(id)
    if (!a?.deleted || !accessible(a, s) || s.restored.includes(id)) return
    save({ ...s, restored: [...s.restored, id], seen: unique(s.seen, id) }, 'Record restored · ' + a.title)
  },
  submit(id: string, values: string[]) {
    const { save: s, chapter } = get(),
      p = findPuzzle(id)
    if (!chapter || !p || !s.started) return { ok: false, message: 'Open the active case to file a finding.' }
    const result = evaluate(p, values, s, chapter)
    let next = result.save
    if (next !== s) {
      if (result.ok && id === 'c12p09')
        next = { ...next, checkpoints: rememberCheckpoint(s, 'finale').checkpoints }
      if (result.ok && !p.optional && finished(chapter, next) && !finished(chapter, s)) {
        next = { ...next, pendingSummary: chapter.n }
        if (chapter.n === 12) {
          const ending = decideEnding(next)
          next = { ...next, ending, endings: unique(next.endings, ending) }
        }
        audioCue(chapter.n === 12 ? 'ending' : 'chapter')
      } else if (result.ok) audioCue('solve')
      save(next, result.ok ? 'Finding filed · ' + p.title : undefined)
    }
    return { ok: result.ok, message: result.message }
  },
  hint(id: string) {
    const s = get().save,
      p = findPuzzle(id)
    if (!p || !available(p, s) || s.completed.includes(id)) return 0
    const n = Math.min(3, (s.hints[id] ?? 0) + 1)
    if (n !== s.hints[id]) save({ ...s, hints: { ...s.hints, [id]: n } })
    return n
  },
  note(id: string, text: string) {
    const s = get().save
    if (s.evidence.includes(id)) save({ ...s, notes: { ...s.notes, [id]: text.slice(0, 4000) } })
  },
  link(a: string, b: string) {
    const s = get().save,
      next = connect(s, a, b)
    if (next !== s) save(next, 'Evidence linked')
  },
  unlink(a: string, b: string) {
    const s = get().save
    save({ ...s, links: s.links.filter((pair) => !(pair.includes(a) && pair.includes(b))) })
  },
  place(id: string, v: string) {
    const s = get().save
    if (s.evidence.includes(id)) save({ ...s, placements: { ...s.placements, [id]: v.slice(0, 200) } })
  },
  recordReply(id: string, text: string) {
    const s = get().save
    if (artifact(id)?.app === 'chat' && s.seen.includes(id))
      save({ ...s, replies: { ...s.replies, [id]: text.slice(0, 4000) } })
  },
  async nextChapter() {
    const { save: s, chapter } = get()
    if (!chapter || chapter.n >= 12 || !finished(chapter, s) || pendingCrossing(s)) return
    const n = chapter.n + 1
    const lib = await loadThrough(Math.max(n, s.maxChapter))
    if (get().chapter !== chapter) return
    const updated = get().save
    useGame.setState({ library: lib, chapter: lib[n - 1] })
    save(
      { ...updated, chapter: n, maxChapter: Math.max(updated.maxChapter, n), pendingSummary: null, windows: [] },
      'New device mounted · ' + lib[n - 1].device,
    )
  },
  dismissSummary() {
    const s = get().save
    save({ ...s, pendingSummary: null })
  },
  reviewSummary() {
    const { chapter, save: s } = get()
    if (chapter && finished(chapter, s)) save({ ...s, pendingSummary: chapter.n })
  },
  setSetting<K extends keyof Settings>(key: K, value: Settings[K]) {
    const s = get().save
    const settings = {
      ...s.settings,
      [key]: typeof value === 'number' ? Math.max(0, Math.min(100, Math.round(value))) : value,
    }
    audioSettings(settings)
    save({ ...s, settings })
  },
  showNotice(text: string) {
    useGame.setState({ notice: text })
  },
  updateWindows(windows: WindowState[]) {
    save({ ...get().save, windows })
  },
  tick(seconds: number) {
    if (get().save.started && Number.isFinite(seconds) && seconds > 0)
      save({ ...get().save, playtime: get().save.playtime + Math.min(60, Math.floor(seconds)) })
  },
  exportSave() {
    return JSON.stringify({ format: 'ESCAPE.EXE', save: get().save }, null, 2)
  },
  async importSave(input: unknown) {
    if (typeof input === 'string' && input.length > MAX_SAVE_SIZE) throw new Error('Save file is too large.')
    const s = parseSave(typeof input === 'string' ? JSON.parse(input) : input)
    await installState(s)
    useGame.setState({ notice: 'Save imported' })
  },
}
