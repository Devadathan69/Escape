'use client'

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import {
  ArrowDownToLine,
  ArrowRight,
  BookOpen,
  Check,
  CheckCheck,
  ChevronRight,
  Copy,
  FileCheck2,
  Fingerprint,
  FolderOpen,
  Lightbulb,
  Link2,
  LockKeyhole,
  Radio,
  ShieldCheck,
} from 'lucide-react'
import { Dialog } from '@/components/shell/Dialog'
import { ACHIEVEMENTS } from '@/engine/rewards'
import { ENDINGS, getEnding } from '@/engine/endings'
import { CROSSINGS, onStoryRoute, pendingCrossing } from '@/engine/narrative'
import { audioCue } from '@/lib/audio'
import { actions, useGame } from '@/stores/game'
import { challengeUrl, cleanSeed, dailyCase, todaySeed } from './daily'
import { CrossingCard } from './Narrative'
import { ClosingFileDetails, ClosingFileDownload } from './ClosingFile'
import './investigation.css'

const elapsed = (seconds: number) =>
  seconds >= 3600
    ? `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`
    : seconds >= 60
      ? `${Math.floor(seconds / 60)}m ${String(Math.floor(seconds % 60)).padStart(2, '0')}s`
      : `${Math.max(0, Math.floor(seconds))}s`

export function CampaignOverlay({ onHome, onTimeline }: { onHome?: () => void; onTimeline: () => void }) {
  const save = useGame((s) => s.save)
  const library = useGame((s) => s.library)
  const [sharing, setSharing] = useState(false)
  const [advancing, setAdvancing] = useState(false)
  const chapter = library.find((c) => c.n === save.pendingSummary)
  if (!chapter) return null
  const ending = chapter.n === 12 ? getEnding(save.ending) : undefined
  const pendingDecision = pendingCrossing(save)
  const total = chapter.puzzles.filter((p) => !p.optional).length
  const pins = chapter.artifacts.filter((a) => save.evidence.includes(a.id)).length
  const availableExhibits = chapter.artifacts.filter((a) => onStoryRoute(a, save.story)).length
  const optional = chapter.puzzles.filter((p) => p.optional).filter((p) => save.completed.includes(p.id)).length
  const hints = chapter.puzzles.reduce((n, p) => n + (save.hints[p.id] ?? 0), 0)
  async function advance() {
    if (advancing) return
    setAdvancing(true)
    try {
      await actions.nextChapter()
    } finally {
      setAdvancing(false)
    }
  }
  return (
    <>
      <Dialog
        label={
          ending ? 'NEXUS / OUTCOME ARCHIVE' : `CHAPTER ${String(chapter.n).padStart(2, '0')} / RECONSTRUCTION`
        }
        title={ending ? ending.family.title : 'Case resolved'}
        close={() => actions.dismissSummary()}
      >
        <section className="inv-extra inv-outcome" data-testid="chapter-summary">
          <div className="inv-verdict-icon">{ending ? <Fingerprint size={29} /> : <FileCheck2 size={29} />}</div>
          <div className="inv-meta">
            {ending ? `Outcome ${String(ending.number).padStart(3, '0')} of ${ENDINGS.length}` : 'Closing report'}
          </div>
          <h3 data-testid={ending ? 'ending-variant' : undefined}>{ending ? ending.title : chapter.title}</h3>
          <p>{ending ? ending.epilogue : chapter.outro}</p>
          {!ending && <CrossingCard key={chapter.n} chapter={chapter.n} save={save} />}
          {ending && (
            <>
              <ClosingFileDetails id={ending.id} />
              <details className="inv-details">
                <summary>Your decision record</summary>
                {CROSSINGS.map((scene) => {
                  const choice = scene.options.find((option) => option.id === save.story[scene.id])
                  return (
                    choice && (
                      <p key={scene.id}>
                        <b>{scene.title}</b> · {choice.label}
                      </p>
                    )
                  )
                })}
                {['c10p10', 'c12p09', 'c12p10', 'c12p11'].map((id) => {
                  const choice = save.decisions[id]
                  const p = library.flatMap((c) => c.puzzles).find((task) => task.id === id)
                  return (
                    choice && (
                      <p key={id}>
                        <b>{p?.title ?? 'Decision'}</b> · {choice}
                      </p>
                    )
                  )
                })}
                {save.decisions.c12p11 === 'Entrust Subject 07' && save.story.echo !== 'correct' && (
                  <p>The transfer stayed in review because the borrowed citation is still provisional.</p>
                )}
              </details>
            </>
          )}
          <dl className="inv-stats">
            <div>
              <dt>Leads closed</dt>
              <dd>
                {total}/{total}
              </dd>
            </div>
            <div>
              <dt>Records pinned</dt>
              <dd>
                {pins}/{availableExhibits}
              </dd>
            </div>
            <div>
              <dt>Hints read</dt>
              <dd>{hints}</dd>
            </div>
            <div>
              <dt>Optional leads</dt>
              <dd>
                {optional}/{chapter.puzzles.filter((p) => p.optional).length}
              </dd>
            </div>
          </dl>
          <div className="inv-actions">
            {ending ? (
              <button
                type="button"
                data-testid="finish-campaign"
                className="inv-primary"
                onClick={() => {
                  actions.dismissSummary()
                  onHome?.()
                }}
              >
                Close campaign <ArrowRight size={15} />
              </button>
            ) : (
              <button
                type="button"
                data-testid="advance-chapter"
                className="inv-primary"
                disabled={advancing || !!pendingDecision}
                onClick={() => void advance()}
              >
                {advancing ? 'Opening case…' : 'Open next chapter'}
                <ArrowRight size={15} />
              </button>
            )}
            {ending && (
              <>
                <ClosingFileDownload id={ending.id} className="inv-secondary" />
                {Object.keys(save.checkpoints).length > 0 && (
                  <button
                    type="button"
                    className="inv-quiet"
                    data-testid="open-ending-timeline"
                    onClick={onTimeline}
                  >
                    Open timeline
                  </button>
                )}
              </>
            )}
            <button
              type="button"
              data-testid="open-share"
              className="inv-secondary"
              onClick={() => setSharing(true)}
            >
              <ArrowDownToLine size={15} /> Result card
            </button>
            <button type="button" className="inv-quiet" onClick={() => actions.dismissSummary()}>
              Review the casebook
            </button>
          </div>
        </section>
      </Dialog>
      {sharing && <ShareCard onClose={() => setSharing(false)} />}
    </>
  )
}

