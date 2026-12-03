'use client'

import dynamic from 'next/dynamic'
import { useMemo, useState, type FormEvent } from 'react'
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  FileText,
  Fingerprint,
  Flag,
  FolderSearch,
  GitBranch,
  Lightbulb,
  ListChecks,
  LockKeyhole,
  MapPin,
  NotebookPen,
  Plus,
  X,
} from 'lucide-react'
import type { AppId, Artifact, Chapter, Puzzle } from '@/engine/types'
import { findingMetadata } from '@/engine/metadata'
import { nightmareCheck } from '@/engine/variants'
import { actions, useGame } from '@/stores/game'
import './investigation.css'
import { BranchMessages, CrossingCard } from './Narrative'

const EvidenceBoard = dynamic(() => import('./EvidenceBoard'), {
  loading: () => (
    <p className="inv-loading" role="status">
      Opening the evidence board…
    </p>
  ),
})

export interface InvestigationProps {
  app: AppId
  openApp: (app: AppId, id?: string) => void
  focusId?: string
}

const modeNames: Record<Puzzle['mode'], string> = {
  text: 'Field entry',
  select: 'Finding',
  multi: 'Evidence set',
  order: 'Reconstruction',
  link: 'Corroboration',
  decision: 'Decision',
  classify: 'Classification',
}

export const appNames: Record<AppId, string> = {
  files: 'Files',
  mail: 'Mail',
  chat: 'Messenger',
  gallery: 'Gallery',
  browser: 'Local web',
  calendar: 'Calendar',
  cctv: 'Camera archive',
  audio: 'Recordings',
  terminal: 'Terminal',
  bin: 'Recycle bin',
  board: 'Evidence board',
  archive: 'Archive viewer',
  orion: 'ORION console',
  casebook: 'Casebook',
}

