'use client'

import { useRef, useState } from 'react'
import {
  ArrowRight,
  AudioLines,
  BookOpen,
  Check,
  Download,
  Eye,
  FolderOpen,
  LockKeyhole,
  Monitor,
  RotateCcw,
  Search,
  ShieldCheck,
  Skull,
  Trophy,
  Upload,
} from 'lucide-react'
import { CATALOG, COUNTS } from '@/content/catalog'
import { ACHIEVEMENTS } from '@/engine/rewards'
import { ENDINGS } from '@/engine/endings'
import type { CheckpointId, Difficulty, Save, Settings } from '@/engine/types'
import { MAX_SAVE_SIZE } from '@/lib/persistence/schema'
import { actions, useGame } from '@/stores/game'
import { elapsed, pad } from './identity'
import { Dialog } from './Dialog'
import type { PanelName } from './TitleScreen'
import { OutcomeArchive, Timeline } from './OutcomeArchive'

interface Props {
  panel: PanelName
  close: () => void
  start: (difficulty: Difficulty) => void
  enter: (n: number, replay: boolean) => void
  home: () => void
  share: () => void
  timeline: () => void
  fork: (id: CheckpointId) => void
}

const modes = [
  {
    name: 'Story' as const,
    detail: 'Follow a guided trail with prominent objectives and unrestricted hints.',
    icon: BookOpen,
  },
  {
    name: 'Investigator' as const,
    detail: 'Work the full case. Follow independent leads and ask for hints as needed.',
    icon: Search,
  },
  {
    name: 'Nightmare' as const,
    detail: 'Examine extra records and resolve tougher optional leads with less guidance.',
    icon: Skull,
  },
]

function NewCase({ save, start }: { save: Save; start: Props['start'] }) {
  const [mode, setMode] = useState<Difficulty>('Investigator')
  const [confirm, setConfirm] = useState(false)
  return (
    <>
      <div className="nx-case-intro">
        <span className="nx-brief-index">
          01<span>/12</span>
        </span>
        <div>
          <strong>The Vanishing</strong>
          <p>Nikhil Soman has disappeared. His final message is still on his workstation.</p>
        </div>
      </div>
      <fieldset className="nx-mode-list">
        <legend>Choose your difficulty</legend>
        {modes.map(({ name, detail, icon: Icon }) => (
          <label key={name} className={mode === name ? 'nx-mode nx-selected' : 'nx-mode'}>
            <input
              type="radio"
              name="nx-mode"
              value={name}
              checked={mode === name}
              onChange={() => setMode(name)}
            />
            <Icon size={19} />
            <span>
              <strong>{name}</strong>
              <small>{detail}</small>
            </span>
            <i>{mode === name && <Check size={12} />}</i>
          </label>
        ))}
      </fieldset>
      {confirm && (
        <p role="alert" className="nx-alert">
          Connecting to a new investigation replaces your current campaign progress. Export your save in Settings
          to keep a copy.
        </p>
      )}
      <div className="nx-dialog-actions">
        {confirm && (
          <button className="nx-btn nx-btn-secondary" onClick={() => setConfirm(false)}>
            Keep my save
          </button>
        )}
        <button
          className="nx-btn nx-btn-primary"
          data-testid="connect-workstation"
          onClick={() => {
            if (save.started && !confirm) setConfirm(true)
            else start(mode)
          }}
        >
          {confirm ? 'Replace and connect' : 'Connect to workstation'} <ArrowRight size={16} />
        </button>
      </div>
    </>
  )
}

