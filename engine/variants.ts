import type { Chapter, Puzzle } from './types'

/** Optional high-difficulty attribution, derived exclusively from readable source metadata. */
export function nightmareCheck(puzzle: Puzzle, chapter: Chapter) {
  if (!puzzle.optional) return null
  const a = chapter.artifacts.find((artifact) => puzzle.sources.includes(artifact.id))
  if (!a) return null
  const decoys = chapter.artifacts.map((artifact) => artifact.by).filter((by) => by !== a.by)
  const options = [...new Set([a.by, ...decoys])].slice(0, 4).sort((a, b) => a.localeCompare(b, 'en'))
  return {
    prompt: 'Which creator is credited on the source record “' + a.title + '”? Check its metadata before filing.',
    options,
    answer: a.by,
  }
}
