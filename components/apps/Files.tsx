import { useState } from 'react'
import {
  Archive,
  ArrowUp,
  ChevronRight,
  Eye,
  EyeOff,
  Folder,
  Folders,
  List,
  LockKeyhole,
  RotateCcw,
  Trash2,
} from 'lucide-react'
import { useGame } from '../../stores/game'
import { canRead, matches, recordPath, type DeskRecord } from './records'
import {
  Empty,
  Reader,
  RecordList,
  RelatedLink,
  SearchBox,
  TwoPane,
  useSelected,
  type WorkspaceProps,
} from './Reader'

export default function Files({ app, records, focusId, openApp }: WorkspaceProps) {
  const bin = app === 'bin'
  const [query, setQuery] = useState('')
  const [hidden, setHidden] = useState(false)
  const [mode, setMode] = useState<'all' | 'folders'>('all')
  const [path, setPath] = useState<string[]>([])
  const [sort, setSort] = useState('title')
  const [binView, setBinView] = useState<'deleted' | 'restored'>('deleted')
  const completed = useGame((s) => s.save.completed)
  const restored = useGame((s) => s.save.restored)
  const candidates = records.filter((r) =>
    bin
      ? (r.deleted || r.app === 'bin') &&
        (r.id === focusId || restored.includes(r.id) === (binView === 'restored'))
      : (!r.deleted || restored.includes(r.id)) && (hidden || !r.hidden),
  )
  const root = candidates.filter((r) => matches(r, query))
  const beneath = (r: DeskRecord) => path.every((part, i) => recordPath(r)[i] === part)
  const inFolder = mode === 'folders' && !query && !bin
  const dirs = inFolder
    ? [
        ...new Set(
          root
            .filter(beneath)
            .map((r) => recordPath(r)[path.length])
            .filter(Boolean),
        ),
      ].sort()
    : []
  const list = root
    .filter((r) => !inFolder || (beneath(r) && recordPath(r).length === path.length))
    .sort((a, b) =>
      sort === 'newest'
        ? b.stamp.localeCompare(a.stamp, undefined, { numeric: true })
        : sort === 'creator'
          ? a.by.localeCompare(b.by)
          : a.title.localeCompare(b.title),
    )
  const { record, requestedId, select, showDocument, back } = useSelected(list, focusId)
  const focus = records.find((r) => r.id === focusId)
  const hiddenTarget = !!focus?.hidden && requestedId === focusId && !hidden && !bin
  const locked = record && !canRead(record, completed)
  return (
    <>
      <div className="nxv-toolbar">
        <div className="nxv-toolbar-id">
          {bin ? <Trash2 size={15} /> : <Folders size={15} />}
          <b>{bin ? 'Recovery volume' : 'Device volume'}</b>
        </div>
        <SearchBox value={query} setValue={setQuery} label={bin ? 'Search discarded records' : 'Search drive'} />
      </div>
      <TwoPane
        showDocument={showDocument}
        back={back}
        nav={
          <>
            {bin ? (
              <div className="nxv-segment">
                <button onClick={() => setBinView('deleted')} aria-pressed={binView === 'deleted'}>
                  Discarded
                </button>
                <button aria-pressed={binView === 'restored'} onClick={() => setBinView('restored')}>
                  Restored
                </button>
              </div>
            ) : (
              <>
                <div className="nxv-segment">
                  <button onClick={() => setMode('all')} aria-pressed={mode === 'all'}>
                    <List size={13} /> All files
                  </button>
                  <button onClick={() => setMode('folders')} aria-pressed={mode === 'folders'}>
                    <Folders size={13} /> Folders
                  </button>
                </div>
                <button
                  data-testid="show-hidden-files"
                  className="nxv-toggle"
                  aria-pressed={hidden}
                  onClick={() => setHidden(!hidden)}
                >
                  {hidden ? <Eye size={14} /> : <EyeOff size={14} />}{' '}
                  {hidden ? 'Hide hidden files' : 'Show hidden files'}
                </button>
              </>
            )}
            <div className="nxv-list-heading">
              <span>{bin ? 'Recovery index' : 'File index'}</span>
              <select aria-label="Sort files" value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="title">Name</option>
                <option value="creator">Creator</option>
                <option value="newest">Stamp ↓</option>
              </select>
            </div>
            {inFolder && (
              <div className="nxv-folder-nav">
                <div className="nxv-path">/{path.join('/') || 'device'}</div>
                {path.length > 0 && (
                  <button onClick={() => setPath(path.slice(0, -1))}>
                    <ArrowUp size={13} /> Parent folder
                  </button>
                )}
                {dirs.map((dir) => (
                  <button onClick={() => setPath([...path, dir])} key={dir}>
                    <Folder size={15} />
                    {dir}
                    <ChevronRight size={12} />
                  </button>
                ))}
              </div>
            )}
            {list.length > 0 && (
              <RecordList
                records={list}
                selected={record?.id}
                select={select}
                sub={(r) =>
                  canRead(r, completed) ? (r.hidden ? 'Hidden · ' : '') + recordPath(r).join('/') : 'Sealed record'
                }
              />
            )}
            {!list.length && !dirs.length && (
              <p className="nxv-muted nxv-pad">
                {bin ? 'This section contains no records.' : 'No records match this location.'}
              </p>
            )}
          </>
        }
      >
        {hiddenTarget ? (
          <div className="nxv-sheet">
            <Empty title="Hidden directory">
              <span>The working copy marks this location as hidden.</span>
            </Empty>
            <button
              className="nxv-primary"
              onClick={() => {
                setHidden(true)
                select(focus!.id)
              }}
            >
              <Eye size={14} /> Reveal directory
            </button>
          </div>
        ) : locked ? (
          <div className="nxv-sheet">
            <Empty title="Sealed record">
              <span>{record.title} opens when its access condition is met.</span>
            </Empty>
            <RelatedLink onClick={() => openApp('casebook', record.gate)}>
              <LockKeyhole size={14} /> Review access condition
            </RelatedLink>
          </div>
        ) : record ? (
          <Reader
            key={record.id}
            record={record}
            openApp={openApp}
            extra={
              <>
                {record.app !== 'files' && record.app !== 'bin' && (
                  <RelatedLink onClick={() => openApp(record.app, record.id)}>
                    <Archive size={14} /> Open original source
                  </RelatedLink>
                )}
                {bin && restored.includes(record.id) && (
                  <div className="nxv-caption">
                    <RotateCcw size={13} /> Returned to /{recordPath(record).join('/')}
                  </div>
                )}
              </>
            }
          />
        ) : (
          <Empty title={inFolder ? 'Choose a folder or record' : 'No record selected'} />
        )}
      </TwoPane>
    </>
  )
}
