import { CATALOG } from '../content/catalog'
import { ACHIEVEMENTS } from './rewards'
import type { AppId, Artifact, Chapter, Mode, Puzzle } from './types'

type Interaction = { action: string; alternative: string; minutes: number }

const interactions: Record<Mode, Interaction> = {
  text: {
    action: 'Enter an inference',
    alternative: 'Type or paste the answer in a labelled text field.',
    minutes: 2,
  },
  select: {
    action: 'Choose a supported finding',
    alternative: 'Use the labelled choices by keyboard or tap.',
    minutes: 2,
  },
  multi: {
    action: 'Select the complete set',
    alternative: 'Toggle each labelled choice individually.',
    minutes: 3,
  },
  order: {
    action: 'Arrange the sequence',
    alternative: 'Move each item with its explicit ordering controls.',
    minutes: 3,
  },
  link: {
    action: 'Attach supporting exhibits',
    alternative: 'Choose exhibits by title using the evidence controls.',
    minutes: 3,
  },
  classify: {
    action: 'Assign a category to each item',
    alternative: 'Use each item’s labelled category selector.',
    minutes: 3,
  },
  decision: {
    action: 'Record a narrative decision',
    alternative: 'Read the options and choose one using keyboard or touch.',
    minutes: 2,
  },
}

// These IDs point to the actual conditions and display copy maintained in rewards.ts.
const namedFindingAwards: Record<string, string[]> = {
  c02p09: ['perfect-timeline'],
  c06p03: ['contradiction-hunter'],
  c06p08: ['trust-no-one'],
  c07p06: ['pattern-seeker'],
  c07p10: ['ghost-hunter'],
  c08p10: ['mole-unmasked'],
  c09p11: ['archivist', 'blackout-survivor'],
  c10p07: ['other-side'],
  c11p07: ['independent-witness'],
  c12p12: [
    'master-investigator',
    'zero-hints',
    'truth-seeker',
    'memory-keeper',
    'quiet-charter',
    'two-signatures',
    'all-endings',
  ],
}

function sourceMetadata(artifact: Artifact, owner: Chapter, findings: Puzzle[]) {
  const words = (text: string) =>
    text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim()
  const searchable = ' ' + words([artifact.title, artifact.by, artifact.body, artifact.detail].join(' ')) + ' '
  const characters = owner.characters.filter((character) => {
    const name = words(character.replace(/^dr\.\s*/i, ''))
    const first = name.split(' ')[0]
    // A bell on a tape or a reed in a basket is not a reference to Otis Bell or Noah Reed.
    return (
      searchable.includes(' ' + name + ' ') ||
      (name.includes(' ') && first !== 'the' && first !== 'subject' && searchable.includes(' ' + first + ' '))
    )
  })
  const peers = findings
    .filter((finding) => finding.sources.includes(artifact.id))
    .flatMap((finding) => finding.sources)
  return {
    id: artifact.id,
    title: artifact.title,
    sourceArtifact: artifact.id,
    sourceApp: artifact.app,
    chapter: owner.n,
    description: artifact.body,
    timestamp: artifact.stamp,
    characters,
    tags: artifact.tags ?? [],
    provenance: artifact.provenance ?? artifact.by,
    // A declaration of origin or a confidence label is evidence for the player to examine.
    reliability: 'unassessed' as const,
    relatedEvidence: [...new Set(peers.filter((id) => id !== artifact.id))],
  }
}

export function findingMetadata(chapter: Chapter, puzzle: Puzzle, mounted: readonly Chapter[] = [chapter]) {
  const profile = interactions[puzzle.mode]
  const findings = mounted.flatMap((c) => c.puzzles)
  const exhibits = new Map(
    mounted.flatMap((c) => c.artifacts.map((artifact) => [artifact.id, { artifact, owner: c }] as const)),
  )
  const applications = new Set<AppId>([puzzle.app])
  const alternatives = new Set([profile.alternative])
  const actions = new Set(['Inspect and pin the cited records', profile.action])
  const sources = puzzle.sources.map((id) => {
    const entry = exhibits.get(id)
    if (!entry) return { id, evidence: null }
    const { artifact, owner } = entry
    applications.add(artifact.app)
    if (artifact.deleted) actions.add('Restore the discarded exhibit')
    if (artifact.hidden) actions.add('Locate the hidden exhibit')
    if (artifact.kind === 'image' || artifact.app === 'gallery')
      alternatives.add('Read the written image description.')
    if (artifact.kind === 'audio' || artifact.app === 'audio') alternatives.add('Read the recording transcript.')
    if (artifact.kind === 'video' || artifact.app === 'cctv')
      alternatives.add('Read the frame descriptions in sequence.')
    return { id, evidence: sourceMetadata(artifact, owner, findings) }
  })

  // Reading time is an editorial estimate from interaction and source count, with room for cross-checking.
  const min = profile.minutes + Math.max(0, puzzle.sources.length - 1)
  const max = min + (puzzle.mode === 'order' || puzzle.mode === 'classify' ? 3 : 2)
  const awards = new Set(['digital-detective', ...(namedFindingAwards[puzzle.id] ?? [])])
  const lastRequired = chapter.puzzles.filter((item) => !item.optional).at(-1)
  if (lastRequired?.id === puzzle.id) {
    awards.add('case-closed')
    awards.add('after-hours')
  }
  if (puzzle.optional) {
    awards.add('margin-' + String(chapter.n).padStart(2, '0'))
    awards.add('nothing-escapes')
  }
  return {
    id: puzzle.id,
    chapterId: chapter.n,
    mode: puzzle.mode,
    difficulty: CATALOG.find((item) => item.n === chapter.n)?.difficulty ?? 'Unrated',
    estimatedMinutes: { min, max, label: min + '–' + max + ' min' },
    prerequisites: [...puzzle.needs],
    sources,
    applicationIds: [...applications],
    availableInteractions: [...actions],
    accessibilityAlternatives: [...alternatives],
    successConsequences: [puzzle.solved, ...(puzzle.consequences ?? [])],
    unlockableArtifacts: [...exhibits.values()]
      .filter(({ artifact }) => artifact.gate === puzzle.id)
      .map(({ artifact }) => artifact.id),
    achievementConditions: ACHIEVEMENTS.filter((award) => awards.has(award.id)).map(({ id, description }) => ({
      id,
      condition: description,
    })),
  }
}
