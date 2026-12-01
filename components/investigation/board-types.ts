import type { Artifact } from '@/engine/types'

export type Collected = Artifact & { caseNumber: number }
export interface EvidenceGraphProps {
  items: Collected[]
  links: [string, string][]
  active: string
  onSelect: (id: string) => void
}
