import type { Artifact, Chapter, Difficulty, Puzzle, Save, Settings } from './types'
import { nightmareCheck } from './variants'
import { onStoryRoute } from './narrative'

export const DEFAULT_SETTINGS: Settings = {
  reducedMotion: false,
  highContrast: false,
  largeText: false,
  music: 25,
  effects: 50,
  master: 45,
}
export function freshSave(difficulty: Difficulty = 'Investigator', started = false): Save {
  return {
    version: 3,
    started,
    difficulty,
    chapter: 1,
    maxChapter: 1,
    completed: [],
    seen: [],
    evidence: [],
    restored: [],
    decisions: {},
    trust: { emma: 0, mara: 0, orion: 0 },
    hints: {},
    attempts: {},
    notes: {},
    replies: {},
    links: [],
    placements: {},
    story: {},
    captionAltered: false,
    checkpoints: {},
    achievements: [],
    endings: [],
    playtime: 0,
    settings: { ...DEFAULT_SETTINGS },
    windows: [],
    ending: null,
    pendingSummary: null,
  }
}
export const unique = (xs: string[], id: string) => (xs.includes(id) ? xs : [...xs, id])
export const normalize = (value: string) =>
  value
    .normalize('NFKD')
    .toLocaleLowerCase('en')
    .replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]/gu, '')
export const accessible = (a: Artifact, s: Pick<Save, 'completed' | 'story'>) =>
  onStoryRoute(a, s.story) && (!a.gate || s.completed.includes(a.gate))
export const available = (p: Puzzle, s: Save) => p.needs.every((id) => s.completed.includes(id))
export const finished = (c: Chapter, s: Save) =>
  c.puzzles.filter((p) => !p.optional).every((p) => s.completed.includes(p.id))
export const sourceFound = (id: string, s: Save) => s.evidence.includes(id)
export function matches(p: Puzzle, values: string[]) {
  if (!Array.isArray(values) || !values.length || !values.every((v) => typeof v === 'string' && v.trim()))
    return false
  const actual = values.map(normalize)
  const expected = p.answer.map(normalize)
  if (['text', 'select', 'decision'].includes(p.mode)) return actual.length === 1 && expected.includes(actual[0])
  if (actual.length !== expected.length) return false
  if (p.mode === 'multi' || p.mode === 'link')
    return new Set(actual).size === actual.length && expected.every((v) => actual.includes(v))
  return expected.every((v, i) => actual[i] === v)
}
export function connect(save: Save, a: string, b: string): Save {
  if (a === b || !save.evidence.includes(a) || !save.evidence.includes(b)) return save
  const edge: [string, string] = a < b ? [a, b] : [b, a]
  if (save.links.some((pair) => pair[0] === edge[0] && pair[1] === edge[1])) return save
  return { ...save, links: [...save.links, edge] }
}
export function decisionTrust(decisions: Save['decisions']): Save['trust'] {
  const custody = decisions.c10p10,
    packet = decisions.c12p09,
    fate = decisions.c12p11
  return {
    emma:
      custody === 'Send the full archive'
        ? -2
        : custody === 'Share redacted records'
          ? 2
          : custody === 'Seal the originals'
            ? 1
            : 0,
    mara:
      (custody === 'Share redacted records' ? 1 : 0) +
      (packet === 'Verified extracts' ? 1 : packet === 'Unfiltered bundle' ? -1 : 0),
    orion: fate === 'Restrict ORION' || fate === 'Deposit with archivist' ? 1 : 0,
  }
}
export function evaluate(
  p: Puzzle,
  values: string[],
  save: Save,
  chapter?: Chapter,
): { ok: boolean; message: string; save: Save } {
  if (save.completed.includes(p.id)) return { ok: true, message: p.solved, save }
  if (!available(p, save))
    return { ok: false, message: 'Resolve the preceding leads in the casebook first.', save }
  if (!p.sources.every((id) => sourceFound(id, save)))
    return { ok: false, message: 'Inspect and pin each listed source before filing this finding.', save }
  const extra = chapter && save.difficulty === 'Nightmare' ? nightmareCheck(p, chapter) : null
  const authorCorrect = !extra || values.at(-1) === extra.answer
  if (!authorCorrect || !matches(p, extra ? values.slice(0, -1) : values))
    return {
      ok: false,
      message: authorCorrect ? p.feedback : 'Check the creator entry in the original exhibit’s metadata.',
      save: { ...save, attempts: { ...save.attempts, [p.id]: (save.attempts[p.id] ?? 0) + 1 } },
    }
  let next = { ...save, completed: unique(save.completed, p.id) }
  if (p.mode === 'decision') {
    const chosen = p.answer.find((v) => normalize(v) === normalize(values[0]))!
    const decisions = { ...next.decisions, [p.id]: chosen }
    next = { ...next, decisions, trust: decisionTrust(decisions) }
  }
  if (p.mode === 'link') for (const id of p.answer.slice(1)) next = connect(next, p.answer[0], id)
  return { ok: true, message: p.solved, save: next }
}
