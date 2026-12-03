import {
  Archive,
  AudioLines,
  CalendarDays,
  Cctv,
  FolderOpen,
  Globe,
  Images,
  Mail,
  MessagesSquare,
  Network,
  NotebookTabs,
  Orbit,
  Terminal,
  Trash2,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { AppId, Chapter } from '@/engine/types'

export const programs: Record<AppId, { name: string; icon: LucideIcon; tone: string; purpose: string }> = {
  casebook: { name: 'Casebook', icon: NotebookTabs, tone: 'amber', purpose: 'Objectives and deductions' },
  files: { name: 'File Explorer', icon: FolderOpen, tone: 'sand', purpose: 'Documents and folders' },
  mail: { name: 'Mail', icon: Mail, tone: 'mint', purpose: 'Letters and attachments' },
  chat: { name: 'Messenger', icon: MessagesSquare, tone: 'violet', purpose: 'Conversations and replies' },
  gallery: { name: 'Gallery', icon: Images, tone: 'rose', purpose: 'Photographs and metadata' },
  browser: { name: 'Browser', icon: Globe, tone: 'mint', purpose: 'Mazhakkunnu intranet' },
  calendar: { name: 'Calendar', icon: CalendarDays, tone: 'rose', purpose: 'Schedules and revisions' },
  cctv: { name: 'CCTV Viewer', icon: Cctv, tone: 'mint', purpose: 'Camera recordings' },
  audio: { name: 'Audio Player', icon: AudioLines, tone: 'violet', purpose: 'Recordings and transcripts' },
  terminal: { name: 'Terminal', icon: Terminal, tone: 'mint', purpose: 'Virtual research commands' },
  bin: { name: 'Recycle Bin', icon: Trash2, tone: 'sand', purpose: 'Deleted records' },
  board: { name: 'Evidence Board', icon: Network, tone: 'amber', purpose: 'Pins, links and annotations' },
  archive: { name: 'Archive Viewer', icon: Archive, tone: 'sand', purpose: 'Versions and provenance' },
  orion: { name: 'ORION Console', icon: Orbit, tone: 'violet', purpose: 'Memory reconstruction' },
}

export function availableApps(chapter: Chapter | null, maxChapter: number): AppId[] {
  const common: AppId[] = [
    'casebook',
    'files',
    'mail',
    'chat',
    'gallery',
    'browser',
    'calendar',
    'audio',
    'bin',
    'board',
    'archive',
    'terminal',
  ]
  if (maxChapter >= 3 || chapter?.artifacts.some((item) => item.app === 'cctv')) common.push('cctv')
  if (maxChapter >= 6 || chapter?.artifacts.some((item) => item.app === 'orion')) common.push('orion')
  return common
}

export function NexusMark({ size = 32 }: { size?: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 36 36" width={size} height={size} fill="none" className="nx-mark">
      <g fill="currentColor">
        <path d="M3 27 14.8 6h4.9L7.9 27zM11 30l9.7-17.2 2.4 4.2-7.2 13zM21 29.5l4.2-7.5 4.3 7.5z" />
        <path d="m20.8 5.5 11.9 21h-5.1L18.2 10z" />
      </g>
    </svg>
  )
}

const letterPaths: Record<string, string> = {
  E: 'M0 0H48V14H15V38H42V52H15V76H48V90H0Z',
  S: 'M10 0H48V14H16L14 16V36L17 39H38L48 49V80L38 90H0V76H32L34 74V56L31 53H10L0 43V10Z',
  C: 'M11 0H48V14H19L15 18V72L19 76H48V90H11L0 79V11Z',
  A: 'M14 0H34L49 90H34L31.5 71H16.5L14 90H0ZM18.5 58H29.5L24 16Z',
  P: 'M0 0H38L48 10V45L38 55H15V90H0ZM15 14V41H30L34 37V18L30 14Z',
  X: 'M0 0H16L25 29 34 0H50L33 44 50 90H34L25 59 16 90H0L17 44Z',
  '.': 'M0 75H14V90H0Z',
}

export function Wordmark() {
  const letters = 'ESCAPE.EXE'.split('')
  return (
    <svg className="nx-wordmark" aria-hidden="true" viewBox="0 0 516 90" preserveAspectRatio="xMinYMid meet">
      {letters.map((letter, i) => (
        <path
          key={`${letter}${i}`}
          d={letterPaths[letter]}
          transform={`translate(${55 * i - (i > 6 ? 32 : 0)} 0)`}
          fill={i > 5 ? 'var(--nx-accent)' : 'currentColor'}
          fillRule="evenodd"
        />
      ))}
    </svg>
  )
}

export function appIcon(app: AppId, size = 17) {
  const Icon = programs[app].icon
  return <Icon size={size} strokeWidth={1.65} aria-hidden="true" />
}

export const pad = (n: number) => String(n).padStart(2, '0')
export const elapsed = (seconds: number) =>
  seconds < 3600
    ? `${Math.floor(seconds / 60)}m`
    : `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`
