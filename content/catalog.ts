import type { Chapter } from '../engine/types'

const titles = [
  'The Vanishing',
  'Dead Signal',
  'The Silent Witness',
  'Identity Zero',
  'Project ORION',
  'The False Memory',
  'Ghost Protocol',
  'The Mole',
  'Blackout',
  'The Other Side',
  'Patient Zero',
  'ESCAPE.EXE',
]
const devices = [
  'Personal workstation',
  'Phone backup',
  'Surveillance workstation',
  'Personnel archive',
  'Research workstation',
  'Reconstruction interface',
  'Diagnostic console',
  'Communications archive',
  'Damaged backup',
  'Trial archive',
  'Development environment',
  'Final reconstruction',
]
const levels = [
  'Beginner',
  'Beginner–intermediate',
  'Intermediate',
  'Intermediate',
  'Intermediate–hard',
  'Hard',
  'Hard',
  'Hard',
  'Expert',
  'Expert',
  'Expert',
  'Nightmare',
]
export const CATALOG = titles.map((title, i) => ({ n: i + 1, title, device: devices[i], difficulty: levels[i] }))
export const COUNTS = [8, 9, 9, 10, 10, 10, 10, 10, 11, 10, 12, 12]
const loaders = [
  () => import('./campaign/ch01'),
  () => import('./campaign/ch02'),
  () => import('./campaign/ch03'),
  () => import('./campaign/ch04'),
  () => import('./campaign/ch05'),
  () => import('./campaign/ch06'),
  () => import('./campaign/ch07'),
  () => import('./campaign/ch08'),
  () => import('./campaign/ch09'),
  () => import('./campaign/ch10'),
  () => import('./campaign/ch11'),
  () => import('./campaign/ch12'),
]
export async function loadChapter(n: number): Promise<Chapter> {
  if (!Number.isInteger(n) || n < 1 || n > loaders.length) throw new Error('Unknown case')
  return (await loaders[n - 1]()).default
}
export const loadThrough = (n: number) =>
  Promise.all(loaders.slice(0, n).map(async (load) => (await load()).default))
