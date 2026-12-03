import { beforeAll, describe, expect, it } from 'vitest'
import { loadThrough } from '../../content/catalog'
import { available, connect, decisionTrust, evaluate, freshSave, matches, normalize } from '../../engine/model'
import type { Chapter, Save } from '../../engine/types'
import { ACHIEVEMENTS, award } from '../../engine/rewards'
import { ENDINGS, continuationFile, decideEnding, endingFamily } from '../../engine/endings'
import { forkCheckpoint, onStoryRoute, pendingCrossing, recordCrossing } from '../../engine/narrative'
import { fixtureAnswers, validateContent } from '../../engine/validate'
import { nightmareCheck } from '../../engine/variants'
import { checkReferences, parseSave } from '../../lib/persistence/schema'
import { ROUTES, simulate, storyRoute } from '../fixtures/campaign'

let chapters: Chapter[], full: Save
beforeAll(async () => {
  chapters = await loadThrough(12)
  full = simulate(chapters, ROUTES.archivist)
})

describe('campaign integrity', () => {
  it('validates every mandatory and optional branch, including real exhibit gates', () => {
    expect(validateContent(chapters)).toEqual([])
    expect(chapters.flatMap((c) => c.puzzles).filter((p) => !p.optional)).toHaveLength(121)
    expect(chapters.flatMap((c) => c.puzzles).filter((p) => p.optional)).toHaveLength(12)
  })
  it('detects missing sources, cycles, missing hints and self-gated artifacts', () => {
    const bad = structuredClone(chapters),
      p = bad[0].puzzles[0]
    p.needs = [p.id]
    p.hints = ['', '', '']
    p.sources.push('c01missing')
    const issues = validateContent(bad).join(' ')
    expect(issues).toMatch(/unreachable/)
    expect(issues).toMatch(/unknown source/)
    expect(issues).toMatch(/hints/)
  })
  it('normalizes dates, capitalization, typography and whitespace without fuzzy guessing', () => {
    expect(normalize(' 14/08/2021 ')).toBe(normalize('14-08-2021'))
    expect(normalize('ÁnU Soman')).toBe('anusoman')
    const task = chapters[0].puzzles.find((p) => p.id === 'c01p03')!
    expect(matches(task, ['14.08.2021'])).toBe(true)
    expect(matches(task, ['14082020'])).toBe(false)
  })
  it('does not file an unsubstantiated deduction and does not penalize a missing source', () => {
    const p = chapters[0].puzzles[0],
      s = freshSave('Story', true)
    expect(available(p, s)).toBe(true)
    const blocked = evaluate(p, fixtureAnswers(p), s)
    expect(blocked.ok).toBe(false)
    expect(blocked.save).toBe(s)
    const ready = { ...s, seen: p.sources, evidence: p.sources }
    const wrong = evaluate(p, ['wrong answer'], ready)
    expect(wrong.save.attempts[p.id]).toBe(1)
    const correct = evaluate(p, fixtureAnswers(p), wrong.save)
    expect(correct.ok).toBe(true)
    expect(evaluate(p, [], correct.save).save).toBe(correct.save)
  })
  it('treats evidence sets as sets, sequences as ordered, and classifications row by row', () => {
    const ps = chapters.flatMap((c) => c.puzzles)
    const multi = ps.find((p) => p.mode === 'multi' && p.answer.length > 1)!,
      ord = ps.find((p) => p.mode === 'order')!,
      cl = ps.find((p) => p.mode === 'classify')!
    expect(matches(multi, [...multi.answer].reverse())).toBe(true)
    expect(
      matches(
        multi,
        multi.answer.map(() => multi.answer[0]),
      ),
    ).toBe(false)
    expect(matches(ord, [...ord.answer].reverse())).toBe(false)
    expect(matches(cl, cl.answer)).toBe(true)
    expect(matches(cl, cl.answer.slice(1))).toBe(false)
  })
  it('keeps manual edges undirected, unique, and bound to pinned evidence', () => {
    const s = { ...freshSave(), evidence: ['c01a01', 'c01a02'] }
    const linked = connect(s, 'c01a02', 'c01a01')
    expect(linked.links).toEqual([['c01a01', 'c01a02']])
    expect(connect(linked, 'c01a01', 'c01a02')).toBe(linked)
    expect(connect(s, 'c01a01', 'c01a01')).toBe(s)
    expect(connect(s, 'c01a01', 'c01a07')).toBe(s)
  })
  it('requires additional source attribution for Nightmare optional leads', () => {
    const c = chapters[0],
      p = c.puzzles.find((t) => t.optional)!,
      variant = nightmareCheck(p, c)!
    const s = { ...full, difficulty: 'Nightmare' as const, completed: full.completed.filter((id) => id !== p.id) }
    expect(evaluate(p, fixtureAnswers(p), s, c).ok).toBe(false)
    expect(evaluate(p, [...fixtureAnswers(p), variant.answer], s, c).ok).toBe(true)
  })
})