export function seededOptions(puzzle: Pick<Puzzle, 'id' | 'options'>): number[] {
  const result = (puzzle.options ?? []).map((_, i) => i)
  let seed = 2166136261
  for (const letter of puzzle.id) seed = Math.imul(seed ^ letter.charCodeAt(0), 16777619) >>> 0
  for (let i = result.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const j = seed % (i + 1)
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

function AnswerControls({
  puzzle,
  artifacts,
  values,
  change,
}: {
  puzzle: Puzzle
  artifacts: Map<string, Artifact>
  values: string[]
  change: (next: string[]) => void
}) {
  const { options = [], groups = [], mode } = puzzle
  const choices = useMemo(() => seededOptions(puzzle), [puzzle])
  const label = (value: string) => (mode === 'link' ? (artifacts.get(value)?.title ?? value) : value)
  if (mode === 'text')
    return (
      <label className="inv-field">
        <span>Enter your finding</span>
        <input
          data-testid="answer-text"
          autoComplete="off"
          maxLength={500}
          value={values[0] ?? ''}
          onChange={(event) => change([event.target.value])}
        />
      </label>
    )
  if (mode === 'classify')
    return (
      <div className="inv-classify">
        {options.map((item, i) => (
          <label className="inv-field" key={item}>
            <span>{item}</span>
            <select
              data-testid={`classify-${i}`}
              value={values[i] ?? ''}
              onChange={(event) => {
                const next = options.map((_, j) => values[j] ?? '')
                next[i] = event.target.value
                change(next)
              }}
            >
              <option value="">Choose a classification</option>
              {groups.map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
    )
  if (mode === 'order') {
    const move = (index: number, direction: number) => {
      const next = [...values]
      const target = index + direction
      if (target < 0 || target >= next.length) return
      ;[next[index], next[target]] = [next[target], next[index]]
      change(next)
    }
    return (
      <div>
        <p className="inv-helper">Select entries in order. Use the arrows to revise the sequence.</p>
        <ol className="inv-order">
          {values.map((value, i) => (
            <li key={value}>
              <b>{String(i + 1).padStart(2, '0')}</b>
              <span>{value}</span>
              <button
                type="button"
                className="inv-icon"
                aria-label={`Move ${value} up`}
                disabled={i === 0}
                onClick={() => move(i, -1)}
              >
                <ArrowUp size={15} />
              </button>
              <button
                type="button"
                className="inv-icon"
                aria-label={`Move ${value} down`}
                disabled={i === values.length - 1}
                onClick={() => move(i, 1)}
              >
                <ArrowDown size={15} />
              </button>
              <button
                type="button"
                className="inv-icon"
                data-testid={`order-remove-${i}`}
                aria-label={`Remove ${value}`}
                onClick={() => change(values.filter((_, j) => j !== i))}
              >
                <X size={15} />
              </button>
            </li>
          ))}
        </ol>
        <div className="inv-options">
          {choices
            .filter((i) => !values.includes(options[i]))
            .map((i) => (
              <button
                type="button"
                className="inv-option"
                data-testid={`order-add-${i}`}
                key={i}
                onClick={() => change([...values, options[i]])}
              >
                <Plus size={15} />
                <span>{options[i]}</span>
              </button>
            ))}
        </div>
      </div>
    )
  }
  const many = mode === 'multi' || mode === 'link'
  return (
    <div>
      <p className="inv-helper">
        {mode === 'decision'
          ? 'Choose the action you want recorded.'
          : mode === 'link'
            ? 'Select the records that support the same deduction.'
            : many
              ? 'Select all entries that support your finding.'
              : 'Choose one finding.'}
      </p>
      <div className="inv-options" role="group" aria-label="Available findings">
        {choices.map((i) => {
          const option = options[i]
          const chosen = values.includes(option)
          return (
            <button
              type="button"
              data-testid={`choice-${i}`}
              aria-pressed={chosen}
              className={`inv-option ${chosen ? 'is-selected' : ''}`}
              key={i}
              onClick={() =>
                change(many ? (chosen ? values.filter((v) => v !== option) : [...values, option]) : [option])
              }
            >
              <span className={`inv-mark ${many ? 'is-square' : ''}`}>{chosen && <Check size={12} />}</span>
              <span>{label(option)}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function PuzzleSheet({
  puzzle,
  chapter,
  artifacts,
  openApp,
  onIndex,
}: {
  puzzle: Puzzle
  chapter: Chapter
  artifacts: Map<string, Artifact>
  openApp: InvestigationProps['openApp']
  onIndex: () => void
}) {
  const save = useGame((s) => s.save)
  const [values, setValues] = useState<string[]>([])
  const [feedback, setFeedback] = useState('')
  const [revealed, setRevealed] = useState(false)
  const [author, setAuthor] = useState('')
  const extra = save.difficulty === 'Nightmare' && puzzle.optional ? nightmareCheck(puzzle, chapter) : null
  const completed = save.completed.includes(puzzle.id)
  const hintCount = save.hints[puzzle.id] ?? 0
  const missing = puzzle.sources.filter((id) => !save.evidence.includes(id))
  function submit(event: FormEvent) {
    event.preventDefault()
    const result = actions.submit(puzzle.id, extra ? [...values, author] : values)
    setFeedback(result.message)
  }
  const labelAnswer = (value: string) => (puzzle.mode === 'link' ? (artifacts.get(value)?.title ?? value) : value)
  const optional = puzzle.optional === true
  const itemIndex = chapter.puzzles.findIndex((p) => p.id === puzzle.id) + 1
  const estimate = findingMetadata(chapter, puzzle).estimatedMinutes.label
  return (
    <article className="inv-sheet" aria-label="Investigation task">
      <button type="button" className="inv-back" onClick={onIndex}>
        <ChevronLeft size={16} /> All leads
      </button>
      <div className="inv-meta">
        <span>{optional ? 'Optional lead' : `Lead ${String(itemIndex).padStart(2, '0')}`}</span>
        <i /> {modeNames[puzzle.mode]} <i />{' '}
        <span aria-label={`Estimated investigation time ${estimate}`}>{estimate}</span>
      </div>
      <h2>{puzzle.title}</h2>
      <p className="inv-prompt">{puzzle.prompt}</p>
      <section className="inv-section">
        <div className="inv-subtitle">
          <FolderSearch size={16} />
          <h3>Source records</h3>
          <span>
            {puzzle.sources.length - missing.length}/{puzzle.sources.length} pinned
          </span>
        </div>
        <div className="inv-sources">
          {puzzle.sources.map((id) => {
            const item = artifacts.get(id)
            if (!item)
              return (
                <div key={id} className="inv-muted">
                  An earlier case contains this record.
                </div>
              )
            const pinned = save.evidence.includes(id)
            return (
              <button
                type="button"
                key={id}
                data-testid={`source-${id}`}
                className={`inv-source ${pinned ? 'is-pinned' : ''}`}
                onClick={() => openApp(item.deleted && !save.restored.includes(id) ? 'bin' : item.app, id)}
              >
                <span className="inv-file-icon">{pinned ? <CheckCheck size={16} /> : <FileText size={16} />}</span>
                <span>
                  <strong>{item.title}</strong>
                  <small>
                    {appNames[item.app]} · {pinned ? 'Pinned to board' : 'Open source'}
                  </small>
                </span>
                <ChevronRight size={15} />
              </button>
            )
          })}
        </div>
        {!completed && missing.length > 0 && (
          <p className="inv-helper">Open each source and pin its evidence to support your answer.</p>
        )}
      </section>
      {completed ? (
        <div className="inv-ruling" data-testid="puzzle-complete">
          <CheckCheck size={21} />
          <div>
            <b>Finding recorded</b>
            <p>{puzzle.solved}</p>
            {save.decisions[puzzle.id] && <p>Your decision · {save.decisions[puzzle.id]}</p>}
            <button type="button" className="inv-quiet" onClick={onIndex}>
              Return to open leads <ArrowRight size={14} />
            </button>
          </div>
        </div>
      ) : (
        <>
          <form onSubmit={submit} className="inv-section">
            <div className="inv-subtitle">
              <Fingerprint size={16} />
              <h3>{puzzle.mode === 'decision' ? 'Record a decision' : 'File a deduction'}</h3>
            </div>
            {optional && save.difficulty === 'Story' && (
              <p className="inv-helper">Field note · {puzzle.hints[0]}</p>
            )}
            <AnswerControls
              puzzle={puzzle}
              artifacts={artifacts}
              values={values}
              change={(v) => {
                setValues(v)
                setFeedback('')
              }}
            />
            {extra && (
              <label className="inv-field inv-variant">
                <span>{extra.prompt}</span>
                <select
                  data-testid="nightmare-source"
                  value={author}
                  onChange={(event) => setAuthor(event.target.value)}
                >
                  <option value="">Choose a source creator</option>
                  {extra.options.map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </select>
              </label>
            )}
            <button type="submit" data-testid="submit-puzzle" className="inv-primary inv-submit">
              {puzzle.mode === 'decision' ? 'Commit decision' : 'Submit finding'}
              <ArrowRight size={15} />
            </button>
            {feedback && (
              <p className="inv-feedback" role="status">
                {feedback}
              </p>
            )}
          </form>
          <section className="inv-hints">
            <div className="inv-subtitle">
              <Lightbulb size={15} />
              <h3>Investigator’s hints</h3>
              <span>{Math.min(3, hintCount)}/3</span>
            </div>
            {puzzle.hints.slice(0, Math.min(3, hintCount)).map((hint, i) => (
              <p key={hint}>
                <b>{i + 1}.</b> {hint}
              </p>
            ))}
            {hintCount < 3 ? (
              <button
                type="button"
                className="inv-quiet"
                data-testid="reveal-hint"
                onClick={() => actions.hint(puzzle.id)}
              >
                Read {hintCount === 0 ? 'first' : 'next'} hint <ChevronRight size={14} />
              </button>
            ) : (
              <button
                type="button"
                className="inv-quiet"
                data-testid="reveal-solution"
                aria-expanded={revealed}
                onClick={() => setRevealed(!revealed)}
              >
                {revealed ? 'Hide solution' : 'Reveal solution'} <ChevronRight size={14} />
              </button>
            )}
            {revealed && (
              <p className="inv-solution">
                {puzzle.mode === 'text'
                  ? labelAnswer(puzzle.answer[0])
                  : puzzle.mode === 'classify'
                    ? (puzzle.options ?? []).map((v, i) => `${v} → ${labelAnswer(puzzle.answer[i])}`).join(' · ')
                    : puzzle.answer.map(labelAnswer).join(puzzle.mode === 'order' ? ' → ' : ' · ')}
                {extra && ` · Source creator: ${extra.answer}`}
              </p>
            )}
          </section>
        </>
      )}
    </article>
  )
}

function Casebook({ openApp, focusId }: Pick<InvestigationProps, 'openApp' | 'focusId'>) {
  const chapter = useGame((s) => s.chapter)
  const library = useGame((s) => s.library)
  const save = useGame((s) => s.save)
  const [selected, setSelected] = useState<string | null>(() =>
    chapter?.puzzles.some((p) => p.id === focusId && p.needs.every((id) => save.completed.includes(id)))
      ? (focusId ?? null)
      : null,
  )
  const [view, setView] = useState<'active' | 'closed' | 'all'>('active')
  const artifacts = useMemo(
    () => new Map(library.flatMap((c) => c.artifacts.map((a) => [a.id, a] as const))),
    [library],
  )
  if (!chapter)
    return (
      <p className="inv-loading" role="status">
        Opening the case…
      </p>
    )
  const ready = (p: Puzzle) => p.needs.every((id) => save.completed.includes(id))
  const mandatory = chapter.puzzles.filter((p) => !p.optional)
  const solved = mandatory.filter((p) => save.completed.includes(p.id)).length
  const active = chapter.puzzles.filter((p) => ready(p) && !save.completed.includes(p.id))
  const displayed = chapter.puzzles.filter((p) =>
    view === 'active' ? active.includes(p) : view === 'closed' ? save.completed.includes(p.id) : true,
  )
  const puzzle = chapter.puzzles.find((p) => p.id === selected)
  return (
    <div className="inv-root">
      {puzzle ? (
        <PuzzleSheet
          key={`${chapter.n}-${puzzle.id}`}
          puzzle={puzzle}
          chapter={chapter}
          artifacts={artifacts}
          openApp={openApp}
          onIndex={() => setSelected(null)}
        />
      ) : (
        <div className="inv-index">
          <div className="inv-index-head">
            <div>
              <div className="inv-meta">
                <NotebookPen size={14} /> Case file / {String(chapter.n).padStart(2, '0')}
              </div>
              <h2>{chapter.title}</h2>
            </div>
            <div className="inv-count">
              <strong>{String(solved).padStart(2, '0')}</strong>
              <span> / {mandatory.length} leads</span>
            </div>
          </div>
          <div className="inv-track" aria-label={`${solved} of ${mandatory.length} leads resolved`}>
            {mandatory.map((p) => (
              <i className={save.completed.includes(p.id) ? 'filled' : ''} key={p.id} />
            ))}
          </div>
          <div className="inv-brief">
            <Flag size={15} />
            <div>
              <strong>{chapter.objective}</strong>
              <p>{solved > 0 && solved >= Math.ceil(mandatory.length / 2) ? chapter.escalation : chapter.intro}</p>
            </div>
          </div>
          <BranchMessages chapter={chapter} save={save} openApp={openApp} />
          <CrossingCard chapter={chapter.n} save={save} />
          {solved === mandatory.length && (
            <button
              type="button"
              data-testid="review-summary"
              className="inv-primary inv-report-button"
              onClick={() => actions.reviewSummary()}
            >
              View closing report <ArrowRight size={15} />
            </button>
          )}
          <div className="inv-filterbar" aria-label="Lead status">
            {(['active', 'closed', 'all'] as const).map((v) => (
              <button
                type="button"
                key={v}
                className={v === view ? 'is-active' : ''}
                aria-pressed={v === view}
                onClick={() => setView(v)}
              >
                {v === 'active' ? 'Open' : v === 'closed' ? 'Resolved' : 'All leads'}
                {v === 'active' && <small>{active.length}</small>}
              </button>
            ))}
          </div>
          <div className="inv-leads">
            {displayed.map((p) => {
              const done = save.completed.includes(p.id)
              const available = ready(p)
              const i = chapter.puzzles.indexOf(p)
              return (
                <button
                  type="button"
                  key={p.id}
                  data-testid={`puzzle-${p.id}`}
                  className="inv-lead"
                  disabled={!available}
                  onClick={() => setSelected(p.id)}
                >
                  <span className="inv-lead-num">
                    {done ? (
                      <Check size={17} />
                    ) : !available ? (
                      <LockKeyhole size={15} />
                    ) : (
                      String(i + 1).padStart(2, '0')
                    )}
                  </span>
                  <span>
                    <strong>{available ? p.title : 'Sealed lead'}</strong>
                    <small>
                      {!available
                        ? 'Requires earlier findings'
                        : `${p.optional ? 'Optional · ' : ''}${modeNames[p.mode]} · ${appNames[p.app]}`}
                    </small>
                  </span>
                  {available ? <ChevronRight size={16} /> : <GitBranch size={14} />}
                </button>
              )
            })}
            {displayed.length === 0 && (
              <div className="inv-empty">
                <ListChecks size={22} />
                <p>
                  {view === 'closed'
                    ? 'Your recorded findings will appear here.'
                    : 'Every lead in this chapter has been resolved.'}
                </p>
                {view === 'active' && save.maxChapter > chapter.n && (
                  <button
                    type="button"
                    className="inv-quiet"
                    onClick={() => void actions.changeChapter(chapter.n + 1)}
                  >
                    Open next chapter <ArrowRight size={15} />
                  </button>
                )}
              </div>
            )}
          </div>
          {save.difficulty === 'Story' &&
            active.some((p) => p.sources.some((id) => !save.evidence.includes(id))) && (
              <p className="inv-story-tip">
                <MapPin size={14} /> Choose an open lead, read its source records and pin each clue before
                submitting your finding.
              </p>
            )}
        </div>
      )}
    </div>
  )
}

export default function Investigation(props: InvestigationProps) {
  const chapterNumber = useGame((s) => s.chapter?.n)
  return props.app === 'board' ? (
    <EvidenceBoard key={props.focusId ?? 'all'} openApp={props.openApp} focusId={props.focusId} />
  ) : (
    <Casebook key={`${chapterNumber}/${props.focusId ?? ''}`} openApp={props.openApp} focusId={props.focusId} />
  )
}
