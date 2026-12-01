import { loadThrough } from '../content/catalog'
import { ENDINGS } from '../engine/rewards'
import { ROUTES, simulate } from '../tests/fixtures/campaign'
import type { Difficulty } from '../engine/types'
async function main() {
  const chapters = await loadThrough(12)
  for (const mode of ['Story', 'Investigator', 'Nightmare'] satisfies Difficulty[]) {
    for (const ending of ENDINGS) {
      const result = simulate(chapters, ROUTES[ending.id], mode)
      if (result.ending !== ending.id) throw new Error(mode + ': expected ' + ending.id + ', got ' + result.ending)
    }
    console.log(mode + ': all seven endings reached through the full dependency graph.')
  }
}
void main()