type DailyProgress = { stage: number; opened: string[]; hints: number[]; mistakes: number; seconds: number }
const emptyDaily = (): DailyProgress => ({ stage: 0, opened: [], hints: [], mistakes: 0, seconds: 0 })
function readDaily(key: string, ids: string[]): DailyProgress {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (typeof value !== 'object' || value === null) return emptyDaily()
    const rec = value as Record<string, unknown>
    const integer = (v: unknown, max: number) =>
      typeof v === 'number' && Number.isInteger(v) ? Math.min(max, Math.max(0, v)) : 0
    return {
      stage: integer(rec.stage, 3),
      mistakes: integer(rec.mistakes, 10000),
      seconds: integer(rec.seconds, 1e7),
      opened: Array.isArray(rec.opened)
        ? [...new Set(rec.opened.filter((id): id is string => typeof id === 'string' && ids.includes(id)))]
        : [],
      hints: Array.isArray(rec.hints)
        ? [
            ...new Set(
              rec.hints.filter(
                (id): id is number => typeof id === 'number' && Number.isInteger(id) && id >= 0 && id < 3,
              ),
            ),
          ]
        : [],
    }
  } catch {
    return emptyDaily()
  }
}

const subscribeBrowser = () => () => {}
export function Daily({ onClose, seed }: { onClose: () => void; seed?: string }) {
  const inBrowser = useSyncExternalStore(
    subscribeBrowser,
    () => true,
    () => false,
  )
  const id = cleanSeed(seed ?? todaySeed())
  return inBrowser ? <DailyRun key={id} id={id} onClose={onClose} /> : null
}