describe('dispositions and collection', () => {
  it('assigns one number, written scene, and sequel lead to each of the 100 outcomes', () => {
    expect(ENDINGS).toHaveLength(100)
    for (const field of ['id', 'number', 'title', 'epilogue', 'nextLead'] as const)
      expect(new Set(ENDINGS.map((ending) => ending[field])).size).toBe(100)
    expect(continuationFile('guardian.press.named')).toMatchObject({
      custodian: 'press',
      testimony: 'Bindu Varghese',
      orion: 'restricted',
    })
    expect(continuationFile('guardian.press.protected').testimony).toBe('W-03')
  })
  for (const difficulty of ['Story', 'Investigator', 'Nightmare'] as const) {
    it(
      difficulty + ' reaches all 100 outcomes through actual play rules',
      () => {
        for (const ending of ENDINGS) {
          const s = simulate(chapters, ROUTES[ending.family.id], difficulty, storyRoute(ending))
          expect(s.ending).toBe(ending.id)
          expect(() => checkReferences(s, chapters)).not.toThrow()
        }
      },
      10000,
    )
  }
  it('protects secret and deliberative outcomes with evidence and trust', () => {
    const forged = { ...full, completed: full.completed.filter((id) => id !== 'c03x') }
    expect(endingFamily(forged)).toBe('witness')
    expect(endingFamily({ ...full, links: [] })).toBe('silence')
    const trust = decisionTrust({ ...full.decisions, c10p10: 'Send the full archive' })
    expect(endingFamily({ ...full, trust })).toBe('silence')
    const inherited = { ...full, decisions: { ...full.decisions, c12p11: 'Entrust Subject 07' } }
    expect(endingFamily(inherited)).toBe('inheritance')
    expect(endingFamily({ ...inherited, story: { ...inherited.story, echo: 'provisional' } })).toBe('truth')
  })
  it('resolves every permitted combination of custody, disclosure, accusation and disposition', () => {
    const choices = (id: string) => chapters.flatMap((c) => c.puzzles).find((p) => p.id === id)!.answer
    const valid = new Set<string>(ENDINGS.map((e) => e.id))
    const reached = new Set<string>()
    for (const trust of choices('c10p10'))
      for (const packet of choices('c12p09'))
        for (const accusation of choices('c12p10'))
          for (const fate of choices('c12p11')) {
            const decisions = {
              ...full.decisions,
              c10p10: trust,
              c12p09: packet,
              c12p10: accusation,
              c12p11: fate,
            }
            const ending = decideEnding({ ...full, decisions, trust: decisionTrust(decisions) })
            expect(valid.has(ending)).toBe(true)
            reached.add(ending)
          }
    expect(reached.size).toBe(10)
  })
  it('recognizes real only-earned achievements and preserves prior outcomes', () => {
    expect(ACHIEVEMENTS.length).toBeGreaterThanOrEqual(30)
    expect(award(freshSave(), chapters).achievements).toEqual([])
    expect(full.achievements).toContain('two-signatures')
    expect(award({ ...full, endings: ENDINGS.map((e) => e.id) }, chapters).achievements).toContain('all-endings')
  })
})

