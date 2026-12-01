import { useEffect, useState, type ReactNode } from 'react'
import {
  ArrowLeft,
  ArrowUpRight,
  Archive,
  AudioLines,
  CalendarDays,
  Camera,
  Check,
  ChevronRight,
  CircleHelp,
  FileText,
  Folder,
  Globe,
  Image as ImageIcon,
  Info,
  Mail,
  MessageSquare,
  Pin,
  RotateCcw,
  Search,
  TerminalSquare,
  X,
} from 'lucide-react'
import type { AppId, Chapter } from '../../engine/types'
import { actions, useGame } from '../../stores/game'
import { appLabels, recordPath, type DeskRecord } from './records'

export interface AppProps {
  app: AppId
  focusId?: string
  openApp: (app: AppId, id?: string) => void
}
export interface WorkspaceProps extends AppProps {
  records: DeskRecord[]
  chapter: Chapter
}
export type OpenApp = AppProps['openApp']

export function Glyph({ app, size = 16 }: { app: AppId; size?: number }) {
  const Icon = {
    files: FileText,
    mail: Mail,
    chat: MessageSquare,
    gallery: ImageIcon,
    browser: Globe,
    calendar: CalendarDays,
    cctv: Camera,
    audio: AudioLines,
    terminal: TerminalSquare,
    bin: RotateCcw,
    board: Pin,
    archive: Archive,
    orion: CircleHelp,
    casebook: Folder,
  }[app]
  return <Icon size={size} strokeWidth={1.6} aria-hidden="true" />
}

export function useSelected(records: DeskRecord[], focusId?: string) {
  const [id, setId] = useState(focusId ?? records[0]?.id ?? '')
  const [showDocument, setShowDocument] = useState(Boolean(focusId))
  const record = records.find((item) => item.id === id) ?? records[0]
  const select = (next: string) => {
    setId(next)
    setShowDocument(true)
  }
  return { record, requestedId: id, select, showDocument, back: () => setShowDocument(false) }
}

export function SearchBox({
  value,
  setValue,
  label,
}: {
  value: string
  setValue: (v: string) => void
  label: string
}) {
  return (
    <div className="nxv-search">
      <Search size={14} aria-hidden="true" />
      <input aria-label={label} value={value} placeholder={label} onChange={(e) => setValue(e.target.value)} />
      {value && (
        <button className="nxv-icon" title="Clear search" aria-label="Clear search" onClick={() => setValue('')}>
          <X size={13} />
        </button>
      )}
    </div>
  )
}

export function TwoPane({
  nav,
  children,
  showDocument,
  back,
}: {
  nav: ReactNode
  children: ReactNode
  showDocument: boolean
  back: () => void
}) {
  return (
    <div className={`nxv-split ${showDocument ? 'nxv-show-doc' : ''}`}>
      <aside className="nxv-rail">{nav}</aside>
      <div className="nxv-document">
        <button className="nxv-back" onClick={back}>
          <ArrowLeft size={15} /> Back to list
        </button>
        {children}
      </div>
    </div>
  )
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="nxv-empty">
      <Folder size={25} strokeWidth={1.3} />
      <strong>{title}</strong>
      {children && <span>{children}</span>}
    </div>
  )
}

export function RecordList({
  records,
  selected,
  select,
  sub,
}: {
  records: DeskRecord[]
  selected?: string
  select: (id: string) => void
  sub?: (r: DeskRecord) => string
}) {
  return (
    <div className="nxv-record-list">
      {records.length ? (
        records.map((r) => (
          <button
            key={r.id}
            className={`nxv-row ${r.id === selected ? 'is-active' : ''}`}
            aria-pressed={r.id === selected}
            onClick={() => select(r.id)}
          >
            <span className="nxv-row-icon">
              <Glyph app={r.app} />
            </span>
            <span>
              <strong>{r.title}</strong>
              <small>{sub?.(r) ?? r.by}</small>
            </span>
            <ChevronRight aria-hidden="true" size={13} />
          </button>
        ))
      ) : (
        <p className="nxv-muted nxv-pad">No matching records.</p>
      )}
    </div>
  )
}