function DailyRun({ id, onClose }: { id: string; onClose: () => void }) {
  const file = useMemo(() => dailyCase(id), [id])
  const key = `nexus.daily.v1.${id}`
  const [progress, setProgress] = useState<DailyProgress>(() =>
    readDaily(
      key,
      file.records.map((r) => r.id),
    ),
  )
  const [openRecord, setOpenRecord] = useState('')
  const [answer, setAnswer] = useState('')
  const [proof, setProof] = useState<string[]>([])
  const [feedback, setFeedback] = useState('')
  const [sharing, setSharing] = useState(false)
  const activeSince = useRef<number | null>(null)
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(progress))
    } catch {
      /* Solving remains available if browser storage is full. */
    }
  }, [progress, key])
  useEffect(() => {
    if (progress.stage >= 3) return
    const commit = () => {
      if (activeSince.current === null) return
      const now = Date.now()
      const seconds = Math.max(0, Math.floor((now - activeSince.current) / 1000))
      if (seconds) {
        activeSince.current += seconds * 1000
        setProgress((old) => ({ ...old, seconds: old.seconds + seconds }))
      }
    }
    const visibility = () => {
      if (document.hidden) {
        commit()
        activeSince.current = null
      } else {
        activeSince.current = Date.now()
      }
    }
    visibility()
    const timer = window.setInterval(commit, 3000)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', visibility)
      activeSince.current = null
    }
  }, [progress.stage])
  const stage = file.stages[progress.stage]
  function open(id: string) {
    setOpenRecord((v) => (v === id ? '' : id))
    setProgress((old) => (old.opened.includes(id) ? old : { ...old, opened: [...old.opened, id] }))
  }
  function submit() {
    if (!answer || !proof.length) {
      setFeedback('Choose a finding and cite the records that establish it.')
      return
    }
    if (
      !stage.proof.every((v) => proof.includes(v)) ||
      proof.length !== stage.proof.length ||
      answer !== stage.answer
    ) {
      setProgress((old) => ({ ...old, mistakes: old.mistakes + 1 }))
      audioCue('alert')
      setFeedback(
        'The cited records and finding do not establish this conclusion together. Read the stage question again.',
      )
      return
    }
    const seconds =
      activeSince.current === null ? 0 : Math.max(0, Math.floor((Date.now() - activeSince.current) / 1000))
    activeSince.current = Date.now()
    setProgress((old) => ({ ...old, stage: old.stage + 1, seconds: old.seconds + seconds }))
    audioCue(progress.stage === file.stages.length - 1 ? 'ending' : 'solve')
    setAnswer('')
    setProof([])
    setOpenRecord('')
    setFeedback('')
  }
  return (
    <>
      <Dialog wide label="NEXUS / DAILY TRANSMISSION" title={file.title} close={onClose}>
        <div className="inv-extra inv-daily">
          <div className="inv-meta">
            <Radio size={14} /> {file.site} <i /> {id} <i /> About 5 min
          </div>
          {stage ? (
            <>
              <p className="inv-prompt">{file.brief}</p>
              <div className="inv-daily-progress" aria-label={`Stage ${progress.stage + 1} of 3`}>
                {file.stages.map((s, i) => (
                  <span key={s.title} className={i <= progress.stage ? 'is-active' : ''}>
                    {i < progress.stage ? <Check size={12} /> : String(i + 1).padStart(2, '0')} {s.title}
                  </span>
                ))}
              </div>
              {progress.stage > 0 && (
                <p className="inv-ruling inv-daily-last">
                  <CheckCheck size={17} />
                  {file.stages[progress.stage - 1].finding}
                </p>
              )}
              <div className="inv-daily-columns">
                <section>
                  <div className="inv-subtitle">
                    <FolderOpen size={15} />
                    <h3>The dossier</h3>
                    <span>
                      {progress.opened.length}/{file.records.length} read
                    </span>
                  </div>
                  {file.records.map((record) => (
                    <div className="inv-daily-record" key={record.id}>
                      <button
                        type="button"
                        data-testid={`daily-record-${record.id}`}
                        aria-expanded={openRecord === record.id}
                        onClick={() => open(record.id)}
                      >
                        {progress.opened.includes(record.id) ? <FileCheck2 size={16} /> : <BookOpen size={16} />}
                        <span>
                          <b>{record.title}</b>
                          <small>{record.source}</small>
                        </span>
                        <ChevronRight size={14} />
                      </button>
                      {openRecord === record.id && <p>{record.body}</p>}
                    </div>
                  ))}
                </section>
                <section>
                  <div className="inv-meta">Finding {String(progress.stage + 1).padStart(2, '0')} / 03</div>
                  <h3>{stage.title}</h3>
                  <p>{stage.question}</p>
                  <div className="inv-options">
                    {stage.choices.map((choice, i) => (
                      <button
                        type="button"
                        data-testid={`daily-answer-${i}`}
                        key={choice}
                        aria-pressed={answer === choice}
                        className={`inv-option ${answer === choice ? 'is-selected' : ''}`}
                        onClick={() => {
                          setAnswer(choice)
                          setFeedback('')
                        }}
                      >
                        <span className="inv-mark">{answer === choice && <Check size={12} />}</span>
                        {choice}
                      </button>
                    ))}
                  </div>
                  <p className="inv-field-label">Cite two inspected records</p>
                  <div className="inv-proof">
                    {file.records.map((record) => (
                      <button
                        type="button"
                        disabled={!progress.opened.includes(record.id)}
                        data-testid={`daily-proof-${record.id}`}
                        key={record.id}
                        aria-pressed={proof.includes(record.id)}
                        className={proof.includes(record.id) ? 'is-selected' : ''}
                        onClick={() => {
                          setProof((old) =>
                            old.includes(record.id) ? old.filter((s) => s !== record.id) : [...old, record.id],
                          )
                          setFeedback('')
                        }}
                      >
                        {!progress.opened.includes(record.id) ? (
                          <LockKeyhole size={11} />
                        ) : proof.includes(record.id) ? (
                          <Check size={11} />
                        ) : (
                          <Link2 size={11} />
                        )}{' '}
                        {record.title}
                      </button>
                    ))}
                  </div>
                  <button type="button" data-testid="daily-submit" className="inv-primary" onClick={submit}>
                    Submit finding <ArrowRight size={15} />
                  </button>
                  {feedback && (
                    <p className="inv-feedback" role="status">
                      {feedback}
                    </p>
                  )}
                  {progress.hints.includes(progress.stage) ? (
                    <p className="inv-helper">
                      <Lightbulb size={14} /> {stage.hint}
                    </p>
                  ) : (
                    <button
                      type="button"
                      className="inv-quiet"
                      onClick={() => setProgress((old) => ({ ...old, hints: [...old.hints, old.stage] }))}
                    >
                      <Lightbulb size={14} /> Read a hint
                    </button>
                  )}
                </section>
              </div>
            </>
          ) : (
            <div className="inv-outcome" data-testid="daily-finished">
              <div className="inv-verdict-icon">
                <ShieldCheck size={30} />
              </div>
              <h3>Dispatch verified</h3>
              <p>{file.epilogue}</p>
              <dl className="inv-stats">
                <div>
                  <dt>Active time</dt>
                  <dd>{elapsed(progress.seconds)}</dd>
                </div>
                <div>
                  <dt>Sources read</dt>
                  <dd>
                    {progress.opened.length}/{file.records.length}
                  </dd>
                </div>
                <div>
                  <dt>Hints</dt>
                  <dd>{progress.hints.length}</dd>
                </div>
                <div>
                  <dt>Revisions</dt>
                  <dd>{progress.mistakes}</dd>
                </div>
              </dl>
              <div className="inv-actions">
                <button
                  type="button"
                  className="inv-primary"
                  data-testid="daily-share"
                  onClick={() => setSharing(true)}
                >
                  Challenge a friend <ArrowRight size={15} />
                </button>
                <button type="button" className="inv-secondary" onClick={onClose}>
                  Close transmission
                </button>
              </div>
              <details className="inv-details">
                <summary>Read the three findings</summary>
                {file.stages.map((s) => (
                  <p key={s.title}>
                    <b>{s.title}</b> · {s.finding}
                  </p>
                ))}
              </details>
            </div>
          )}
        </div>
      </Dialog>
      {sharing && (
        <ShareCard
          onClose={() => setSharing(false)}
          daily={{
            seed: id,
            title: file.title,
            seconds: progress.seconds,
            found: progress.opened.length,
            total: file.records.length,
            hints: progress.hints.length,
          }}
        />
      )}
    </>
  )
}

