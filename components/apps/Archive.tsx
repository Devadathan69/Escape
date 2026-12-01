import { useState } from 'react'
import { Archive as ArchiveIcon, ArrowUpRight, ClipboardList, Columns2, Fingerprint, ScanLine } from 'lucide-react'
import { actions, useGame } from '../../stores/game'
import { matches, relatedRecords, type DeskRecord } from './records'
import {
  BodyText,
  Empty,
  EvidenceTools,
  Metadata,
  RecordHeader,
  RecordList,
  RelatedLink,
  SearchBox,
  TwoPane,
  useSelected,
  type WorkspaceProps,
} from './Reader'

function differences(first: string, second: string) {
  const words = (s: string) => new Set(s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])
  const a = words(first),
    b = words(second)
  return { left: [...a].filter((w) => !b.has(w)), right: [...b].filter((w) => !a.has(w)) }
}

function ArchiveSheet({
  record: r,
  records,
  chapter,
  openApp,
}: Pick<WorkspaceProps, 'records' | 'chapter' | 'openApp'> & { record: DeskRecord }) {
  const [edition, setEdition] = useState(-1)
  const [other, setOther] = useState(r.versions?.length ? 'edition:0' : '')
  const [metadata, setMetadata] = useState(false)
  const [key, setKey] = useState('')
  const [sealMessage, setSealMessage] = useState('')
  const completed = useGame((s) => s.save.completed)
  const originals = [
    { key: 'edition:-1', label: 'Filed text', body: r.body },
    ...(r.versions ?? []).map((body, i) => ({ key: `edition:${i}`, label: `Edition ${i + 1}`, body })),
  ]
  const choices = [
    ...originals,
    ...records
      .filter((a) => a.id !== r.id && (a.app === 'archive' || a.versions?.length))
      .map((a) => ({ key: a.id, label: a.title, body: a.body })),
  ]
  const left = originals.find((a) => a.key === `edition:${edition}`) ?? originals[0]
  const right = choices.find((a) => a.key === other)
  const change = right ? differences(left.body, right.body) : null
  const tasks = chapter.puzzles.filter((p) => p.sources.includes(r.id))
  const seal = tasks.find((p) => p.app === 'archive' && p.mode === 'text' && /sealed wrapper/i.test(r.title))
  return (
    <article className="nxv-sheet">
      <RecordHeader record={r} eyebrow="Archive / accession record" />
      <div className="nxv-archive-toolbar">
        <label>
          Revision
          <select
            aria-label="Select archive revision"
            value={edition}
            onChange={(e) => {
              setEdition(+e.target.value)
              if (other === `edition:${e.target.value}`) setOther('')
            }}
          >
            <option value={-1}>Filed text</option>
            {r.versions?.map((_, i) => (
              <option key={i} value={i}>
                Edition {i + 1}
              </option>
            ))}
          </select>
        </label>
        <label>
          <Columns2 size={13} /> Compare to
          <select aria-label="Compare archive source" value={other} onChange={(e) => setOther(e.target.value)}>
            <option value="">Single source</option>
            {choices
              .filter((a) => a.key !== left.key)
              .map((a) => (
                <option key={a.key} value={a.key}>
                  {a.label}
                </option>
              ))}
          </select>
        </label>
      </div>
      <div className={`nxv-archive-papers ${right ? 'double' : ''}`}>
        <section>
          <small>{left.label}</small>
          <BodyText text={left.body} />
        </section>
        {right && (
          <section>
            <small>{right.label}</small>
            <BodyText text={right.body} />
          </section>
        )}
      </div>
      {change && (
        <details className="nxv-details">
          <summary>Distinct terms</summary>
          <p>
            <b>Left only</b> {change.left.join(' · ') || 'None'}
          </p>
          <p>
            <b>Right only</b> {change.right.join(' · ') || 'None'}
          </p>
        </details>
      )}
      {r.detail && <div className="nxv-caption">{r.detail}</div>}
      <button className="nxv-muted-button" onClick={() => setMetadata(!metadata)} aria-expanded={metadata}>
        <Fingerprint size={14} /> Inspect provenance
      </button>
      {metadata && <Metadata record={r} />}
      <EvidenceTools record={r} openApp={openApp} />
      {seal &&
        (completed.includes(seal.id) ? (
          <div className="nxv-caption">
            <b>Folio unsealed</b>
            {records
              .filter((a) => a.gate === seal.id && a.app === 'archive')
              .map((a) => (
                <RelatedLink key={a.id} onClick={() => openApp(a.app, a.id)}>
                  {a.title}
                </RelatedLink>
              ))}
          </div>
        ) : (
          <form
            className="nxv-seal-form"
            onSubmit={(e) => {
              e.preventDefault()
              setSealMessage(actions.submit(seal.id, [key]).message)
            }}
          >
            <label>
              Wrapper index key
              <input
                aria-label="Wrapper index key"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                maxLength={20}
                autoComplete="off"
                inputMode="numeric"
                placeholder="DDMMYYYY"
              />
            </label>
            <button className="nxv-primary" type="submit">
              Unseal folio
            </button>
            {sealMessage && <p role="status">{sealMessage}</p>}
          </form>
        ))}
      {tasks
        .filter((p) => p.app === 'archive')
        .slice(0, 1)
        .map((p) => (
          <RelatedLink key={p.id} onClick={() => openApp('casebook', p.id)}>
            <ClipboardList size={14} />
            {p.title}
          </RelatedLink>
        ))}
    </article>
  )
}

