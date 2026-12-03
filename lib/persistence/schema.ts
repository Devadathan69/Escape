import { z } from 'zod'
import {
  APP_IDS,
  CHECKPOINT_IDS,
  STORY_OPTIONS,
  type CampaignProgress,
  type Chapter,
  type Save,
} from '../../engine/types'
import { accessible, DEFAULT_SETTINGS, decisionTrust, freshSave } from '../../engine/model'
import { ACHIEVEMENTS } from '../../engine/rewards'
import { ENDINGS, upgradeEndingId } from '../../engine/endings'
import { CHECKPOINT_CHAPTER, CROSSINGS } from '../../engine/narrative'

export const MAX_SAVE_SIZE = 10_000_000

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
const progressSchema = z.object({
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
  story: z.strictObject({
    photo: z.enum(STORY_OPTIONS.photo).optional(),
    witness: z.enum(STORY_OPTIONS.witness).optional(),
    echo: z.enum(STORY_OPTIONS.echo).optional(),
    transfer: z.enum(STORY_OPTIONS.transfer).optional(),
  }),
  captionAltered: z.boolean(),
})
const schema = progressSchema.extend({
  version: z.literal(3),
  started: z.boolean(),
  checkpoints: z.partialRecord(z.enum(CHECKPOINT_IDS), progressSchema),
  achievements: z.array(z.enum(ACHIEVEMENTS.map((x) => x.id) as [string, ...string[]])).max(100),
  endings: z.array(z.enum(ENDINGS.map((e) => e.id))).max(ENDINGS.length),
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

function verifyKeys(raw: Record<string, unknown>) {
  for (const name of ['hints', 'attempts', 'decisions', 'notes', 'replies', 'placements']) {
    const map = raw[name]
    if (map && typeof map === 'object' && Object.keys(map).some((name) => !key.safeParse(name).success))
      throw new Error('Unsupported key in the save’s record index.')
  }
}

function normalizeProgress<T extends CampaignProgress>(s: T): T {
  if (
    s.chapter > s.maxChapter ||
    s.links.some(([a, b]) => a === b || !s.evidence.includes(a) || !s.evidence.includes(b)) ||
    s.evidence.some((id) => !s.seen.includes(id))
  )
    throw new Error('This save contains inconsistent progress.')
  const decisions = s.decisions.c12p10 === 'Noah Reed' ? { ...s.decisions, c12p10: 'Biju Thomas' } : s.decisions
  return { ...s, decisions, trust: decisionTrust(decisions) }
}

export function parseSave(input: unknown): Save {
  if (input == null || typeof input !== 'object' || Array.isArray(input))
    throw new Error('Choose an ESCAPE.EXE save file.')
  let raw = input as Record<string, unknown>
  if (raw.format === 'ESCAPE.EXE') return parseSave(raw.save)
  verifyKeys(raw)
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
  if (raw.version === 2)
    raw = {
      ...raw,
      version: 3,
      story: {},
      checkpoints: {},
      captionAltered: false,
      ending: upgradeEndingId(raw.ending),
      endings: Array.isArray(raw.endings) ? raw.endings.map(upgradeEndingId) : raw.endings,
    }
  if (raw.checkpoints && typeof raw.checkpoints === 'object')
    for (const item of Object.values(raw.checkpoints)) if (item && typeof item === 'object') verifyKeys(item)
  const result = schema.safeParse(raw)
  if (!result.success) throw new Error('Invalid or unsupported save. Check its version, identifiers and values.')
  const s = result.data
  if (new Set(s.windows.map((w) => w.app)).size !== s.windows.length)
    throw new Error('This save contains inconsistent progress.')
  return {
    ...normalizeProgress(s),
    checkpoints: Object.fromEntries(
      Object.entries(s.checkpoints).flatMap(([id, cp]) => (cp ? [[id, normalizeProgress(cp)]] : [])),
    ),
    endings: [...new Set(s.endings)],
    achievements: [...new Set(s.achievements)],
  }
}

function checkProgress(s: CampaignProgress, chapters: Chapter[]) {
  const availableChapters = chapters.filter((c) => c.n <= s.maxChapter)
  const artifacts = new Map(availableChapters.flatMap((c) => c.artifacts).map((a) => [a.id, a]))
  const puzzles = new Map(availableChapters.flatMap((c) => c.puzzles).map((p) => [p.id, p]))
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
    s.seen.some((id) => !accessible(artifacts.get(id)!, s)) ||
    s.restored.some((id) => !artifacts.get(id)?.deleted) ||
    s.evidence.some((id) => artifacts.get(id)?.deleted && !s.restored.includes(id))
  )
    throw new Error('An exhibit in this save has inconsistent custody.')
  if (CROSSINGS.some((crossing) => s.story[crossing.id] && !s.completed.includes(crossing.after)))
    throw new Error('A story decision precedes its evidence.')
  if (s.captionAltered && !s.seen.includes('c01a03'))
    throw new Error('The caption revision is missing its photograph.')
  if (
    Object.entries(s.decisions).some(([id, v]) => {
      const p = puzzles.get(id)
      return !p || !s.completed.includes(id) || p.mode !== 'decision' || !p.answer.includes(v)
    }) ||
    s.completed.some((id) => puzzles.get(id)?.mode === 'decision' && !s.decisions[id])
  )
    throw new Error('This save contains an invalid recorded decision.')
  if (
    availableChapters.some(
      (c) => c.n < s.maxChapter && c.puzzles.some((p) => !p.optional && !s.completed.includes(p.id)),
    )
  )
    throw new Error('This save is missing earlier chapter resolutions.')
}

export function checkReferences(s: Save, chapters: Chapter[]) {
  checkProgress(s, chapters)
  for (const id of CHECKPOINT_IDS) {
    const checkpoint = s.checkpoints[id]
    if (!checkpoint) continue
    const crossing = CROSSINGS.find((row) => row.id === id)
    if (
      checkpoint.chapter !== CHECKPOINT_CHAPTER[id] ||
      checkpoint.maxChapter !== checkpoint.chapter ||
      checkpoint.chapter > s.maxChapter ||
      (crossing && (checkpoint.story[crossing.id] || !checkpoint.completed.includes(crossing.after))) ||
      (id === 'finale' &&
        (checkpoint.completed.includes('c12p09') ||
          !checkpoint.completed.includes('c12p08') ||
          !checkpoint.completed.includes('c12p06')))
    )
      throw new Error('A timeline checkpoint cannot be placed on this save.')
    checkProgress(checkpoint, chapters)
  }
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