type DailyResult = { seed: string; title: string; seconds: number; found: number; total: number; hints: number }
type Report = {
  title: string
  rank: string
  status: string
  duration: string
  evidence: string
  hints: string
  badges: string
  outcome: string
  url: string
  seed: string
}

function CardArt() {
  return (
    <svg className="inv-card-art" viewBox="0 0 180 150" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth=".75">
        <circle cx="110" cy="66" r="55" />
        <ellipse cx="110" cy="66" rx="55" ry="22" transform="rotate(-30 110 66)" />
        <ellipse cx="110" cy="66" rx="36" ry="55" transform="rotate(-30 110 66)" />
        <path d="M22 119 159 13M36 125l127-76M89 6l42 127M28 66h148" />
      </g>
      <path fill="currentColor" d="m110 53 3 10 10 3-10 3-3 10-3-10-10-3 10-3z" />
      <circle fill="#dbb276" cx="66" cy="97" r="3" />
    </svg>
  )
}

function ResultPrint({
  report,
  wide,
  cardRef,
}: {
  report: Report
  wide: boolean
  cardRef: React.RefObject<HTMLDivElement | null>
}) {
  return (
    <div className={`inv-print ${wide ? 'is-landscape' : 'is-portrait'}`} ref={cardRef}>
      <div className="inv-print-top">
        <span>NEXUS SYSTEMS</span>
        <span>SEED / {report.seed}</span>
      </div>
      <div className="inv-print-brand">
        ESCAPE<span>.EXE</span>
      </div>
      <CardArt />
      <div className="inv-print-main">
        <div className="inv-print-label">{report.status}</div>
        <strong>{report.title}</strong>
        <p>{report.rank}</p>
      </div>
      <div className="inv-print-metrics">
        {[
          ['Active time', report.duration],
          ['Evidence', report.evidence],
          ['Hints', report.hints],
          ['Awards', report.badges],
        ].map(([label, value]) => (
          <div key={label}>
            <small>{label}</small>
            <b>{value}</b>
          </div>
        ))}
      </div>
      <div className="inv-print-bottom">
        <span>{report.outcome}</span>
        <strong>Play the challenge</strong>
        <small>{report.url}</small>
      </div>
    </div>
  )
}

