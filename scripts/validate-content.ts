import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { loadThrough } from '../content/catalog'
import { validateContent } from '../engine/validate'

async function main() {
  const chapters = await loadThrough(12)
  const issues = validateContent(chapters)
  for (const a of chapters.flatMap((c) => c.artifacts))
    if (a.media && (!a.media.startsWith('/assets/') || !existsSync(join('public', a.media))))
      issues.push(a.id + ': missing local media ' + a.media)
  for (const c of chapters)
    console.log(
      'Case',
      String(c.n).padStart(2, '0'),
      c.title,
      '—',
      c.puzzles.filter((p) => !p.optional).length,
      'required /',
      c.puzzles.filter((p) => p.optional).length,
      'optional /',
      c.artifacts.length,
      'exhibits',
    )
  if (issues.length) {
    console.error(issues.join('\n'))
    process.exitCode = 1
  } else console.log('All exhibit references, hints, solutions, dependencies and mandatory branches validated.')
}
void main()
