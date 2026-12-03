import { CLOSING_SCENES, ENDING_FAMILIES, type EndingFamilyId } from '../content/endings'
import { DEFAULT_STORY } from './narrative'
import type { Save } from './types'

export { ENDING_FAMILIES }
export const CUSTODIANS = {
  family: 'Anu Soman',
  press: 'Fathima Basheer',
  sealed: 'The investigator’s folio',
  bindery: 'Janatha Reading Room',
  split: 'Two independent readers',
} as const

const custodianIds = ['family', 'press', 'sealed', 'bindery', 'split'] as const
const witnessPolicies = ['named', 'protected'] as const
export type Custodian = (typeof custodianIds)[number]
export type WitnessPolicy = (typeof witnessPolicies)[number]
export type EndingId = `${EndingFamilyId}.${Custodian}.${WitnessPolicy}`

export const FINALE_OPTIONS = [
  'Publish findings',
  'Seal testimony',
  'Disable ORION',
  'Restrict ORION',
  'Deposit with archivist',
  'Negotiate safe passage',
  'Release parallel dossiers',
  'Entrust Subject 07',
] as const

const endingId = (family: EndingFamilyId, custodian: Custodian, witness: WitnessPolicy): EndingId =>
  `${family}.${custodian}.${witness}`

export const ENDINGS = ENDING_FAMILIES.flatMap((family, familyIndex) =>
  custodianIds.flatMap((custodian, custodianIndex) =>
    witnessPolicies.map((witness, witnessIndex) => {
      const variantIndex = custodianIndex * witnessPolicies.length + witnessIndex
      const [title, epilogue, nextLead] = CLOSING_SCENES[family.id][variantIndex]
      return {
        id: endingId(family.id, custodian, witness),
        number: familyIndex * CLOSING_SCENES[family.id].length + variantIndex + 1,
        family,
        custodian,
        witness,
        title,
        epilogue,
        nextLead,
      }
    }),
  ),
)

const endingIndex = new Map<string, (typeof ENDINGS)[number]>(ENDINGS.map((ending) => [ending.id, ending]))
export const getEnding = (id: string | null | undefined) => (id ? endingIndex.get(id) : undefined)
export function upgradeEndingId(id: unknown) {
  const family = ENDING_FAMILIES.slice(0, 7).find((row) => row.id === id)
  return family ? endingId(family.id, DEFAULT_STORY.photo, DEFAULT_STORY.witness) : id
}

export function endingFamily(s: Save): EndingFamilyId {
  const { c12p09: packet, c12p10: accusation, c12p11: fate } = s.decisions
  const independent = new Set(s.links.flat().map((id) => id.slice(0, 3))).size >= 4
  const corroborated = independent && s.trust.emma > 0 && accusation === 'Executive office'
  if (accusation === 'Biju Thomas') return 'false-verdict'
  if (fate === 'Seal testimony' && packet !== 'Unfiltered bundle' && s.trust.emma > 0) return 'witness'
  if (fate === 'Negotiate safe passage' && corroborated && packet !== 'Unfiltered bundle') return 'bargain'
  if (!corroborated || packet !== 'Verified extracts') return 'silence'
  if (fate === 'Release parallel dossiers') return 'fracture'
  if (fate === 'Entrust Subject 07' && s.story.echo === 'correct' && s.completed.includes('c12p07'))
    return 'inheritance'
  if (fate === 'Disable ORION') return 'last-memory'
  if (fate === 'Restrict ORION' && s.trust.orion > 0 && s.completed.includes('c07p09')) return 'guardian'
  if (fate === 'Deposit with archivist') {
    const allMargins = s.completed.filter((id) => /^c\d\dx$/.test(id)).length === 12
    return allMargins && s.completed.includes('c11p10') && s.trust.mara >= 2 ? 'archivist' : 'witness'
  }
  return 'truth'
}

export function decideEnding(s: Save): EndingId {
  const transfer = s.story.transfer ?? DEFAULT_STORY.transfer
  const custodian = transfer === 'retain' ? (s.story.photo ?? DEFAULT_STORY.photo) : transfer
  return endingId(endingFamily(s), custodian, s.story.witness ?? DEFAULT_STORY.witness)
}

export function continuationFile(id: EndingId) {
  const outcome = endingIndex.get(id)!
  return {
    format: 'ESCAPE.EXE/CLOSING-FILE',
    version: 1,
    case: 'house-no-17',
    outcome: outcome.id,
    verdict: outcome.family.id,
    orion: outcome.family.orion,
    custodian: outcome.custodian,
    testimony: outcome.witness === 'named' ? 'Bindu Varghese' : 'W-03',
    firstLead: outcome.nextLead,
  } as const
}
