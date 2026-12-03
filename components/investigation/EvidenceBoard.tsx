'use client'

import { useMemo, useState } from 'react'
import {
  ArrowRight,
  ChevronRight,
  Clock3,
  FileSearch,
  FolderSearch,
  GitFork,
  Link2,
  List,
  Network,
  NotebookPen,
  Pin,
  Plus,
  Search,
  X,
} from 'lucide-react'
import Graph from '@/components/investigation/EvidenceGraph'
import type { Collected } from './board-types'
import { actions, useGame } from '@/stores/game'
import { accessible } from '@/engine/model'
import { appNames, type InvestigationProps } from './Investigation'

const phases = ['Before the incident', 'During the incident', 'After the incident']
function Inspector({
  item,
  collection,
  openApp,
  onSelect,
}: {
  item: Collected
  collection: Collected[]
  openApp: InvestigationProps['openApp']
  onSelect: (id: string) => void
}) {
  const save = useGame((s) => s.save)
  const [target, setTarget] = useState('')
  const connected = save.links
    .filter(([a, b]) => a === item.id || b === item.id)
    .map(([a, b]) => (a === item.id ? b : a))
  const eligible = collection.filter((a) => a.id !== item.id && !connected.includes(a.id))
  return (
    <article className="inv-inspector">
      <div className="inv-meta">
        <Pin size={13} /> Pinned record / {String(item.caseNumber).padStart(2, '0')}
      </div>
      <h3>{item.title}</h3>
      <p className="inv-attribute">
        {item.by} · {item.stamp}
      </p>
      <p className="inv-excerpt">{item.body}</p>
      <div className="inv-provenance">
        <small>Provenance</small>
        <span>{item.provenance ?? `${appNames[item.app]} · ${item.by}`}</span>
      </div>
      <button type="button" className="inv-quiet" onClick={() => openApp(item.app, item.id)}>
        Open original record <ArrowRight size={14} />
      </button>
      <div className="inv-rule" />
      <label className="inv-field">
        <span>
          <NotebookPen size={14} /> Investigator’s note
        </span>
        <textarea
          aria-label="Investigator's note"
          rows={2}
          maxLength={1500}
          placeholder="What does this record establish?"
          value={save.notes[item.id] ?? ''}
          onChange={(event) => actions.note(item.id, event.target.value)}
        />
      </label>
      <label className="inv-field">
        <span>
          <Clock3 size={14} /> Timeline placement
        </span>
        <select
          value={save.placements[item.id] ?? 'Unplaced'}
          onChange={(event) => actions.place(item.id, event.target.value)}
        >
          {['Unplaced', ...phases].map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
      </label>
      <div className="inv-field">
        <span>
          <Link2 size={14} /> Related evidence
        </span>
        {connected.map((id) => {
          const other = collection.find((a) => a.id === id)
          if (!other) return null
          return (
            <div className="inv-related" key={id}>
              <button type="button" onClick={() => onSelect(id)}>
                {other.title}
              </button>
              <button
                type="button"
                className="inv-icon"
                aria-label={`Unlink ${other.title}`}
                onClick={() => actions.unlink(item.id, id)}
              >
                <X size={14} />
              </button>
            </div>
          )
        })}
        {eligible.length > 0 ? (
          <div className="inv-attach">
            <select
              aria-label="Evidence to connect"
              value={target}
              onChange={(event) => setTarget(event.target.value)}
            >
              <option value="">Choose another record</option>
              {eligible.map((a) => (
                <option value={a.id} key={a.id}>
                  {a.title}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="inv-secondary"
              disabled={!target}
              onClick={() => {
                actions.link(item.id, target)
                setTarget('')
              }}
            >
              <Link2 size={14} /> Link
            </button>
          </div>
        ) : (
          !connected.length && <p className="inv-helper">Pin a second record to draw a connection.</p>
        )}
      </div>
    </article>
  )
}

export default function EvidenceBoard({ openApp, focusId }: Pick<InvestigationProps, 'openApp' | 'focusId'>) {
  const save = useGame((s) => s.save)
  const library = useGame((s) => s.library)
  const [mode, setMode] = useState<'map' | 'list' | 'timeline'>('map')
  const [query, setQuery] = useState('')
  const [caseFilter, setCaseFilter] = useState('all')
  const [sort, setSort] = useState('pinned')
  const [selected, setSelected] = useState(focusId ?? '')
  const [picker, setPicker] = useState(false)
  const indexed = useMemo(
    () => new Map(library.flatMap((c) => c.artifacts.map((a) => [a.id, { ...a, caseNumber: c.n }] as const))),
    [library],
  )
  const collection = useMemo(() => save.evidence.flatMap((id) => indexed.get(id) ?? []), [indexed, save.evidence])
  const visible = useMemo(() => {
    const clean = query.trim().toLowerCase()
    const list = collection.filter(
      (a) =>
        (caseFilter === 'all' || a.caseNumber === Number(caseFilter)) &&
        (!clean ||
          [a.title, a.by, a.provenance, appNames[a.app], ...(a.tags ?? [])].some((v) =>
            v?.toLowerCase().includes(clean),
          )),
    )
    if (sort === 'title') list.sort((a, b) => a.title.localeCompare(b.title))
    if (sort === 'source')
      list.sort((a, b) => appNames[a.app].localeCompare(appNames[b.app]) || a.title.localeCompare(b.title))
    if (sort === 'time') list.sort((a, b) => a.stamp.localeCompare(b.stamp, undefined, { numeric: true }))
    return list
  }, [collection, caseFilter, query, sort])
  const current = visible.find((a) => a.id === selected) ?? visible[0]
  const unpinned = save.seen
    .filter((id) => !save.evidence.includes(id))
    .flatMap((id) => indexed.get(id) ?? [])
    .filter((a) => accessible(a, save) && (!a.deleted || save.restored.includes(a.id)))
  const goTo = (id: string) => {
    setSelected(id)
    if (!visible.some((a) => a.id === id)) {
      setCaseFilter('all')
      setQuery('')
    }
  }
  const row = (a: Collected) => (
    <button
      type="button"
      className={`inv-record-row ${a.id === current?.id ? 'is-current' : ''}`}
      onClick={() => goTo(a.id)}
      key={a.id}
    >
      <Pin size={14} />
      <span>
        <strong>{a.title}</strong>
        <small>
          {appNames[a.app]} · Case {String(a.caseNumber).padStart(2, '0')}
        </small>
      </span>
      <ChevronRight size={14} />
    </button>
  )
  return (
    <div className="inv-root inv-board">
      <div className="inv-index-head">
        <div>
          <div className="inv-meta">
            <GitFork size={14} /> Personal workspace
          </div>
          <h2>Evidence board</h2>
        </div>
        <button type="button" className="inv-secondary" aria-expanded={picker} onClick={() => setPicker(!picker)}>
          <Plus size={15} /> Pin record
        </button>
      </div>
      <p className="inv-helper">
        {collection.length} pinned {collection.length === 1 ? 'record' : 'records'} · {save.links.length}{' '}
        {save.links.length === 1 ? 'connection' : 'connections'}
      </p>
      {picker && (
        <div className="inv-picker">
          <div className="inv-subtitle">
            <Pin size={14} />
            <h3>Recently inspected</h3>
            <button
              type="button"
              className="inv-icon"
              aria-label="Close pin picker"
              onClick={() => setPicker(false)}
            >
              <X size={14} />
            </button>
          </div>
          {unpinned.length ? (
            unpinned.map((a) => (
              <button
                type="button"
                className="inv-record-row"
                key={a.id}
                onClick={() => {
                  actions.pin(a.id)
                  goTo(a.id)
                }}
              >
                <Plus size={14} />
                <span>{a.title}</span>
              </button>
            ))
          ) : (
            <p className="inv-helper">Inspect an artifact in its application to add it here.</p>
          )}
        </div>
      )}
      {collection.length === 0 ? (
        <div className="inv-empty inv-board-empty">
          <FolderSearch size={32} />
          <h3>Your first clue goes here</h3>
          <p>Open a source record from an investigation lead, then select Pin evidence.</p>
          <button type="button" className="inv-secondary" onClick={() => openApp('casebook')}>
            Open casebook <ArrowRight size={15} />
          </button>
        </div>
      ) : (
        <>
          <div className="inv-board-tools">
            <label className="inv-search">
              <Search size={15} />
              <input
                aria-label="Filter evidence"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Find title, source or tag"
              />
            </label>
            <select aria-label="Filter by case" value={caseFilter} onChange={(e) => setCaseFilter(e.target.value)}>
              <option value="all">All cases</option>
              {library.map((c) => (
                <option key={c.n} value={c.n}>
                  Case {String(c.n).padStart(2, '0')}
                </option>
              ))}
            </select>
            <select aria-label="Sort evidence" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="pinned">Pin order</option>
              <option value="title">Title</option>
              <option value="source">Application</option>
              <option value="time">Recorded time</option>
            </select>
          </div>
          <div className="inv-filterbar" aria-label="Board views">
            {(
              [
                { id: 'map', label: 'Map', Icon: Network },
                { id: 'list', label: 'Records', Icon: List },
                { id: 'timeline', label: 'Timeline', Icon: Clock3 },
              ] as const
            ).map(({ id, label, Icon }) => (
              <button
                type="button"
                key={id}
                aria-pressed={mode === id}
                className={mode === id ? 'is-active' : ''}
                onClick={() => setMode(id)}
              >
                <Icon size={14} />
                {label}
              </button>
            ))}
          </div>
          {visible.length === 0 ? (
            <div className="inv-empty">
              <FileSearch size={23} />
              <p>No pinned records match your filters.</p>
              <button
                type="button"
                className="inv-quiet"
                onClick={() => {
                  setQuery('')
                  setCaseFilter('all')
                }}
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="inv-board-split">
              <section className="inv-board-surface" aria-label="Evidence records">
                {mode === 'map' ? (
                  <>
                    <Graph items={visible} links={save.links} active={current?.id ?? ''} onSelect={goTo} />
                    <p className="inv-helper">Select a record to inspect it or link it to related evidence.</p>
                    <label className="inv-field">
                      <span>Inspect a record</span>
                      <select
                        aria-label="Inspect a pinned record"
                        value={current?.id ?? ''}
                        onChange={(e) => goTo(e.target.value)}
                      >
                        {visible.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.title}
                          </option>
                        ))}
                      </select>
                    </label>
                  </>
                ) : mode === 'list' ? (
                  visible.map(row)
                ) : (
                  [...phases, 'Unplaced'].map((phase) => {
                    const records = visible.filter((a) => (save.placements[a.id] ?? 'Unplaced') === phase)
                    if (!records.length) return null
                    return (
                      <div className="inv-timeline-section" key={phase}>
                        <h4>{phase}</h4>
                        {records.map(row)}
                      </div>
                    )
                  })
                )}
              </section>
              {current && (
                <Inspector
                  key={current.id}
                  item={current}
                  collection={collection}
                  openApp={openApp}
                  onSelect={goTo}
                />
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}
