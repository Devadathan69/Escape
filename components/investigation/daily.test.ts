import { describe, expect, it } from 'vitest'
import { cleanSeed, dailyCase, todaySeed } from './daily'

describe('daily transmissions', () => {
  it('reconstructs a shared challenge exactly, including shuffled choices and records', () => {
    expect(dailyCase('case-09-31')).toEqual(dailyCase('case-09-31'))
    expect(dailyCase('case-09-31')).not.toEqual(dailyCase('case-09-32'))
  })

  it('produces three solvable, source-backed findings from every template', () => {
    const templates = new Set<string>()
    for (let i = 0; i < 640; i++) {
      const file = dailyCase(`verification-${i}`)
      templates.add(file.slug)
      const records = new Set(file.records.map((record) => record.id))
      expect(records.size).toBe(5)
      expect(file.stages).toHaveLength(3)
      for (const stage of file.stages) {
        expect(stage.choices.filter((choice) => choice === stage.answer)).toHaveLength(1)
        expect(new Set(stage.proof).size).toBe(2)
        expect(stage.proof.every((id) => records.has(id))).toBe(true)
        expect(stage.hint.length).toBeGreaterThan(15)
      }
    }
    expect(templates).toEqual(new Set(['lantern', 'negative', 'courier', 'signal']))
  })

  it('restricts shared seeds to a bounded portable identifier and uses the UTC daily seed as a fallback', () => {
    expect(cleanSeed(' Greyhaven/2026? ')).toBe('Greyhaven2026')
    expect(cleanSeed('a'.repeat(200))).toHaveLength(48)
    expect(cleanSeed('!?')).toBe(todaySeed())
    expect(todaySeed()).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})
