import { z } from 'zod'
import { APP_IDS, type Chapter, type Save } from '../../engine/types'
import { DEFAULT_SETTINGS, decisionTrust, freshSave } from '../../engine/model'
import { ACHIEVEMENTS, ENDINGS } from '../../engine/rewards'

const short = z.string().max(240)
const key = z.string().regex(/^c\d{2}[apx][a-z0-9-]*$/)
const ids = z
  .array(key)
  .max(6000)
  .refine((a) => new Set(a).size === a.length, 'Duplicate record')
const count = z.number().int().min(0).max(100000000)
const level = z.number().int().min(1).max(12)
const volume = z.number().int().min(0).max(100)
const record = <T extends z.ZodType>(value: T) => z.record(key, value)
const win = z.object({
  app: z.enum(APP_IDS),
  x: z.number().finite().min(-12000).max(12000),
  y: z.number().finite().min(-12000).max(12000),
  w: z.number().min(1).max(12000),
  h: z.number().min(1).max(12000),
  z: count,
  min: z.boolean(),
  max: z.boolean(),
})
const schema = z.object({
  version: z.literal(2),
  started: z.boolean(),
  difficulty: z.enum(['Story', 'Investigator', 'Nightmare']),
  chapter: level,
  maxChapter: level,
  completed: ids,
  seen: ids,
  evidence: ids,
  restored: ids,
  decisions: record(short),
  trust: z.object({
    emma: z.number().int().min(-5).max(5),
    mara: z.number().int().min(-5).max(5),
    orion: z.number().int().min(-5).max(5),
  }),
  hints: record(z.number().int().min(0).max(3)),
  attempts: record(count),
  notes: record(z.string().max(4000)),
  replies: record(z.string().max(4000)),
  placements: record(z.string().max(200)),
  links: z.array(z.tuple([key, key])).max(8000),
  achievements: z.array(z.enum(ACHIEVEMENTS.map((x) => x.id) as [string, ...string[]])).max(100),
  endings: z.array(z.enum(ENDINGS.map((e) => e.id))).max(7),
  ending: z.enum(ENDINGS.map((e) => e.id)).nullable(),
  playtime: count,
  pendingSummary: level.nullable(),
  windows: z.array(win).max(APP_IDS.length),
  settings: z.object({
    reducedMotion: z.boolean(),
    highContrast: z.boolean(),
    largeText: z.boolean(),
    master: volume,
    music: volume,
    effects: volume,
  }),
})
export function parseSave(input: unknown): Save {
  if (input == null || typeof input !== 'object' || Array.isArray(input))
    throw new Error('Choose an ESCAPE.EXE save file.')
  let raw = input as Record<string, unknown>
  if (raw.format === 'ESCAPE.EXE') return parseSave(raw.save)
  for (const name of ['hints', 'attempts', 'decisions', 'notes', 'replies', 'placements']) {
    const map = raw[name]
    if (map && typeof map === 'object' && Object.keys(map).some((k) => !/^c\d{2}[apx][a-z0-9-]*$/.test(k)))
      throw new Error('Unsupported key in the save’s record index.')
  }
  if (raw.version === 1) {
    if (!Array.isArray(raw.completed) || !Array.isArray(raw.evidence) || typeof raw.chapter !== 'number')
      throw new Error('Incomplete version 1 save.')
    raw = {
      ...freshSave('Investigator', true),
      maxChapter: raw.chapter,
      seen: raw.evidence,
      ...raw,
      version: 2,
      settings: { ...DEFAULT_SETTINGS, ...(typeof raw.settings === 'object' ? raw.settings : {}) },
    }
  }
  const result = schema.safeParse(raw)
  if (!result.success) throw new Error('Invalid or unsupported save. Check its version, identifiers and values.')
  const s = result.data as Save
  if (
    s.chapter > s.maxChapter ||
    new Set(s.windows.map((w) => w.app)).size !== s.windows.length ||
    s.links.some(([a, b]) => a === b || !s.evidence.includes(a) || !s.evidence.includes(b)) ||
    s.evidence.some((id) => !s.seen.includes(id))
  )
    throw new Error('This save contains inconsistent progress.')
  return {
    ...s,
    trust: decisionTrust(s.decisions),
    endings: [...new Set(s.endings)],
    achievements: [...new Set(s.achievements)],
  }
}
export function checkReferences(s: Save, chapters: Chapter[]) {
  const artifacts = new Map(chapters.flatMap((c) => c.artifacts).map((a) => [a.id, a]))
  const puzzles = new Map(chapters.flatMap((c) => c.puzzles).map((p) => [p.id, p]))
  if (
    [
      ...s.seen,
      ...s.evidence,
      ...s.restored,
      ...Object.keys(s.notes),
      ...Object.keys(s.replies),
      ...Object.keys(s.placements),
    ].some((id) => !artifacts.has(id))
  )
    throw new Error('This save references a missing exhibit.')
  if ([...s.completed, ...Object.keys(s.hints), ...Object.keys(s.attempts)].some((id) => !puzzles.has(id)))
    throw new Error('This save references a missing investigation.')
  if (
    s.completed.some((id) => {
      const p = puzzles.get(id)!
      return p.needs.some((n) => !s.completed.includes(n)) || p.sources.some((a) => !s.evidence.includes(a))
    })
  )
    throw new Error('Findings in this save are missing their supporting evidence.')
  if (
    s.seen.some((id) => {
      const gate = artifacts.get(id)?.gate
      return gate && !s.completed.includes(gate)
    }) ||
    s.restored.some((id) => !artifacts.get(id)?.deleted) ||
    s.evidence.some((id) => artifacts.get(id)?.deleted && !s.restored.includes(id))
  )
    throw new Error('An exhibit in this save has inconsistent custody.')
  if (
    Object.entries(s.decisions).some(([id, v]) => {
      const p = puzzles.get(id)
      return !p || !s.completed.includes(id) || p.mode !== 'decision' || !p.answer.includes(v)
    }) ||
    s.completed.some((id) => puzzles.get(id)?.mode === 'decision' && !s.decisions[id])
  )
    throw new Error('This save contains an invalid recorded decision.')
  if (
    chapters.some((c) => c.n < s.maxChapter && c.puzzles.some((p) => !p.optional && !s.completed.includes(p.id)))
  )
    throw new Error('This save is missing earlier chapter resolutions.')
  if (
    s.pendingSummary &&
    !chapters
      .find((c) => c.n === s.pendingSummary)
      ?.puzzles.filter((p) => !p.optional)
      .every((p) => s.completed.includes(p.id))
  )
    throw new Error('The saved chapter summary is incomplete.')
  if (s.ending && (!s.endings.includes(s.ending) || !s.completed.includes('c12p12')))
    throw new Error('The final disposition in this save is incomplete.')
}
