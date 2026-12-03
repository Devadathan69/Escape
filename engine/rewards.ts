import type { Chapter, Save } from './types'
import { finished, unique } from './model'

import { ENDINGS, getEnding } from './endings'
import { onStoryRoute } from './narrative'

const hasFamily = (s: Save, id: string) => s.endings.some((ending) => getEnding(ending)?.family.id === id)

const milestones: [string, string, string, (s: Save, chapters: Chapter[]) => boolean][] = [
  ['first-clue', 'First Clue', 'Pin your first source.', (s) => s.evidence.length >= 1],
  ['digital-detective', 'Digital Detective', 'File twenty-five findings.', (s) => s.completed.length >= 25],
  ['archivist', 'Archivist', 'Recover the Blackout master archive.', (s) => s.completed.includes('c09p11')],
  [
    'no-stone',
    'No Stone Unturned',
    'Inspect every record held in one case.',
    (s, cc) =>
      cc.some((c) => c.artifacts.filter((a) => onStoryRoute(a, s.story)).every((a) => s.seen.includes(a.id))),
  ],
  [
    'perfect-timeline',
    'Perfect Timeline',
    'File the six-message timeline on the first attempt.',
    (s) => s.completed.includes('c02p09') && !s.attempts.c02p09,
  ],
  [
    'pattern-seeker',
    'Pattern Seeker',
    'Interpret the diagnostic symbol sequence.',
    (s) => s.completed.includes('c07p06'),
  ],
  [
    'contradiction-hunter',
    'Contradiction Hunter',
    'Resolve the Relief Camp Hall contradiction matrix.',
    (s) => s.completed.includes('c06p03'),
  ],
  [
    'trust-no-one',
    'Trust No One',
    'Trace apparently independent copies to a common origin.',
    (s) => s.completed.includes('c06p08'),
  ],
  [
    'independent-witness',
    'Independent Witness',
    'Corroborate the disputed intervention.',
    (s) => s.completed.includes('c11p07'),
  ],
  [
    'memory-keeper',
    'Memory Keeper',
    'Preserve the verified archive at shutdown.',
    (s) => hasFamily(s, 'last-memory'),
  ],
  [
    'ghost-hunter',
    'Ghost Hunter',
    'Identify the purpose of the autonomous process.',
    (s) => s.completed.includes('c07p10'),
  ],
  [
    'mole-unmasked',
    'The Mole Unmasked',
    'File a supported finding on the leak.',
    (s) => s.completed.includes('c08p10'),
  ],
  [
    'blackout-survivor',
    'Blackout Survivor',
    'Reconstruct the partially lost archive.',
    (s) => s.completed.includes('c09p11'),
  ],
  ['truth-seeker', 'Truth Seeker', 'Finish with a verified public disclosure.', (s) => hasFamily(s, 'truth')],
  [
    'zero-hints',
    'Zero Hints',
    'Reach a verdict without taking a campaign hint.',
    (s) => !!s.ending && !Object.values(s.hints).some(Boolean),
  ],
  ['case-closed', 'Case Closed', 'Resolve your first investigation.', (s, cc) => cc.some((c) => finished(c, s))],
  ['long-game', 'The Long Game', 'Spend an hour investigating active records.', (s) => s.playtime >= 3600],
  [
    'master-investigator',
    'Master Investigator',
    'File every mandatory finding.',
    (s) => s.completed.filter((id) => /^c\d\dp\d\d$/.test(id)).length >= 121,
  ],
  ['all-endings', 'All Endings', 'Collect all one hundred outcomes.', (s) => s.endings.length === ENDINGS.length],
  [
    'nothing-escapes',
    'Nothing Escapes You',
    'Resolve all twelve optional investigations.',
    (s) => s.completed.filter((id) => /^c\d\dx$/.test(id)).length === 12,
  ],
  [
    'carbon-copy',
    'Carbon Copy',
    'Pin the porter’s signed Lower Junction slip.',
    (s) => s.evidence.includes('c03a12'),
  ],
  ['first-thread', 'First Thread', 'Make an evidence-board connection.', (s) => s.links.length > 0],
  [
    'margin-note',
    'In the Margin',
    'Annotate a pinned source.',
    (s) => Object.values(s.notes).some((v) => v.trim().length > 0),
  ],
  ['recovery', 'Recovered from Trash', 'Restore a discarded item.', (s) => s.restored.length > 0],
  ['correspondent', 'Correspondent', 'Send a scripted reply.', (s) => Object.keys(s.replies).length > 0],
  ['print-keeper', 'Print Keeper', 'Preserve the stopped-clock photograph.', (s) => s.evidence.includes('c01a03')],
  ['researcher', 'Researcher', 'Collect fifty independent exhibits and copies.', (s) => s.evidence.length >= 50],
  [
    'after-hours',
    'After Hours',
    'Finish three chapters on Nightmare.',
    (s, cc) => s.difficulty === 'Nightmare' && cc.filter((c) => finished(c, s)).length >= 3,
  ],
  [
    'notation',
    'Chronologist',
    'Place three exhibits on the evidence timeline.',
    (s) => Object.values(s.placements).filter((v) => v && v !== 'Unplaced').length >= 3,
  ],
  [
    'other-side',
    'The Other Side',
    'Revisit the House No. 17 photograph in the trial archive.',
    (s) => s.completed.includes('c10p07'),
  ],
  [
    'quiet-charter',
    'A Quiet Charter',
    'Establish oversight of the reconstruction system.',
    (s) => hasFamily(s, 'guardian'),
  ],
  ['two-signatures', 'Two Signatures', 'Discover who signed as the Archivist.', (s) => hasFamily(s, 'archivist')],
]
for (let n = 1; n <= 12; n++) {
  const code = String(n).padStart(2, '0')
  milestones.push([
    'margin-' + code,
    'Marginalia ' + code,
    'Resolve the optional discovery in case ' + code + '.',
    (s) => s.completed.includes('c' + code + 'x'),
  ])
}
export const ACHIEVEMENTS = milestones.map(([id, title, description]) => ({ id, title, description }))
export function award(s: Save, chapters: Chapter[]): Save {
  let achievements = s.achievements
  for (const [id, , , test] of milestones)
    if (!achievements.includes(id) && test(s, chapters)) achievements = unique(achievements, id)
  return achievements === s.achievements ? s : { ...s, achievements }
}
