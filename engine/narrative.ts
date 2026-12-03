import { CHECKPOINT_IDS, STORY_OPTIONS } from './types'
import type { Artifact, CampaignProgress, CheckpointId, Save, StoryChoices, StoryKey } from './types'

interface Choice {
  id: NonNullable<StoryChoices[StoryKey]>
  label: string
  detail: string
  receipt: string
}

interface Crossing {
  id: StoryKey
  chapter: number
  after: string
  incoming: string
  title: string
  message: string
  options: Choice[]
}

export const CROSSINGS: Crossing[] = [
  {
    id: 'photo',
    chapter: 1,
    after: 'c01p02',
    incoming: 'Family album · revision retained',
    title: 'Who gets the print?',
    message:
      '“I’m on the steps beside him.” Anu asks for the stamped scan as the album replaces its caption. Fathima can use a cropped copy to draw a response. The folio can hold both versions privately.',
    options: [
      {
        id: 'family',
        label: 'Send Anu the stamped scan',
        detail: 'Give the person in the picture a copy she can authenticate.',
        receipt:
          'Anu lays the scan beside the original sleeve. She asks you to keep her name off the public copy.',
      },
      {
        id: 'press',
        label: 'Let Fathima publish a cropped copy',
        detail: 'Invite a response with the faces covered and the original border intact.',
        receipt: 'Fathima publishes the border. Varsha Records issues a correction before the ink dries.',
      },
      {
        id: 'sealed',
        label: 'Seal both versions in the folio',
        detail: 'Keep custody of the annotated print and the revision log.',
        receipt: 'The folio saves two versions. An unsigned receipt appears in a separate drawer.',
      },
    ],
  },
  {
    id: 'witness',
    chapter: 3,
    after: 'c03p08',
    incoming: 'Lower Junction · dispatcher’s statement',
    title: 'Whose name goes on the record?',
    message:
      'Bindu can identify the export by a scratch across the viewer. She will sign the statement if you need someone to defend it in person. A sealed attribution keeps her name inside the evidence envelope.',
    options: [
      {
        id: 'named',
        label: 'File Bindu’s signed testimony',
        detail: 'Record her consent and leave the statement open to a challenge.',
        receipt: 'Bindu leaves her signature on the copy. “If they ask me twice, I’ll tell them twice.”',
      },
      {
        id: 'protected',
        label: 'Seal the witness’s name',
        detail: 'Keep the observable details in circulation under a protected witness number.',
        receipt: 'Bindu writes W-03 on the outside of the envelope and pushes it back across the desk.',
      },
    ],
  },
  {
    id: 'echo',
    chapter: 6,
    after: 'c06p08',
    incoming: 'ORION · source challenge',
    title: 'Your report answers you',
    message:
      'ORION replays your finding in a voice it labels as yours, then files it as a second witness to the same claim. That voice was generated from the words you typed. The export is waiting for you to approve it.',
    options: [
      {
        id: 'correct',
        label: 'Mark the citation as circular',
        detail: 'Send the correction to the independent index and preserve the quote for review.',
        receipt: 'The confidence bar drops. ORION leaves the empty portion of the account visible.',
      },
      {
        id: 'provisional',
        label: 'Retain the claim as provisional',
        detail: 'Allow the quote in a restricted draft with your uncertainty attached.',
        receipt: 'ORION stamps the replay PROVISIONAL. In the export preview the footnote is several pages away.',
      },
    ],
  },
  {
    id: 'transfer',
    chapter: 9,
    after: 'c09p10',
    incoming: 'Blackout · custodian response due',
    title: 'The archive has one live copy',
    message:
      'A restoration request bearing your desk number is already queued. The screen goes quiet before identifying who sent it. Keep the evidence with its present custodian, lodge a reading room deposit, or split the archive between two readers before reconnecting.',
    options: [
      {
        id: 'retain',
        label: 'Keep the existing chain of custody',
        detail: 'Preserve the route you chose for the photograph.',
        receipt: 'The original chain receives the recovered packet and a receipt for the attempted replacement.',
      },
      {
        id: 'bindery',
        label: 'Deposit at the Janatha Reading Room',
        detail: 'Put the sealed original under the reading room’s independent accession register.',
        receipt: 'Jaya George stamps your counterfoil before the replacement request can complete.',
      },
      {
        id: 'split',
        label: 'Split custody between two readers',
        detail: 'Send separately verifiable halves and require both custodians to open the whole.',
        receipt: 'Two separate acknowledgement marks come back. Neither reader has the entire archive.',
      },
    ],
  },
]

export const DEFAULT_STORY: Required<StoryChoices> = {
  photo: 'sealed',
  witness: 'protected',
  echo: 'provisional',
  transfer: 'retain',
}

export const CHECKPOINT_CHAPTER: Record<CheckpointId, number> = {
  photo: 1,
  witness: 3,
  echo: 6,
  transfer: 9,
  finale: 12,
}

export const CHECKPOINT_LABEL: Record<CheckpointId, string> = {
  photo: 'The amended photograph',
  witness: 'Bindu’s deposition',
  echo: 'The borrowed conclusion',
  transfer: 'Emergency custody',
  finale: 'The disclosure desk',
}

export function crossingAt(chapter: number) {
  return CROSSINGS.find((crossing) => crossing.chapter === chapter)
}

export function pendingCrossing(s: CampaignProgress) {
  const crossing = crossingAt(s.chapter)
  if (crossing && s.chapter === s.maxChapter && !s.story[crossing.id] && s.completed.includes(crossing.after))
    return crossing
}

export function onStoryRoute(artifact: Artifact, story: StoryChoices) {
  const condition = artifact.when
  return !condition || (story[condition.decision] ?? DEFAULT_STORY[condition.decision]) === condition.value
}

function capture(s: CampaignProgress): CampaignProgress {
  return {
    difficulty: s.difficulty,
    chapter: s.chapter,
    maxChapter: s.maxChapter,
    completed: s.completed,
    seen: s.seen,
    evidence: s.evidence,
    restored: s.restored,
    decisions: s.decisions,
    trust: s.trust,
    hints: s.hints,
    attempts: s.attempts,
    notes: s.notes,
    replies: s.replies,
    links: s.links,
    placements: s.placements,
    story: s.story,
    captionAltered: s.captionAltered,
  }
}

export function rememberCheckpoint(s: Save, id: CheckpointId): Save {
  if (s.checkpoints[id] || s.chapter !== CHECKPOINT_CHAPTER[id] || s.chapter !== s.maxChapter) return s
  return { ...s, checkpoints: { ...s.checkpoints, [id]: capture(s) } }
}

export function recordCrossing(s: Save, id: StoryKey, value: string): Save | null {
  const crossing = pendingCrossing(s)
  if (!s.started || s.ending || crossing?.id !== id || !(STORY_OPTIONS[id] as readonly string[]).includes(value))
    return null
  return { ...rememberCheckpoint(s, id), story: { ...s.story, [id]: value } }
}

export function forkCheckpoint(s: Save, id: CheckpointId): Save | null {
  const checkpoint = s.checkpoints[id]
  if (!checkpoint) return null
  const checkpoints = Object.fromEntries(
    CHECKPOINT_IDS.slice(0, CHECKPOINT_IDS.indexOf(id) + 1)
      .filter((key) => s.checkpoints[key])
      .map((key) => [key, s.checkpoints[key]]),
  )
  return { ...s, ...checkpoint, checkpoints, windows: [], pendingSummary: null, ending: null }
}
