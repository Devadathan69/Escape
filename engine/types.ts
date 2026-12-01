export const APP_IDS = [
  'files',
  'mail',
  'chat',
  'gallery',
  'browser',
  'calendar',
  'cctv',
  'audio',
  'terminal',
  'bin',
  'board',
  'archive',
  'orion',
  'casebook',
] as const
export type AppId = (typeof APP_IDS)[number]
export type Difficulty = 'Story' | 'Investigator' | 'Nightmare'
export type Mode = 'text' | 'select' | 'order' | 'multi' | 'link' | 'decision' | 'classify'

export interface Artifact {
  id: string
  app: AppId
  title: string
  by: string
  stamp: string
  body: string
  kind?: 'text' | 'image' | 'audio' | 'video' | 'web' | 'mail' | 'chat' | 'calendar' | 'archive'
  detail?: string
  folder?: string
  hidden?: boolean
  deleted?: boolean
  versions?: string[]
  media?: string
  gate?: string
  provenance?: string
  tags?: string[]
  frames?: string[]
}

export interface Puzzle {
  id: string
  title: string
  prompt: string
  mode: Mode
  app: AppId
  needs: string[]
  sources: string[]
  options?: string[]
  groups?: string[]
  answer: string[]
  hints: [string, string, string]
  feedback: string
  solved: string
  optional?: boolean
  consequences?: string[]
}

export interface Chapter {
  n: number
  title: string
  device: string
  objective: string
  intro: string
  escalation: string
  outro: string
  characters: string[]
  theme: string
  artifacts: Artifact[]
  puzzles: Puzzle[]
}

export interface WindowState {
  app: AppId
  x: number
  y: number
  w: number
  h: number
  z: number
  min: boolean
  max: boolean
}

export interface Settings {
  reducedMotion: boolean
  highContrast: boolean
  largeText: boolean
  music: number
  effects: number
  master: number
}

export interface Save {
  version: 2
  started: boolean
  difficulty: Difficulty
  chapter: number
  maxChapter: number
  completed: string[]
  seen: string[]
  evidence: string[]
  restored: string[]
  decisions: Record<string, string>
  trust: { emma: number; mara: number; orion: number }
  hints: Record<string, number>
  attempts: Record<string, number>
  notes: Record<string, string>
  replies: Record<string, string>
  links: [string, string][]
  placements: Record<string, string>
  achievements: string[]
  endings: string[]
  playtime: number
  settings: Settings
  windows: WindowState[]
  ending: string | null
  pendingSummary: number | null
}
