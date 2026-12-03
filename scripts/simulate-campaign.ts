import { loadThrough } from '../content/catalog'
import { ENDINGS } from '../engine/endings'
import { checkReferences } from '../lib/persistence/schema'
import { ROUTES, simulate, storyRoute } from '../tests/fixtures/campaign'
import type { Difficulty } from '../engine/types'
async function main() {
  const chapters = await loadThrough(12)
  if (ENDINGS.length !== 100 || new Set(ENDINGS.map((e) => e.id)).size !== 100)
    throw new Error('The ending catalogue must contain 100 unique outcomes.')
  for (const mode of ['Story', 'Investigator', 'Nightmare'] satisfies Difficulty[]) {
    for (const ending of ENDINGS) {
      const result = simulate(chapters, ROUTES[ending.family.id], mode, storyRoute(ending))
      if (result.ending !== ending.id) throw new Error(mode + ': expected ' + ending.id + ', got ' + result.ending)
      checkReferences(result, chapters)
    }
    console.log(mode + ': all 100 endings reached through full playable routes.')
  }
}
void main()