function Chapters({ save, enter }: { save: Save; enter: Props['enter'] }) {
  const [rewind, setRewind] = useState<number | null>(null)
  const completedIn = (n: number) => save.completed.filter((id) => id.startsWith(`c${pad(n)}p`)).length
  if (rewind !== null)
    return (
      <div className="nx-prose">
        <h3>Replay “{CATALOG[rewind - 1].title}”?</h3>
        <p>
          This rewinds progress to the start of Chapter {pad(rewind)} and clears findings from every later chapter.
          Earlier findings, collected achievements, endings and settings are kept.
        </p>
        <p>You can export a copy of the current investigation in Settings first.</p>
        <div className="nx-dialog-actions">
          <button className="nx-btn nx-btn-secondary" onClick={() => setRewind(null)}>
            Go back
          </button>
          <button className="nx-btn nx-btn-primary" onClick={() => enter(rewind, true)}>
            Rewind and replay
          </button>
        </div>
      </div>
    )
  return (
    <div className="nx-chapters-list">
      {CATALOG.map((c) => {
        const count = completedIn(c.n),
          max = COUNTS[c.n - 1],
          available = c.n <= save.maxChapter
        return (
          <div className={`nx-chapter-row${available ? '' : ' nx-locked'}`} key={c.n}>
            <span className="nx-chapter-index">{pad(c.n)}</span>
            <span className="nx-chapter-title">
              <strong>{c.title}</strong>
              <small>
                {c.device} <b>·</b> {c.difficulty}
              </small>
            </span>
            <span className="nx-row-progress">
              {count}/{max}
            </span>
            {available ? (
              <div className="nx-chapter-buttons">
                {count >= max && (
                  <button className="nx-iconbtn" aria-label={`Replay ${c.title}`} onClick={() => setRewind(c.n)}>
                    <RotateCcw size={16} />
                  </button>
                )}
                <button className="nx-iconbtn" aria-label={`Open ${c.title}`} onClick={() => enter(c.n, false)}>
                  <ArrowRight size={17} />
                </button>
              </div>
            ) : (
              <span className="nx-locked-icon" aria-label="Locked">
                <LockKeyhole size={15} />
              </span>
            )}
          </div>
        )
      })}
    </div>
  )
}

function Collection({ save, share, timeline }: { save: Save; share: () => void; timeline: () => void }) {
  const [tab, setTab] = useState<'achievements' | 'endings'>(save.ending ? 'endings' : 'achievements')
  return (
    <>
      <div className="nx-player-stats">
        <div>
          <b>{save.evidence.length}</b>
          <span>Evidence pinned</span>
        </div>
        <div>
          <b>{save.completed.length}</b>
          <span>Findings filed</span>
        </div>
        <div>
          <b>{elapsed(save.playtime)}</b>
          <span>Playtime</span>
        </div>
      </div>
      <div className="nx-tabs" aria-label="Collection sections">
        <button aria-pressed={tab === 'achievements'} onClick={() => setTab('achievements')}>
          Achievements{' '}
          <small>
            {save.achievements.length}/{ACHIEVEMENTS.length}
          </small>
        </button>
        <button aria-pressed={tab === 'endings'} onClick={() => setTab('endings')}>
          Endings{' '}
          <small>
            {save.endings.length}/{ENDINGS.length}
          </small>
        </button>
      </div>
      {tab === 'endings' ? (
        <OutcomeArchive save={save} />
      ) : (
        <div className="nx-rewards">
          {ACHIEVEMENTS.map((r) => {
            const done = save.achievements.includes(r.id)
            return (
              <article className={done ? 'nx-reward nx-earned' : 'nx-reward'} key={r.id}>
                {done ? <Trophy size={18} /> : <LockKeyhole size={16} />}
                <div>
                  <h3>{r.title}</h3>
                  <p>{r.description}</p>
                </div>
              </article>
            )
          })}
        </div>
      )}
      {save.started && (
        <div className="nx-dialog-actions">
          <button className="nx-btn nx-btn-secondary" onClick={share}>
            <Download size={16} /> Investigation card
          </button>
          <button className="nx-btn nx-btn-secondary" onClick={timeline}>
            Timeline checkpoints
          </button>
        </div>
      )}
    </>
  )
}

const accessSettings = [
  ['reducedMotion', 'Reduce motion', 'Keep transitions still and suppress visual interference.'],
  ['highContrast', 'High contrast', 'Increase separation between text, surfaces and controls.'],
  ['largeText', 'Larger text', 'Increase the size of documents and interface text.'],
] as const

