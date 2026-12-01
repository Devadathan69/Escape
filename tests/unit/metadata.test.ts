import { describe, expect, it } from 'vitest'
import chapter5 from '../../content/campaign/ch05'
import chapter6 from '../../content/campaign/ch06'
import chapter7 from '../../content/campaign/ch07'
import chapter12 from '../../content/campaign/ch12'
import { findingMetadata } from '../../engine/metadata'
import { ACHIEVEMENTS } from '../../engine/rewards'

describe('derived finding metadata', () => {
  it('reports the authored prerequisites and the exact exhibits opened by a finding', () => {
    const finding = chapter5.puzzles.find((p) => p.id === 'c05p01')!
    const data = findingMetadata(chapter5, finding)
    expect(data.prerequisites).toEqual(finding.needs)
    expect(data.unlockableArtifacts.sort()).toEqual(['c05a02', 'c05a03'])
    expect(data.difficulty).toBe('Intermediate–hard')
    expect(data.estimatedMinutes.min).toBeGreaterThan(0)
    expect(data.estimatedMinutes.max).toBeGreaterThan(data.estimatedMinutes.min)
  })

  it('provides reading alternatives and preserves unassessed reliability for contradictory sources', () => {
    const finding = chapter6.puzzles.find((p) => p.id === 'c06p02')!
    const data = findingMetadata(chapter6, finding)
    expect(data.sources.map((source) => source.id)).toEqual(finding.sources)
    expect(data.accessibilityAlternatives).toContain('Read the written image description.')
    expect(data.accessibilityAlternatives).toContain('Read the recording transcript.')
    expect(data.sources.every((s) => s.evidence?.reliability === 'unassessed')).toBe(true)
    expect(data.sources[0].evidence?.relatedEvidence).toContain('c06a04')
    expect(data.sources[0].evidence?.relatedEvidence).not.toContain(data.sources[0].id)
    const replay = findingMetadata(chapter6, chapter6.puzzles[0]).sources[0].evidence
    expect(replay?.reliability).toBe('unassessed')
  })

  it('does not attribute a custody chart to Hart through a substring match', () => {
    const chapter = {
      ...chapter5,
      artifacts: [
        {
          id: 'c05a90',
          app: 'files' as const,
          title: 'Custody chart',
          by: 'Civic office',
          stamp: 'Evening shift',
          body: 'The chart shows when the bell rang.',
        },
      ],
    }
    const finding = { ...chapter5.puzzles[0], sources: ['c05a90'] }
    expect(findingMetadata(chapter, finding).sources[0].evidence?.characters).toEqual([])
  })

  it('resolves original provenance across mounted cases and keeps references to unmounted sources', () => {
    const finding = chapter12.puzzles.find((p) => p.id === 'c12p10')!
    const partial = findingMetadata(chapter12, finding)
    expect(partial.sources.find((s) => s.id === 'c05a08')?.evidence).toBeNull()
    const mounted = findingMetadata(chapter12, finding, [chapter5, chapter12])
    const rider = mounted.sources.find((s) => s.id === 'c05a08')?.evidence
    expect(rider?.chapter).toBe(5)
    expect(rider?.provenance).toBe(chapter5.artifacts.find((a) => a.id === 'c05a08')?.provenance)
  })

  it('exposes achieved-condition descriptions from the real awards catalogue', () => {
    const diagnosis = findingMetadata(
      chapter7,
      chapter7.puzzles.find((p) => p.id === 'c07p06')!,
    )
    expect(diagnosis.achievementConditions).toContainEqual({
      id: 'pattern-seeker',
      condition: ACHIEVEMENTS.find((a) => a.id === 'pattern-seeker')!.description,
    })
    const secret = findingMetadata(
      chapter7,
      chapter7.puzzles.find((p) => p.optional)!,
    )
    expect(secret.achievementConditions.map((a) => a.id)).toContain('margin-07')
    expect(secret.availableInteractions).toContain('Locate the hidden exhibit')
  })
})
