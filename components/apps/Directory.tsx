import { useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, CalendarDays, Clock3, Globe, Search } from 'lucide-react'
import { evidenceUrl, matches, type DeskRecord } from './records'
import {
  BodyText,
  Empty,
  EvidenceTools,
  Reader,
  RecordHeader,
  RecordList,
  SearchBox,
  TwoPane,
  useSelected,
  type WorkspaceProps,
} from './Reader'

export function Browser({ records, focusId, openApp }: WorkspaceProps) {
  const pages = records.filter((r) => r.app === 'browser' || r.kind === 'web')
  const [history, setHistory] = useState<string[]>([focusId ?? 'index'])
  const [at, setAt] = useState(0)
  const [address, setAddress] = useState('')
  const [query, setQuery] = useState('')
  const [edition, setEdition] = useState(-1)
  const [mobileDoc, setMobileDoc] = useState(!!focusId)
  const record = pages.find((r) => r.id === history[at])
  const navigate = (id: string) => {
    setHistory(history.slice(0, at + 1).concat(id))
    setAt(at + 1)
    setAddress('')
    setEdition(-1)
    setMobileDoc(id !== 'index')
  }
  const go = (dir: number) => {
    setAt(at + dir)
    setAddress('')
    setEdition(-1)
    setMobileDoc(history[at + dir] !== 'index')
  }
  const search = (event: FormEvent) => {
    event.preventDefault()
    const text = address
      .trim()
      .replace(/^(?:https?|nexus):\/\//i, '')
      .replace(/\/$/, '')
    if (!text) return
    const found = pages.find((r) =>
      [evidenceUrl(r), evidenceUrl(r).split('/')[0], r.title, r.id].some(
        (s) => s.toLowerCase() === text.toLowerCase(),
      ),
    )
    setQuery(found ? '' : text)
    navigate(found?.id ?? 'index')
  }
  const list = pages.filter((r) => matches(r, query) || evidenceUrl(r).includes(query.toLowerCase()))
  return (
    <>
      <form className="nxv-toolbar nxv-browser-bar" onSubmit={search}>
        <button aria-label="Previous page" disabled={!at} type="button" onClick={() => go(-1)}>
          <ArrowLeft size={14} />
        </button>
        <button aria-label="Next page" disabled={at === history.length - 1} type="button" onClick={() => go(1)}>
          <ArrowRight size={14} />
        </button>
        <button
          aria-label="Internal website index"
          type="button"
          onClick={() => {
            setQuery('')
            navigate('index')
          }}
        >
          <Globe size={15} />
        </button>
        <label className="nxv-address">
          <span>nexus://</span>
          <input
            aria-label="Fictional address or search"
            placeholder={record ? evidenceUrl(record) : 'index.gh / Search internal sites'}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </label>
        <button type="submit" aria-label="Open address or search">
          <Search size={14} />
        </button>
      </form>
      <TwoPane
        showDocument={mobileDoc}
        back={() => setMobileDoc(false)}
        nav={
          <>
            <div className="nxv-list-heading">
              <span>Internal sites</span>
              <span>{list.length}</span>
            </div>
            <SearchBox value={query} setValue={setQuery} label="Filter site index" />
            <RecordList
              records={list}
              selected={record?.id}
              select={navigate}
              sub={(r) => evidenceUrl(r).split('/')[0]}
            />
          </>
        }
      >
        {record ? (
          <article className="nxv-sheet nxv-web-page">
            <div className="nxv-web-mast">
              <Globe size={16} />
              {evidenceUrl(record).split('/')[0]}
            </div>
            <RecordHeader record={record} eyebrow={record.folder ?? 'Internal publication'} />
            {record.versions?.length ? (
              <label className="nxv-control-label">
                Site edition
                <select value={edition} onChange={(e) => setEdition(+e.target.value)}>
                  <option value={-1}>Current publication</option>
                  {record.versions.map((_, i) => (
                    <option key={i} value={i}>
                      Archived edition {i + 1}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
            <BodyText text={edition < 0 ? record.body : (record.versions?.[edition] ?? record.body)} />
            {record.detail && <div className="nxv-caption">{record.detail}</div>}
            <EvidenceTools record={record} openApp={openApp} />
          </article>
        ) : (
          <div className="nxv-sheet">
            <div className="nxv-web-mast">
              <Globe size={16} />
              GREYHAVEN INTRANET
            </div>
            <div className="nxv-record-head">
              <div className="nxv-eyebrow">Offline directory</div>
              <h2>{query ? 'Search results' : 'Reading room index'}</h2>
              <p>Consult the city, research and corporate publications filed with this device.</p>
            </div>
            <div className="nxv-web-index">
              {list.map((r) => (
                <button key={r.id} onClick={() => navigate(r.id)}>
                  <small>{r.folder ?? 'Case record'}</small>
                  <strong>{r.title}</strong>
                  <span>{evidenceUrl(r)}</span>
                </button>
              ))}
              {!list.length && (
                <Empty title="No matching internal pages">Search a name, title or phrase from the case.</Empty>
              )}
            </div>
          </div>
        )}
      </TwoPane>
    </>
  )
}

const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]
function dayOf(stamp: string) {
  const iso = stamp.match(/\b(\d{4})-(\d\d)-(\d\d)\b/)
  if (iso) return { day: +iso[3], month: +iso[2] - 1, year: +iso[1] }
  const common = stamp.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3,9})(?:\s+(\d{4}))?/)
  if (!common) return null
  const month = months.findIndex((m) => m.toLowerCase().startsWith(common[2].toLowerCase()))
  return month < 0 ? null : { day: +common[1], month, year: common[3] ? +common[3] : 0 }
}

function conversion(record: DeskRecord, offset: number) {
  const match = record.stamp.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/)
  if (!match) return ''
  const minutes = Number(match[1]) * 60 + Number(match[2]) + offset * 60
  const wrapped = (minutes + 1440) % 1440
  return `${String(Math.floor(wrapped / 60)).padStart(2, '0')}:${String(wrapped % 60).padStart(2, '0')}${minutes < 0 ? ' (previous day)' : minutes >= 1440 ? ' (next day)' : ''}`
}

export function Calendar({ records, focusId, openApp }: WorkspaceProps) {
  const events = records.filter((r) => r.app === 'calendar' || r.kind === 'calendar')
  const initial = dayOf((events.find((r) => r.id === focusId) ?? events[0])?.stamp ?? '') ?? {
    month: 9,
    day: 0,
    year: 0,
  }
  const [month, setMonth] = useState(initial.month)
  const [day, setDay] = useState(0)
  const [offset, setOffset] = useState(0)
  const [query, setQuery] = useState('')
  const list = events.filter((r) => {
    const date = dayOf(r.stamp)
    return (
      matches(r, query) &&
      (!day || (date?.day === day && date.month === month) || (!date && /every|recurring/i.test(r.stamp)))
    )
  })
  const { record, select, showDocument, back } = useSelected(list, focusId)
  const count = new Date(Date.UTC(initial.year || 2000, month + 1, 0)).getUTCDate()
  return (
    <>
      <div className="nxv-toolbar">
        <div className="nxv-toolbar-id">
          <CalendarDays size={15} />
          <b>Schedule</b>
        </div>
        <SearchBox value={query} setValue={setQuery} label="Find appointments" />
      </div>
      <TwoPane
        showDocument={showDocument}
        back={back}
        nav={
          <>
            <div className="nxv-month">
              <button
                aria-label="Previous month"
                onClick={() => {
                  setMonth((month + 11) % 12)
                  setDay(0)
                }}
              >
                <ArrowLeft size={13} />
              </button>
              <b>
                {months[month]}
                {initial.year ? ` ${initial.year}` : ''}
              </b>
              <button
                aria-label="Next month"
                onClick={() => {
                  setMonth((month + 1) % 12)
                  setDay(0)
                }}
              >
                <ArrowRight size={13} />
              </button>
            </div>
            <div className="nxv-days">
              {Array.from({ length: count }, (_, i) => i + 1).map((d) => {
                const has = events.some((r) => {
                  const p = dayOf(r.stamp)
                  return p?.day === d && p.month === month
                })
                return (
                  <button
                    key={d}
                    aria-label={`${months[month]} ${d}${has ? ', events filed' : ''}`}
                    aria-pressed={day === d}
                    className={has ? 'has-event' : ''}
                    onClick={() => setDay(day === d ? 0 : d)}
                  >
                    {d}
                  </button>
                )
              })}
            </div>
            <button className="nxv-toggle" onClick={() => setDay(0)} aria-pressed={!day}>
              All filed appointments
            </button>
            <RecordList records={list} selected={record?.id} select={select} sub={(r) => r.stamp} />
          </>
        }
      >
        {record ? (
          <Reader
            key={record.id}
            record={record}
            openApp={openApp}
            extra={
              conversion(record, offset) ? (
                <div className="nxv-clock-tool">
                  <label>
                    <Clock3 size={14} /> Compare clocks
                    <select
                      aria-label="Offset from the filed clock"
                      value={offset}
                      onChange={(e) => setOffset(+e.target.value)}
                    >
                      {Array.from({ length: 25 }, (_, i) => i - 12).map((n) => (
                        <option value={n} key={n}>
                          {n === 0 ? 'As filed' : `${n > 0 ? '+' : ''}${n} h from filed time`}
                        </option>
                      ))}
                    </select>
                  </label>
                  <b>{conversion(record, offset)}</b>
                  <small>Apply the difference documented by the source.</small>
                </div>
              ) : null
            }
          />
        ) : (
          <Empty title="No appointments on this date" />
        )}
      </TwoPane>
    </>
  )
}