function SettingsPanel({ save, home }: { save: Save; home: () => void }) {
  const fileInput = useRef<HTMLInputElement>(null)
  const [confirm, setConfirm] = useState<'reset' | 'import' | null>(null)
  const [candidate, setCandidate] = useState<File | null>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [tab, setTab] = useState<'access' | 'audio' | 'save'>('access')
  const exportFile = () => {
    const url = URL.createObjectURL(new Blob([actions.exportSave()], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'escape-exe-save.json'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1200)
    setMessage('Save exported.')
  }
  const perform = async () => {
    if (busy) return
    setBusy(true)
    try {
      if (confirm === 'reset') {
        await actions.reset()
        home()
      } else if (candidate) {
        if (candidate.size > MAX_SAVE_SIZE) throw new Error('Choose a save file smaller than 10 MB.')
        await actions.importSave(JSON.parse(await candidate.text()))
        setMessage('Investigation imported. Continue from the title screen.')
        home()
      }
      setConfirm(null)
      setCandidate(null)
    } catch (error) {
      setConfirm(null)
      setCandidate(null)
      setMessage(
        error instanceof SyntaxError
          ? 'This file does not contain valid JSON.'
          : error instanceof Error && error.name === 'ZodError'
            ? 'This file is missing required ESCAPE.EXE save data.'
            : error instanceof Error
              ? error.message
              : 'Unable to read this save file.',
      )
    } finally {
      setBusy(false)
    }
  }
  const set = <K extends keyof Settings>(key: K, value: Settings[K]) => actions.setSetting(key, value)
  return (
    <>
      <div className="nx-tabs" aria-label="Settings sections">
        <button aria-pressed={tab === 'access'} onClick={() => setTab('access')}>
          <Eye size={15} /> Accessibility
        </button>
        <button aria-pressed={tab === 'audio'} onClick={() => setTab('audio')}>
          <AudioLines size={15} /> Sound
        </button>
        <button aria-pressed={tab === 'save'} onClick={() => setTab('save')}>
          <FolderOpen size={15} /> Saves
        </button>
      </div>
      {tab === 'access' && (
        <div className="nx-preferences">
          {accessSettings.map(([key, name, detail]) => (
            <label className="nx-pref" key={key}>
              <span>
                <strong>{name}</strong>
                <small>{detail}</small>
              </span>
              <input
                type="checkbox"
                role="switch"
                aria-label={name}
                checked={save.settings[key]}
                onChange={(e) => set(key, e.currentTarget.checked)}
              />
            </label>
          ))}
        </div>
      )}
      {tab === 'audio' && (
        <div className="nx-preferences">
          {(['master', 'music', 'effects'] as const).map((key) => (
            <label className="nx-pref" key={key}>
              <span>
                <strong>
                  {key === 'master'
                    ? 'Master volume'
                    : key === 'music'
                      ? 'Music and ambience'
                      : 'Interface effects'}
                </strong>
                <small>{save.settings[key]}%</small>
              </span>
              <input
                type="range"
                min="0"
                max="100"
                step="1"
                aria-label={`${key} volume`}
                value={save.settings[key]}
                onChange={(e) => set(key, e.currentTarget.valueAsNumber)}
              />
            </label>
          ))}
        </div>
      )}
      {tab === 'save' && (
        <div className="nx-save-prefs">
          <p>Progress saves after each finding. Export a copy to move your investigation between browsers.</p>
          <div className="nx-save-buttons">
            <button className="nx-btn nx-btn-secondary" onClick={exportFile}>
              <Download size={16} />
              Export JSON
            </button>
            <button className="nx-btn nx-btn-secondary" onClick={() => fileInput.current?.click()}>
              <Upload size={16} />
              Import JSON
            </button>
          </div>
          <input
            type="file"
            ref={fileInput}
            className="nx-sr"
            aria-label="Import save file"
            accept=".json,application/json"
            onChange={(e) => {
              const file = e.currentTarget.files?.[0]
              if (file) {
                setCandidate(file)
                setConfirm('import')
                setMessage('')
              }
              e.currentTarget.value = ''
            }}
          />
          <div className="nx-reset-row">
            <span>
              <strong>Reset all progress</strong>
              <small>Erase this browser’s campaign and collection.</small>
            </span>
            <button
              className="nx-dangerlink"
              onClick={() => {
                setConfirm('reset')
                setMessage('')
              }}
            >
              Reset
            </button>
          </div>
          {confirm && (
            <div className="nx-confirm" role="alert">
              <p>
                {confirm === 'reset'
                  ? 'Erase your entire local investigation, including achievements and endings? This action is permanent.'
                  : `Replace the current investigation with “${candidate?.name}”? Export a copy first to keep the current save.`}
              </p>
              <div className="nx-save-buttons">
                <button
                  className="nx-btn nx-btn-secondary"
                  onClick={() => {
                    setConfirm(null)
                    setCandidate(null)
                  }}
                >
                  Cancel
                </button>
                <button className="nx-btn nx-btn-primary" disabled={busy} onClick={perform}>
                  {confirm === 'reset' ? 'Erase all progress' : 'Import this save'}
                </button>
              </div>
            </div>
          )}
          {message && (
            <p className="nx-inline-feedback" role="status">
              {message}
            </p>
          )}
        </div>
      )}
    </>
  )
}

const shortcuts = [
  ['Alt + 1', 'Open Casebook'],
  ['Alt + 2', 'Open Mail'],
  ['Alt + 3', 'Open File Explorer'],
  ['Alt + B', 'Open Evidence Board'],
  ['Alt + L', 'Open the application launcher'],
  ['Alt + ]', 'Switch to the next open application'],
  ['Escape', 'Dismiss the active menu or dialog'],
]

export function Panels({ panel, close, start, enter, home, share, timeline, fork }: Props) {
  const save = useGame((s) => s.save)
  const titles: Record<PanelName, [string, string]> = {
    new: ['New investigation', 'Campaign setup'],
    chapters: ['Case files', 'Campaign archive'],
    collection: ['Your collection', 'Investigator record'],
    timeline: ['Timeline checkpoints', 'Investigator record'],
    settings: ['Settings', 'NEXUS OS'],
    about: ['Credits', 'ESCAPE.EXE'],
    privacy: ['Privacy', 'Local investigation'],
    shortcuts: ['Keyboard shortcuts', 'NEXUS OS'],
  }
  const [title, label] = titles[panel]
  return (
    <Dialog
      title={title}
      label={label}
      close={close}
      wide={['chapters', 'collection', 'timeline'].includes(panel)}
    >
      {panel === 'new' && <NewCase save={save} start={start} />}
      {panel === 'chapters' && <Chapters save={save} enter={enter} />}
      {panel === 'collection' && <Collection save={save} share={share} timeline={timeline} />}
      {panel === 'timeline' && <Timeline save={save} fork={fork} />}
      {panel === 'settings' && <SettingsPanel save={save} home={home} />}
      {panel === 'shortcuts' && (
        <div className="nx-shortcuts">
          {shortcuts.map(([key, label]) => (
            <div key={key}>
              <span>{label}</span>
              <kbd>{key}</kbd>
            </div>
          ))}
        </div>
      )}
      {panel === 'about' && (
        <div className="nx-prose">
          <Monitor size={27} className="nx-accent" />
          <h3>ESCAPE.EXE</h3>
          <p>
            A psychological mystery set in Mazhakkunnu. Every case file, character, surveillance frame and sound
            belongs to the fictional NEXUS OS investigation.
          </p>
          <h3>Design and production</h3>
          <p>
            The ESCAPE project. Original case writing, procedural Mazhakkunnu artwork and synthesized audio were
            created for the game. Interface icons are from Lucide.
          </p>
          <p>Built with React, Next.js and TypeScript.</p>
        </div>
      )}
      {panel === 'privacy' && (
        <div className="nx-prose">
          <ShieldCheck size={27} className="nx-accent" />
          <h3>Your case stays in this browser.</h3>
          <p>
            Progress, board notes, settings and endings are stored locally on this device. Clearing this site’s
            browser data also removes its saved investigation.
          </p>
          <p>
            Mail, cameras, messages, websites and terminal commands operate on fictional case records. The game
            uses no account, tracking, real camera or microphone.
          </p>
          <p>
            You control explicit JSON save imports, exports and downloaded result cards through their labeled
            buttons.
          </p>
        </div>
      )}
    </Dialog>
  )
}