export function Archive({ records, chapter, focusId, openApp }: WorkspaceProps) {
  const [query, setQuery] = useState('')
  const list = records.filter(
    (r) => (r.app === 'archive' || r.kind === 'archive' || !!r.versions?.length) && matches(r, query),
  )
  const { record, select, showDocument, back } = useSelected(list, focusId)
  return (
    <>
      <div className="nxv-toolbar">
        <div className="nxv-toolbar-id">
          <ArchiveIcon size={15} />
          <b>Revision archive</b>
        </div>
        <SearchBox value={query} setValue={setQuery} label="Find editions" />
      </div>
      <TwoPane
        showDocument={showDocument}
        back={back}
        nav={
          <>
            <div className="nxv-list-heading">Accession list</div>
            <RecordList
              records={list}
              selected={record?.id}
              select={select}
              sub={(r) => (r.versions?.length ? `${r.versions.length} preserved editions` : r.by)}
            />
          </>
        }
      >
        {record ? (
          <ArchiveSheet key={record.id} record={record} records={records} chapter={chapter} openApp={openApp} />
        ) : (
          <Empty title="No matching accessions" />
        )}
      </TwoPane>
    </>
  )
}

function OrionSheet({
  record: r,
  records,
  chapter,
  openApp,
}: Pick<WorkspaceProps, 'records' | 'chapter' | 'openApp'> & { record: DeskRecord }) {
  const pinned = useGame((s) => s.save.evidence)
  const completed = useGame((s) => s.save.completed)
  const [tab, setTab] = useState<'source' | 'comparison' | 'instructions'>('source')
  const [other, setOther] = useState('')
  const related = relatedRecords(r, chapter)
  const relatedAvailable = records.filter((a) => related.includes(a.id))
  const compare = records.find((a) => a.id === other)
  const tasks = chapter.puzzles.filter((p) => p.sources.includes(r.id))
  const choices = records.filter((a) => a.id !== r.id && !a.reference)
  const gathered = relatedAvailable.filter((a) => pinned.includes(a.id)).length
  const matchingScore = /confidence/i.test(r.title) ? r.body.match(/\bscores?\s+(\d+(?:\.\d+)?)/i)?.[1] : undefined
  return (
    <article className="nxv-sheet nxv-orion-sheet">
      <RecordHeader record={r} eyebrow="ORION / reconstruction bench" />
      <div className="nxv-tabs">
        {(['source', 'comparison', 'instructions'] as const).map((t) => (
          <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)}>
            {t === 'source' ? 'Source record' : t === 'comparison' ? 'Compare witnesses' : 'Review tasks'}
          </button>
        ))}
      </div>
      {tab === 'source' ? (
        <>
          {matchingScore && (
            <div className="nxv-coverage">
              <label htmlFor={`score-${r.id}`}>Recorded model score · {matchingScore}</label>
              <meter id={`score-${r.id}`} min={0} max={100} value={Number(matchingScore)} />
              <small>Instrument channel · matching terms</small>
            </div>
          )}
          <BodyText text={r.body} />
          {r.detail && <div className="nxv-caption">{r.detail}</div>}
          {r.versions?.map((v, i) => (
            <div className="nxv-caption" key={i}>
              <small>Preserved version {i + 1}</small>
              <BodyText text={v} />
            </div>
          ))}
        </>
      ) : tab === 'comparison' ? (
        <>
          <label className="nxv-control-label">
            Second source
            <select value={other} onChange={(e) => setOther(e.target.value)}>
              <option value="">Choose a witness</option>
              {choices.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.title}
                </option>
              ))}
            </select>
          </label>
          <div className="nxv-archive-papers double">
            <section>
              <small>{r.by}</small>
              <BodyText text={r.body} />
            </section>
            {compare && (
              <section>
                <small>{compare.by}</small>
                <BodyText text={compare.body} />
                {compare.detail && <p>{compare.detail}</p>}
              </section>
            )}
          </div>
          <div className="nxv-coverage">
            <label htmlFor={`coverage-${r.id}`}>
              Related source coverage · {gathered}/{relatedAvailable.length} pinned
            </label>
            <progress id={`coverage-${r.id}`} value={gathered} max={relatedAvailable.length || 1} />
            <small>Counts filed sources. Independence must be established in the casebook.</small>
          </div>
        </>
      ) : (
        <div className="nxv-editions">
          {tasks.length ? (
            tasks.map((p) => (
              <section key={p.id}>
                <small>{completed.includes(p.id) ? 'Filed finding' : 'Research task'}</small>
                <BodyText text={p.prompt} />
                <RelatedLink onClick={() => openApp('casebook', p.id)}>{p.title}</RelatedLink>
              </section>
            ))
          ) : (
            <p>Use the source and comparison views to examine this record.</p>
          )}
        </div>
      )}
      <EvidenceTools record={r} openApp={openApp} />
    </article>
  )
}

