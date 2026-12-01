import { accessible, available, evaluate, finished, freshSave, unique } from '../../engine/model'
import { award, decideEnding } from '../../engine/rewards'
import { fixtureAnswers } from '../../engine/validate'
import { nightmareCheck } from '../../engine/variants'
import type { Chapter, Difficulty, Save } from '../../engine/types'

export type Route = { trust: string; packet: string; accusation: string; fate: string; optional?: boolean }
const base: Route = {
  trust: 'Share redacted records',
  packet: 'Verified extracts',
  accusation: 'Executive office',
  fate: 'Publish findings',
}
export const ROUTES: Record<string, Route> = {
  truth: base,
  witness: { ...base, packet: 'Withhold package', fate: 'Seal testimony' },
  silence: { ...base, trust: 'Send the full archive', packet: 'Unfiltered bundle' },
  'false-verdict': { ...base, accusation: 'Noah Reed' },
  'last-memory': { ...base, fate: 'Disable ORION' },
  guardian: { ...base, fate: 'Restrict ORION' },
  archivist: { ...base, fate: 'Deposit with archivist', optional: true },
}
export function simulate(chapters: Chapter[], route: Route, difficulty: Difficulty = 'Investigator') {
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
      s = result.save
      pending.splice(pending.indexOf(p), 1)
    }
    if (!finished(c, s)) throw new Error('Unresolved chapter ' + c.n)
  }
  const ending = decideEnding(s)
  return award({ ...s, ending, endings: [ending] }, chapters)
}
