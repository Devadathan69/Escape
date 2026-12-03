import type { Chapter } from '../engine/types'

const titles = [
  'House No. 17',
  'What Sasi Heard',
  'The Last Bus',
  'A Man Made of Three',
  'Project ORION',
  'You Said This',
  'Someone in the Reader',
  'Who Moved the Stop?',
  'When the Lights Go',
  'Anu’s Copy',
  'Before the Machine',
  'House No. 17 · The Disclosure',
]
const devices = [
  'Nikhil’s laptop',
  'Cached phone messages',
  'Lower Junction depot',
  'Varsha Records personnel copy',
  'Relief survey pilot',
  'Relief Camp Hall',
  'Paper diagnostic model',
  'Contractor dispatch box',
  'Janatha Reading Room',
  'Family kitchen archive',
  'Meera’s accession cupboard',
  'Ward Five disclosure desk',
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
