import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  Check,
  ChevronRight,
  FolderClosed,
  Moon,
  Settings2,
  ShieldCheck,
  Trophy,
  VolumeX,
} from 'lucide-react'
import type { Save } from '@/engine/types'
import { CATALOG, COUNTS } from '@/content/catalog'
import { NexusMark, pad, Wordmark } from './identity'

export type PanelName =
  'new' | 'chapters' | 'collection' | 'timeline' | 'settings' | 'about' | 'privacy' | 'shortcuts'

interface Props {
  save: Save
  ready: boolean
  storageIssue: string
  open: (panel: PanelName) => void
  onPlay: () => void
  onDaily: () => void
  onSound: () => void
}

export function TitleScreen({ save, ready, storageIssue, open, onPlay, onDaily, onSound }: Props) {
  const chapter = CATALOG[save.chapter - 1] || CATALOG[0]
  const findings = save.started ? save.completed.filter((id) => id.startsWith(`c${pad(chapter.n)}p`)).length : 0
  return (
    <main className="nx-title">
      <header className="nx-lobby-bar">
        <div className="nx-brand">
          <NexusMark />
          <span>
            NEXUS<span className="nx-brand-os">OS</span>
          </span>
        </div>
        <nav aria-label="Game menu" className="nx-lobby-nav">
          <button aria-label="Case files" title="Case files" onClick={() => open('chapters')}>
            <FolderClosed size={15} /> <span>Case files</span>
          </button>
          <button aria-label="Collection" title="Collection" onClick={() => open('collection')}>
            <Trophy size={15} /> <span>Collection</span>
          </button>
          <button aria-label="Settings" title="Settings" onClick={() => open('settings')}>
            <Settings2 size={15} /> <span>Settings</span>
          </button>
        </nav>
        <button
          className="nx-sound"
          aria-label={save.settings.master ? 'Mute sound' : 'Enable sound'}
          title={save.settings.master ? 'Mute sound' : 'Enable sound'}
          onClick={onSound}
        >
          {save.settings.master ? <AudioLines size={18} /> : <VolumeX size={18} />}
          <span>Sound {save.settings.master ? 'on' : 'off'}</span>
        </button>
      </header>

      <section className="nx-hero" aria-labelledby="game-title">
        <div
          className="nx-hero-plate"
          role="img"
          aria-label="A rain-dark lane in the Idukki hills. One upstairs window glows in a tiled house during the blackout."
        />
        <div className="nx-hero-shade" aria-hidden="true" />
        <div className="nx-hero-registration" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="nx-hero-inner">
          <div className="nx-eyebrow nx-genre">
            <span className="nx-dashes" aria-hidden="true" /> Mazhakkunnu, Idukki
          </div>
          <h1 id="game-title">
            <span className="nx-sr">ESCAPE.EXE</span>
            <Wordmark />
            <span className="nx-edition">House No. 17</span>
          </h1>
          <p className="nx-tagline">
            Your brother’s phone sends a message after he goes missing.
            <br />
            <strong>“Don’t come home. I’m there.”</strong>
          </p>
          <div className="nx-title-actions">
            <button
              className="nx-btn nx-btn-primary"
              data-testid={save.started ? 'continue-investigation' : 'begin-investigation'}
              disabled={!ready}
              onClick={onPlay}
            >
              <span>{save.started ? 'Continue investigation' : 'Begin investigation'}</span>
              <ArrowRight size={18} />
            </button>
            <button className="nx-btn nx-btn-secondary" onClick={onDaily}>
              <Moon size={15} />
              <span>Daily case</span>
            </button>
          </div>
          {save.started && (
            <button className="nx-new-link" onClick={() => open('new')}>
              Start a new investigation <ChevronRight size={12} />
            </button>
          )}
        </div>
        <div className="nx-plate-caption">
          <span className="nx-finder-dot" /> <span lang="ml">വീട്ടുനമ്പർ 17</span>
          <small>WARD 05 &nbsp;/&nbsp; 22:13 IST</small>
        </div>
      </section>

      <section className="nx-case-strip" aria-label="Campaign overview">
        <button className="nx-current-case" onClick={() => open('chapters')}>
          <span className="nx-folder-plate" aria-hidden="true">
            <FolderClosed size={25} strokeWidth={1.35} />
          </span>
          <span className="nx-case-blurb">
            <small>
              {save.started ? 'Current case' : 'Opening case'} <span>/</span> {pad(chapter.n)}
              {save.started && (
                <>
                  {' '}
                  <span>·</span> {findings}/{COUNTS[chapter.n - 1]} leads
                </>
              )}
            </small>
            <strong>{chapter.title}</strong>
          </span>
          <ArrowUpRight size={19} className="nx-case-arrow" />
        </button>
        <div className="nx-numbers">
          <div>
            <b>12</b>
            <span>Chapters</span>
          </div>
          <div>
            <b>121</b>
            <span>Puzzles</span>
          </div>
          <div>
            <b>100</b>
            <span>Endings</span>
          </div>
        </div>
      </section>

      <footer className="nx-lobby-footer">
        <span className={storageIssue ? 'nx-local-status nx-warning' : 'nx-local-status'}>
          {storageIssue ? <ShieldCheck size={12} /> : <i />}
          {storageIssue ? 'Temporary session' : 'Local save system'}
        </span>
        <div>
          <button onClick={() => open('about')}>
            Credits <ArrowDownRight size={11} />
          </button>
          <button onClick={() => open('privacy')}>
            Privacy <Check size={11} />
          </button>
        </div>
      </footer>
    </main>
  )
}