function fallbackCard(report: Report, wide: boolean): string {
  const canvas = document.createElement('canvas')
  canvas.width = wide ? 1920 : 1080
  canvas.height = wide ? 1080 : 1920
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Image export is unavailable.')
  const w = canvas.width,
    h = canvas.height,
    pad = w * (wide ? 0.06 : 0.075)
  ctx.fillStyle = '#111d1f'
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = '#51746c'
  ctx.lineWidth = 2
  ctx.strokeRect(pad / 2, pad / 2, w - pad, h - pad)
  const put = (
    s: string,
    size: number,
    x: number,
    y: number,
    color = '#e6efea',
    font = 'monospace',
    weight = 400,
    max = w - pad * 2,
  ) => {
    ctx.font = `${weight} ${size}px ${font}`
    ctx.fillStyle = color
    ctx.fillText(s, x, y, max)
  }
  put('NEXUS SYSTEMS  /  INVESTIGATION RECORD', wide ? 25 : 22, pad, pad, '#91c1b1')
  put('ESCAPE.EXE', wide ? 100 : 95, pad, pad + 120, '#e4f0e9', 'sans-serif', 700)
  ctx.strokeStyle = '#699e8e'
  const cx = w - pad - 100,
    cy = wide ? 255 : 420
  for (const radius of [45, 95, 140]) {
    ctx.beginPath()
    ctx.ellipse(cx, cy, radius, radius * 0.7, -0.5, 0, Math.PI * 2)
    ctx.stroke()
  }
  const heading = wide ? h * 0.38 : h * 0.43
  put(report.status.toUpperCase(), wide ? 25 : 26, pad, heading, '#e2b87e')
  put(report.title, wide ? 92 : 74, pad, heading + 110, '#edf1e7', 'sans-serif', 700)
  put(report.rank, wide ? 46 : 42, pad, heading + 180, '#9fbaaf', 'sans-serif')
  const row = wide ? h * 0.72 : h * 0.68
  const items = [
    ['ACTIVE TIME', report.duration],
    ['EVIDENCE', report.evidence],
    ['HINTS', report.hints],
    ['AWARDS', report.badges],
  ]
  items.forEach(([label, value], i) => {
    const x = pad + (i % (wide ? 4 : 2)) * ((w - 2 * pad) / (wide ? 4 : 2))
    const y = row + Math.floor(i / (wide ? 4 : 2)) * 110
    put(label, 22, x, y, '#9ab8ad')
    put(value, 44, x, y + 50, '#edf1e7', 'monospace', 700)
  })
  put(report.outcome, wide ? 22 : 22, pad, h - pad - 110, '#cfaa70')
  put('PLAY THE CHALLENGE', 24, pad, h - pad - 63, '#a4c6b7')
  put(report.url, wide ? 26 : 22, pad, h - pad - 18, '#ddebe1')
  return canvas.toDataURL('image/png')
}

