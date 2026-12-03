import { accessible, available, evaluate, finished, freshSave, unique } from '../../engine/model'
import { award } from '../../engine/rewards'
import { ENDINGS, decideEnding } from '../../engine/endings'
import { DEFAULT_STORY, pendingCrossing, recordCrossing, rememberCheckpoint } from '../../engine/narrative'
import type { EndingFamilyId } from '../../content/endings'
import { fixtureAnswers } from '../../engine/validate'
import { nightmareCheck } from '../../engine/variants'
import type { Chapter, Difficulty, Save, StoryChoices } from '../../engine/types'

export type Route = { trust: string; packet: string; accusation: string; fate: string; optional?: boolean }
const base: Route = {
  trust: 'Share redacted records',
  packet: 'Verified extracts',
  accusation: 'Executive office',
  fate: 'Publish findings',
}
export const ROUTES: Record<EndingFamilyId, Route> = {
  truth: base,
  witness: { ...base, packet: 'Withhold package', fate: 'Seal testimony' },
  silence: { ...base, trust: 'Send the full archive', packet: 'Unfiltered bundle' },
  'false-verdict': { ...base, accusation: 'Biju Thomas' },
  'last-memory': { ...base, fate: 'Disable ORION' },
  guardian: { ...base, fate: 'Restrict ORION' },
  archivist: { ...base, fate: 'Deposit with archivist', optional: true },
  bargain: { ...base, packet: 'Withhold package', fate: 'Negotiate safe passage' },
  fracture: { ...base, fate: 'Release parallel dossiers' },
  inheritance: { ...base, fate: 'Entrust Subject 07' },
}

export function storyRoute(ending: (typeof ENDINGS)[number]): StoryChoices {
  const { custodian, witness } = ending
  return {
    photo: custodian === 'bindery' || custodian === 'split' ? 'sealed' : custodian,
    witness,
    echo: 'correct',
    transfer: custodian === 'bindery' || custodian === 'split' ? custodian : 'retain',
  }
}

export function simulate(
  chapters: Chapter[],
  route: Route,
  difficulty: Difficulty = 'Investigator',
  story: StoryChoices = { ...DEFAULT_STORY, echo: 'correct' },
) {
  let s: Save = freshSave(difficulty, true)
  const choices: Record<string, string> = {
    c10p10: route.trust,
    c12p09: route.packet,
    c12p10: route.accusation,
    c12p11: route.fate,
  }
  const exhibits = new Map(chapters.flatMap((c) => c.artifacts).map((a) => [a.id, a]))
  for (const c of chapters) {
    s = { ...s, chapter: c.n, maxChapter: c.n }
    const pending = c.puzzles.filter((p) => route.optional || !p.optional)
    while (pending.length) {
      // Prioritize optional leads before closing a case, as an investigator can in the UI.
      const ordered = [...pending].sort((a, b) => Number(!!b.optional) - Number(!!a.optional))
      const p = ordered.find(
        (p) =>
          available(p, s) &&
          p.sources.every((id) => {
            const a = exhibits.get(id)
            return !!a && accessible(a, s) && Number(id.slice(1, 3)) <= c.n
          }),
      )
      if (!p) throw new Error('Softlock at case ' + c.n + ': ' + pending.map((p) => p.id).join(', '))
      for (const id of p.sources) {
        const a = exhibits.get(id)!
        s.seen = unique(s.seen, id)
        if (a.deleted) s.restored = unique(s.restored, id)
        s.evidence = unique(s.evidence, id)
      }
      const answer = choices[p.id] ? [choices[p.id]] : fixtureAnswers(p)
      const extra = difficulty === 'Nightmare' && nightmareCheck(p, c)
      if (extra) answer.push(extra.answer)
      const result = evaluate(p, answer, s, c)
      if (!result.ok) throw new Error(p.id + ': ' + result.message)
      s =
        p.id === 'c12p09'
          ? { ...result.save, checkpoints: rememberCheckpoint(s, 'finale').checkpoints }
          : result.save
      pending.splice(pending.indexOf(p), 1)
    }
    if (!finished(c, s)) throw new Error('Unresolved chapter ' + c.n)
    const crossing = pendingCrossing(s)
    if (crossing) {
      const result = recordCrossing(s, crossing.id, story[crossing.id] ?? DEFAULT_STORY[crossing.id])
      if (!result) throw new Error('Unresolved story decision: ' + crossing.id)
      s = result
    }
  }
  const ending = decideEnding(s)
  return award({ ...s, ending, endings: [ending] }, chapters)
}
