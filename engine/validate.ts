import { APP_IDS, STORY_OPTIONS, type Chapter, type Puzzle } from './types'
import { COUNTS } from '../content/catalog'
import { matches } from './model'
import { CROSSINGS } from './narrative'

export function validateContent(chapters: Chapter[]): string[] {
  const issues: string[] = []
  const allP = chapters.flatMap((c) => c.puzzles),
    allA = chapters.flatMap((c) => c.artifacts)
  const puzzleBy = new Map(allP.map((p) => [p.id, p])),
    artifactBy = new Map(allA.map((a) => [a.id, a]))
  const all = [...allP.map((p) => p.id), ...allA.map((a) => a.id)]
  if (new Set(all).size !== all.length) issues.push('Duplicate campaign identifiers')
  if (chapters.length !== 12) issues.push('Expected twelve chapters')
  for (const crossing of CROSSINGS) {
    if (
      !chapters.find((c) => c.n === crossing.chapter)?.puzzles.some((p) => p.id === crossing.after && !p.optional)
    )
      issues.push(crossing.id + ': narrative decision needs a mandatory trigger in its own case')
    if (STORY_OPTIONS[crossing.id].some((value) => !crossing.options.some((option) => option.id === value)))
      issues.push(crossing.id + ': narrative choice is missing')
  }
  const known = new Set<string>()
  for (const [index, c] of chapters.entries()) {
    const prefix = 'c' + String(c.n).padStart(2, '0')
    if (c.n !== index + 1 || !c.title || !c.intro || !c.escalation || !c.outro || !c.characters.length)
      issues.push('Incomplete chapter ' + c.n)
    const mandatory = c.puzzles.filter((p) => !p.optional)
    if (mandatory.length !== COUNTS[index]) issues.push(prefix + ': mandatory count is ' + mandatory.length)
    if (!c.puzzles.some((p) => p.id === prefix + 'x' && p.optional))
      issues.push(prefix + ': missing optional branch')
    for (const id of c.featured ?? []) {
      if (!c.artifacts.some((a) => a.id === id)) issues.push(prefix + ': unknown featured record ' + id)
    }
    for (const a of c.artifacts) {
      if (
        !a.id.startsWith(prefix) ||
        !APP_IDS.includes(a.app) ||
        !a.title.trim() ||
        !a.by.trim() ||
        !a.stamp.trim() ||
        !a.body.trim()
      )
        issues.push(a.id + ': incomplete exhibit')
      if (a.gate && !puzzleBy.has(a.gate)) issues.push(a.id + ': unknown gate ' + a.gate)
    }
    for (const p of c.puzzles) {
      if (
        !p.id.startsWith(prefix) ||
        !p.prompt ||
        !p.feedback ||
        !p.solved ||
        !p.sources.length ||
        !p.answer.length ||
        p.answer.some((v) => !v.trim())
      )
        issues.push(p.id + ': missing investigation data')
      if (p.hints.length !== 3 || p.hints.some((v) => !v.trim()) || new Set(p.hints).size !== 3)
        issues.push(p.id + ': needs three distinct hints')
      for (const id of p.needs) if (!puzzleBy.has(id)) issues.push(p.id + ': unknown prerequisite ' + id)
      for (const id of p.sources) if (!artifactBy.has(id)) issues.push(p.id + ': unknown source ' + id)
      if (p.sources.some((id) => artifactBy.get(id)?.when))
        issues.push(p.id + ': story branch controls an essential source')
      if (
        (p.mode === 'link' && (p.options ?? []).some((id) => !artifactBy.has(id))) ||
        (p.mode === 'link' && p.answer.some((id) => !p.sources.includes(id)))
      )
        issues.push(p.id + ': invalid evidence link choices')
      if (p.mode !== 'text' && (!p.options || !p.options.length)) issues.push(p.id + ': missing choices')
      const vocab = p.mode === 'classify' ? p.groups : p.options
      if (p.mode !== 'text' && p.answer.some((v) => !vocab?.includes(v)))
        issues.push(p.id + ': answer outside declared choices')
      if (p.mode === 'classify' && p.answer.length !== p.options?.length)
        issues.push(p.id + ': incomplete classification')
      if (p.mode === 'order' && new Set(p.answer).size !== p.answer.length)
        issues.push(p.id + ': ambiguous sequence')
      if (!matches(p, fixtureAnswers(p))) issues.push(p.id + ': rejects its own solution')
    }
    // The real fixed point includes exhibit gates, cross-case edges and optional isolation.
    // A mandatory finding may never depend on a secret discovery.
    for (const candidates of [mandatory, c.puzzles]) {
      let lastSize = -1
      while (lastSize !== known.size) {
        lastSize = known.size
        for (const p of candidates) {
          if (!p.needs.every((id) => known.has(id))) continue
          if (
            p.sources.every((id) => {
              const a = artifactBy.get(id)
              return !!a && Number(id.slice(1, 3)) <= c.n && (!a.gate || known.has(a.gate))
            })
          )
            known.add(p.id)
        }
      }
      for (const p of candidates)
        if (!known.has(p.id)) issues.push(p.id + ': unreachable, circular or gated behind a future finding')
    }
    const final = mandatory[mandatory.length - 1]
    if (final) {
      const ancestry = new Set<string>()
      const visit = (id: string) => {
        if (ancestry.has(id)) return
        ancestry.add(id)
        const p = puzzleBy.get(id)
        for (const v of p?.needs ?? []) visit(v)
        for (const v of p?.sources ?? []) {
          const a = artifactBy.get(v)
          if (a?.gate) visit(a.gate)
        }
      }
      visit(final.id)
      for (const p of mandatory) if (!ancestry.has(p.id)) issues.push(final.id + ': resolution can bypass ' + p.id)
    }
    // Enter the next chapter with mandatory progress only.
    for (const p of c.puzzles) if (p.optional) known.delete(p.id)
  }
  return issues
}
export const fixtureAnswers = (p: Puzzle) =>
  ['text', 'select', 'decision'].includes(p.mode) ? p.answer.slice(0, 1) : [...p.answer]
