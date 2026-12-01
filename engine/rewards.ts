import type { Chapter, Save } from './types'
import { finished, unique } from './model'

export const ENDINGS = [
  {
    id: 'truth',
    title: 'The Truth',
    description: 'A redacted record enters the public archive.',
    epilogue:
      'Mara gives every verified extract its own page. Readers can trace the pieces back to the people who signed them. At the inquiry Adrian hears his own name, spoken by a witness for the first time in months. The clinic keeps its work under independent oversight.',
  },
  {
    id: 'witness',
    title: 'The Witness',
    description: 'A sealed deposition buys the witnesses time.',
    epilogue:
      'Two custodians sign for the envelope. Only the receipt goes public tonight. Emma makes tea for a brother she can finally call. The story is still waiting, but the original records now have someone besides Asterion to answer for them.',
  },
  {
    id: 'silence',
    title: 'The Silence',
    description: 'The release does not survive scrutiny.',
    epilogue:
      'Asterion challenges the chain of custody. Some witnesses withdraw, and the inquiry shelves its first hearing. In a quiet newsroom, Mara labels the packet with the names of the sources she still needs to protect.',
  },
  {
    id: 'false-verdict',
    title: 'The False Verdict',
    description: 'A finding is filed against the wrong person.',
    epilogue:
      'The allegation names Noah. Later, the porter’s independent carbon and the distribution copy surface together. They put Noah with the originals and the leak in the executive office. His access explained an opportunity. It never established authorship.',
  },
  {
    id: 'last-memory',
    title: 'The Last Memory',
    description: 'The system falls quiet. Its verified records survive.',
    epilogue:
      'The last reconstruction stops mid-sentence. Lena signs a receipt for the original patient records, each bearing the terms its donor chose. Years later a family opens one of those folders and finds an ordinary photograph, exactly as it was given.',
  },
  {
    id: 'guardian',
    title: 'The Guardian',
    description: 'The reconstruction system receives a binding charter.',
    epilogue:
      'ORION can preserve a trace, label an inference and refuse a contradiction. It can no longer turn a guess into a source. The first report under the charter consists of four words that once seemed impossible for the system to say. “I cannot establish that.”',
  },
  {
    id: 'archivist',
    title: 'The Archivist',
    description: 'A second signature appears in the register.',
    epilogue:
      'Two hands built the Archivist. Adrian wrote the questions. Noah made sure a copy could reach someone outside the building. The twelve margin marks fit the independent register you carried across the investigation. A new entry opens for your signature.',
  },
] as const

export function decideEnding(s: Save): string {
  const { c12p09: packet, c12p10: accusation, c12p11: fate } = s.decisions
  const independent = new Set(s.links.flat().map((id) => id.slice(0, 3))).size >= 4
  const goodPacket = packet === 'Verified extracts' && independent && s.trust.emma > 0
  if (accusation === 'Noah Reed') return 'false-verdict'
  if (fate === 'Seal testimony' && packet !== 'Unfiltered bundle' && s.trust.emma > 0) return 'witness'
  if (!goodPacket || accusation !== 'Executive office') return 'silence'
  if (fate === 'Disable ORION') return 'last-memory'
  if (fate === 'Restrict ORION' && s.trust.orion > 0 && s.completed.includes('c07p09')) return 'guardian'
  if (
    fate === 'Deposit with archivist' &&
    s.completed.filter((id) => /^c\d\dx$/.test(id)).length === 12 &&
    s.completed.includes('c11p10') &&
    s.trust.mara >= 2
  )
    return 'archivist'
  if (fate === 'Deposit with archivist') return 'witness'
  return 'truth'
}

const milestones: [string, string, string, (s: Save, chapters: Chapter[]) => boolean][] = [
  ['first-clue', 'First Clue', 'Pin your first source.', (s) => s.evidence.length >= 1],
  ['digital-detective', 'Digital Detective', 'File twenty-five findings.', (s) => s.completed.length >= 25],
  ['archivist', 'Archivist', 'Recover the Blackout master archive.', (s) => s.completed.includes('c09p11')],
  [
    'no-stone',
    'No Stone Unturned',
    'Inspect every record held in one case.',
    (s, cc) => cc.some((c) => c.artifacts.every((a) => s.seen.includes(a.id))),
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
    'Resolve the Pier Room contradiction matrix.',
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
    (s) => s.endings.includes('last-memory'),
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
  [
    'truth-seeker',
    'Truth Seeker',
    'Finish with a verified public disclosure.',
    (s) => s.endings.includes('truth'),
  ],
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
  ['all-endings', 'All Endings', 'Collect every final disposition.', (s) => s.endings.length === 7],
  [
    'nothing-escapes',
    'Nothing Escapes You',
    'Resolve all twelve optional investigations.',
    (s) => s.completed.filter((id) => /^c\d\dx$/.test(id)).length === 12,
  ],
  ['carbon-copy', 'Carbon Copy', 'Pin the porter’s signed Eastgate slip.', (s) => s.evidence.includes('c03a12')],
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
    'Revisit the observatory photograph in the trial archive.',
    (s) => s.completed.includes('c10p07'),
  ],
  [
    'quiet-charter',
    'A Quiet Charter',
    'Establish oversight of the reconstruction system.',
    (s) => s.endings.includes('guardian'),
  ],
  [
    'two-signatures',
    'Two Signatures',
    'Discover who signed as the Archivist.',
    (s) => s.endings.includes('archivist'),
  ],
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