export function ShareCard({ onClose, daily }: { onClose: () => void; daily?: DailyResult }) {
  const save = useGame((s) => s.save)
  const chapter = useGame((s) => s.chapter)
  const library = useGame((s) => s.library)
  const [wide, setWide] = useState(false)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const card = useRef<HTMLDivElement>(null)
  const found = daily?.found ?? save.evidence.length
  const total =
    daily?.total ??
    library.reduce((a, c) => a + c.artifacts.filter((item) => onStoryRoute(item, save.story)).length, 0)
  const seed =
    daily?.seed ??
    `case-${String(save.chapter).padStart(2, '0')}-${save.completed.length.toString(36)}-${found.toString(36)}`
  const ending = getEnding(save.ending)
  const finished = chapter?.puzzles.filter((p) => !p.optional).every((p) => save.completed.includes(p.id))
  const earned = save.achievements.filter((id) => ACHIEVEMENTS.some((a) => a.id === id)).length
  const report: Report = {
    title: daily?.title ?? (save.ending ? 'The Mazhakkunnu files' : (chapter?.title ?? 'Mazhakkunnu case file')),
    rank: daily
      ? 'Dispatch investigator'
      : save.ending
        ? 'Senior investigator'
        : save.completed.length > 49
          ? 'Archive specialist'
          : save.completed.length > 9
            ? 'Case investigator'
            : 'Field observer',
    status: daily
      ? 'Daily transmission verified'
      : save.ending
        ? 'Campaign concluded'
        : `Chapter ${String(save.chapter).padStart(2, '0')} · ${finished ? 'resolved' : 'in progress'}`,
    duration: elapsed(daily?.seconds ?? save.playtime),
    evidence: `${total ? Math.min(100, Math.round((found / total) * 100)) : 0}%`,
    hints: String(daily?.hints ?? Object.values(save.hints).reduce((a, h) => a + h, 0)),
    badges: daily ? '1 dispatch' : String(earned),
    outcome: daily
      ? 'Classification / verified'
      : ending
        ? `Outcome ${String(ending.number).padStart(3, '0')}/${ENDINGS.length}`
        : 'Classification / field report',
    url: challengeUrl(seed),
    seed,
  }
  async function download() {
    if (!card.current || busy) return
    setBusy(true)
    setStatus('')
    try {
      let dataUrl: string
      try {
        const { toPng } = await import('html-to-image')
        dataUrl = await toPng(card.current, {
          canvasWidth: wide ? 1920 : 1080,
          canvasHeight: wide ? 1080 : 1920,
          pixelRatio: 1,
          skipFonts: true,
          backgroundColor: '#101c1c',
        })
      } catch {
        dataUrl = fallbackCard(report, wide)
      }
      const anchor = document.createElement('a')
      anchor.href = dataUrl
      anchor.download = `ESCAPE-EXE-${seed}-${wide ? 'landscape' : 'portrait'}.png`
      anchor.click()
      setStatus('Result card downloaded.')
    } catch {
      setStatus('Image export failed in this browser. You can still copy the challenge link.')
    } finally {
      setBusy(false)
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(report.url)
      setStatus('Challenge link copied.')
    } catch {
      setStatus('Select and copy the challenge URL below.')
    }
  }
  return (
    <Dialog title="Investigation result card" label="NEXUS / EXPORT" close={onClose}>
      <div className="inv-extra inv-share">
        <div className="inv-filterbar" aria-label="Export format">
          {[false, true].map((isWide) => (
            <button
              type="button"
              key={String(isWide)}
              aria-pressed={wide === isWide}
              data-testid={isWide ? 'share-landscape' : 'share-portrait'}
              className={wide === isWide ? 'is-active' : ''}
              onClick={() => setWide(isWide)}
            >
              {isWide ? 'Landscape · 16:9' : 'Portrait · 9:16'}
            </button>
          ))}
        </div>
        <div className="inv-preview">
          <ResultPrint cardRef={card} wide={wide} report={report} />
        </div>
        <div className="inv-actions">
          <button
            type="button"
            data-testid="share-download"
            className="inv-primary"
            disabled={busy}
            onClick={() => void download()}
          >
            <ArrowDownToLine size={16} />
            {busy ? 'Rendering…' : 'Download PNG'}
          </button>
          <button type="button" className="inv-secondary" onClick={() => void copy()}>
            <Copy size={14} /> Copy challenge link
          </button>
        </div>
        <label className="inv-field">
          <span>Challenge URL</span>
          <input aria-label="Challenge URL" readOnly value={report.url} onFocus={(e) => e.target.select()} />
        </label>
        {status && (
          <p role="status" className="inv-helper">
            {status}
          </p>
        )}
      </div>
    </Dialog>
  )
}