export function Orion({ chapter, records, focusId, openApp }: WorkspaceProps) {
  const [query, setQuery] = useState('')
  const all = records.filter((r) => !r.reference)
  const filed = all.filter((r) => r.app === 'orion')
  const list = (filed.length ? filed : all.filter((r) => r.app === 'archive' || r.app === 'files')).filter((r) =>
    matches(r, query),
  )
  const { record, select, showDocument, back } = useSelected(list, focusId)
  if (chapter.n < 5 && !filed.length)
    return (
      <div className="nxv-sheet">
        <Empty title="Research volume offline">The device does not contain an ORION workspace.</Empty>
        <RelatedLink onClick={() => openApp('casebook')}>Return to the current case</RelatedLink>
      </div>
    )
  return (
    <>
      <div className="nxv-toolbar nxv-orion-bar">
        <div className="nxv-toolbar-id">
          <ScanLine size={15} />
          <b>ORION reconstruction</b>
        </div>
        <SearchBox value={query} setValue={setQuery} label="Find source models" />
      </div>
      <TwoPane
        showDocument={showDocument}
        back={back}
        nav={
          <>
            <div className="nxv-list-heading">Model records</div>
            <RecordList records={list} selected={record?.id} select={select} />
            {chapter.n === 12 && (
              <div className="nxv-pad">
                <button className="nxv-muted-button" onClick={() => openApp('casebook', 'c12p11')}>
                  Decision interface <ArrowUpRight size={13} />
                </button>
              </div>
            )}
          </>
        }
      >
        {record ? (
          <OrionSheet key={record.id} record={record} records={all} chapter={chapter} openApp={openApp} />
        ) : (
          <Empty title="No records in this view" />
        )}
      </TwoPane>
    </>
  )
}