describe('story choices and timeline checkpoints', () => {
  it('shows exactly one Chapter 3 callback for the photo decision and carries the ORION correction forward', () => {
    const mailbox = chapters[2].artifacts.filter((a) => a.when)
    for (const [photo, id] of [
      ['family', 'c03a16'],
      ['press', 'c03a17'],
      ['sealed', 'c03a18'],
    ] as const)
      expect(mailbox.filter((a) => onStoryRoute(a, { photo })).map((a) => a.id)).toEqual([id])
    const reply = chapters[10].artifacts.filter((a) => a.when)
    expect(reply.filter((a) => onStoryRoute(a, { echo: 'correct' })).map((a) => a.id)).toEqual(['c11a16'])
    expect(reply.filter((a) => onStoryRoute(a, { echo: 'provisional' })).map((a) => a.id)).toEqual(['c11a17'])
  })
  it('forks from before a decision, preserving discoveries and retiring checkpoints from the abandoned timeline', () => {
    const previous = forkCheckpoint(full, 'photo')!
    expect(previous.endings).toEqual(full.endings)
    expect(previous.ending).toBeNull()
    expect(previous.maxChapter).toBe(1)
    expect(previous.story).toEqual({})
    expect(pendingCrossing(previous)?.id).toBe('photo')
    expect(Object.keys(previous.checkpoints)).toEqual(['photo'])
    const fork = recordCrossing(previous, 'photo', 'press')!
    expect(fork.story.photo).toBe('press')
    expect(recordCrossing(fork, 'photo', 'family')).toBeNull()
    expect(() => checkReferences(fork, chapters)).not.toThrow()
    const finale = forkCheckpoint(full, 'finale')!
    expect(finale.story).toEqual(full.story)
    expect(finale.decisions.c12p09).toBeUndefined()
    expect(finale.completed).not.toContain('c12p12')
    expect(() => checkReferences(finale, chapters)).not.toThrow()
  })
})

describe('local save files', () => {
  it('round trips a fully played campaign and its evidence board', () => {
    const imported = parseSave(JSON.parse(JSON.stringify({ format: 'ESCAPE.EXE', save: full })))
    expect(imported).toEqual(full)
    expect(() => checkReferences(imported, chapters)).not.toThrow()
  })
  it('migrates version 1 records and recovers defaults', () => {
    const old = { version: 1, chapter: 1, completed: [], evidence: ['c01a01'], settings: { master: 15 } }
    const s = parseSave(old)
    expect(s.version).toBe(3)
    expect(s.seen).toContain('c01a01')
    expect(s.settings.master).toBe(15)
    expect(() => checkReferences(s, chapters.slice(0, 1))).not.toThrow()
  })
  it('migrates the original seven endings and preserves the old campaign findings', () => {
    const s = parseSave({ ...full, version: 2, ending: 'archivist', endings: ['archivist', 'guardian'] })
    expect(s.ending).toBe('archivist.sealed.protected')
    expect(s.endings).toEqual(['archivist.sealed.protected', 'guardian.sealed.protected'])
    expect(s.completed).toEqual(full.completed)
    expect(s.checkpoints).toEqual({})
    expect(() => checkReferences(s, chapters)).not.toThrow()
  })
  it('reads the earlier name of the accused and keeps the ending on file', () => {
    const previous = simulate(chapters, ROUTES['false-verdict'])
    const updated = parseSave({
      ...previous,
      decisions: { ...previous.decisions, c12p10: 'Noah Reed' },
    })
    expect(updated.decisions.c12p10).toBe('Biju Thomas')
    expect(updated.ending).toBe(previous.ending)
    expect(() => checkReferences(updated, chapters)).not.toThrow()
  })
  it('rejects unknown versions, polluted record keys, nonexistent references and incomplete decisions', () => {
    expect(() => parseSave({ ...full, version: 99 })).toThrow()
    expect(() => parseSave({ ...full, notes: JSON.parse('{"__proto__":"x"}') })).toThrow()
    expect(() => checkReferences({ ...full, evidence: [...full.evidence, 'c01a999'] }, chapters)).toThrow()
    expect(() => checkReferences({ ...full, decisions: {} }, chapters)).toThrow()
    expect(() => parseSave({ ...full, settings: { ...full.settings, master: 101 } })).toThrow()
    expect(() => checkReferences({ ...full, checkpoints: { photo: full.checkpoints.finale } }, chapters)).toThrow()
  })
})