export function BodyText({ text }: { text: string }) {
  return (
    <div className="nxv-body">
      {text.split(/\n\s*\n/).map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  )
}

export function Metadata({ record: r }: { record: DeskRecord }) {
  const fields: [string, string][] = [
    ['Record', r.id],
    ['Creator', r.by],
    ['Filed', r.stamp],
    ['Source', appLabels[r.app] ?? r.app],
    ['Location', `/${recordPath(r).join('/')}`],
    [
      'Origin',
      r.provenance ?? (r.reference ? 'NEXUS desk reference collection' : 'As recorded in the device copy'),
    ],
  ]
  if (r.tags?.length) fields.push(['Index terms', r.tags.join(' · ')])
  return (
    <dl className="nxv-metadata">
      {fields.map(([term, value]) => (
        <div key={term}>
          <dt>{term}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

export function RecordHeader({ record: r, eyebrow }: { record: DeskRecord; eyebrow?: string }) {
  return (
    <header className="nxv-record-head">
      <div className="nxv-eyebrow">
        {eyebrow ??
          (r.reference ? 'Desk reference' : `Case ${String(r.chapterNo).padStart(2, '0')} / ${appLabels[r.app]}`)}
      </div>
      <h2>{r.title}</h2>
      <div className="nxv-byline">
        <span>{r.by}</span>
        <span>{r.stamp}</span>
      </div>
    </header>
  )
}

export function EvidenceTools({ record: r, openApp }: { record: DeskRecord; openApp: OpenApp }) {
  const seen = useGame((s) => s.save.seen.includes(r.id))
  const pinned = useGame((s) => s.save.evidence.includes(r.id))
  const restored = useGame((s) => s.save.restored.includes(r.id))
  useEffect(() => {
    if (!r.reference && !seen) actions.inspect(r.id)
  }, [r.id, r.reference, seen])
  if (r.reference) return null
  if (r.deleted && !restored)
    return (
      <div className="nxv-actionbar">
        <button className="nxv-primary" onClick={() => actions.restore(r.id)}>
          <RotateCcw size={14} /> Restore record
        </button>
        <small>Recovery retains the original source label.</small>
      </div>
    )
  return (
    <div className="nxv-actionbar">
      <button
        data-testid={`pin-${r.id}`}
        className={pinned ? 'nxv-muted-button' : 'nxv-primary'}
        onClick={() => (pinned ? openApp('board', r.id) : actions.pin(r.id))}
      >
        {pinned ? <Check size={15} /> : <Pin size={14} />} {pinned ? 'Pinned · view board' : 'Pin evidence'}
      </button>
    </div>
  )
}

export function Reader({ record, openApp, extra }: { record: DeskRecord; openApp: OpenApp; extra?: ReactNode }) {
  const [tab, setTab] = useState<'contents' | 'metadata' | 'history'>('contents')
  return (
    <article className="nxv-sheet">
      <RecordHeader record={record} />
      <div className="nxv-tabs" aria-label="Document view">
        <button aria-pressed={tab === 'contents'} onClick={() => setTab('contents')}>
          <FileText size={12} /> Contents
        </button>
        <button aria-pressed={tab === 'metadata'} onClick={() => setTab('metadata')}>
          <Info size={12} /> Metadata
        </button>
        {Boolean(record.versions?.length) && (
          <button aria-pressed={tab === 'history'} onClick={() => setTab('history')}>
            <Archive size={12} /> Editions
          </button>
        )}
      </div>
      {tab === 'metadata' ? (
        <Metadata record={record} />
      ) : tab === 'history' ? (
        <div className="nxv-editions">
          {record.versions?.map((v, i) => (
            <div key={i}>
              <small>Edition {i + 1}</small>
              <BodyText text={v} />
            </div>
          ))}
        </div>
      ) : (
        <>
          <BodyText text={record.body} />
          {record.detail && <div className="nxv-caption">{record.detail}</div>}
          {extra}
        </>
      )}
      <EvidenceTools record={record} openApp={openApp} />
    </article>
  )
}

export function RelatedLink({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button className="nxv-related" onClick={onClick}>
      {children}
      <ArrowUpRight size={14} />
    </button>
  )
}
