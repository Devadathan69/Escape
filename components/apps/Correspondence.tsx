import { useState } from 'react'
import { ChevronDown, CornerDownRight, Mail, MessageCircle, Paperclip, Send, UsersRound } from 'lucide-react'
import { actions, useGame } from '../../stores/game'
import { mailFolder, matches, relatedRecords, type DeskRecord } from './records'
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

const folders = ['Inbox', 'Sent', 'Drafts', 'Archive', 'Trash']
const subject = (r: DeskRecord) =>
  r.title
    .replace(/^(?:(?:re|fwd?)\s*:\s*)+/i, '')
    .trim()
    .toLowerCase()

function MailBody({
  record: r,
  records,
  chapter,
  openApp,
}: Pick<WorkspaceProps, 'records' | 'chapter' | 'openApp'> & { record: DeskRecord }) {
  const [headers, setHeaders] = useState(false)
  const [thread, setThread] = useState(false)
  const siblings = records.filter((t) => t.app === 'mail' && t.id !== r.id && subject(t) === subject(r))
  const neighbours = relatedRecords(r, chapter)
  const references = r.id.endsWith('-mail-offline')
    ? records.filter((t) => t.id.endsWith('-desk-hours'))
    : records.filter(
        (t) =>
          neighbours.includes(t.id) &&
          t.app !== 'mail' &&
          (r.body.includes(t.id) || r.body.toLowerCase().includes(t.title.toLowerCase())),
      )
  return (
    <article className="nxv-sheet nxv-mail-sheet">
      <RecordHeader record={r} eyebrow={`${mailFolder(r)} / correspondence`} />
      <div className="nxv-mail-lines">
        <button className="nxv-muted-button" onClick={() => setHeaders(!headers)} aria-expanded={headers}>
          Filing headers <ChevronDown size={13} />
        </button>
        {siblings.length > 0 && (
          <button className="nxv-muted-button" onClick={() => setThread(!thread)} aria-expanded={thread}>
            <CornerDownRight size={13} /> {thread ? 'Hide thread' : `Thread · ${siblings.length + 1}`}
          </button>
        )}
      </div>
      {headers && <Metadata record={r} />}
      <BodyText text={r.body} />
      {r.detail && <div className="nxv-caption">{r.detail}</div>}
      {references.map((t) => (
        <RelatedLink key={t.id} onClick={() => openApp(t.app, t.id)}>
          <Paperclip size={14} />
          {t.title}
        </RelatedLink>
      ))}
      {thread && (
        <div className="nxv-editions">
          {siblings.map((t) => (
            <section key={t.id}>
              <small>
                {t.by} · {t.stamp}
              </small>
              <BodyText text={t.body} />
              <RelatedLink onClick={() => openApp('mail', t.id)}>Open threaded record</RelatedLink>
            </section>
          ))}
        </div>
      )}
      <EvidenceTools record={r} openApp={openApp} />
    </article>
  )
}

export function Mailbox({ records, chapter, focusId, openApp }: WorkspaceProps) {
  const mails = records.filter((r) => r.app === 'mail' || r.kind === 'mail')
  const [folder, setFolder] = useState(() => {
    const f = mails.find((r) => r.id === focusId)
    return f ? mailFolder(f) : 'Inbox'
  })
  const [query, setQuery] = useState('')
  const list = mails.filter((r) => (query || mailFolder(r) === folder) && matches(r, query))
  const { record, select, showDocument, back } = useSelected(list, focusId)
  return (
    <>
      <div className="nxv-toolbar">
        <div className="nxv-toolbar-id">
          <Mail size={15} />
          <b>Mail spool</b>
        </div>
        <SearchBox value={query} setValue={setQuery} label="Search all mail" />
      </div>
      <div className="nxv-folder-tabs" aria-label="Mailboxes">
        {folders.map((f) => (
          <button
            key={f}
            aria-pressed={folder === f && !query}
            onClick={() => {
              setFolder(f)
              setQuery('')
              back()
            }}
          >
            {f}
            <small>{mails.filter((r) => mailFolder(r) === f).length}</small>
          </button>
        ))}
      </div>
      <TwoPane
        showDocument={showDocument}
        back={back}
        nav={
          <>
            <div className="nxv-list-heading">
              <span>{query ? 'Search results' : folder}</span>
              <span>{list.length} found</span>
            </div>
            <RecordList records={list} selected={record?.id} select={select} />
          </>
        }
      >
        {record ? (
          <MailBody key={record.id} record={record} records={records} chapter={chapter} openApp={openApp} />
        ) : (
          <Empty title="No messages in this view" />
        )}
      </TwoPane>
    </>
  )
}

const voiceNotes: [RegExp, string][] = [
  [/\bAnu\b/i, 'I can tell you what I remember. For the date I would rather look at what we kept at the time.'],
  [
    /\bNikhil\b/i,
    'Keep the first object and the person who made it on the same index card. Otherwise a copy can quietly turn into a witness.',
  ],
  [
    /Biju|Blue Spool/i,
    'A transfer receipt tells you where the record went. It cannot tell you what happened inside the room.',
  ],
  [
    /Fathima/i,
    'I need to be able to walk another reporter from this line back to its first witness. Leave that trail intact.',
  ],
  [
    /Meera|Nair/i,
    'Preserve the volunteer’s correction beside the first reading. That lets the next reader see what changed.',
  ],
  [
    /Menon|Lekha|executive/i,
    'The office stands by the wording issued to its named recipients. Enquiries about earlier editions belong with the records desk.',
  ],
  [/ORION/i, 'This account can be traced to its inputs. A missing input leaves the question open.'],
]

function ChatBody({
  record: r,
  openApp,
  chapter,
  records,
}: { record: DeskRecord } & Pick<WorkspaceProps, 'openApp' | 'chapter' | 'records'>) {
  const [local, setLocal] = useState('')
  const saved = useGame((s) => s.save.replies[r.id])
  const pinned = useGame((s) => s.save.evidence)
  const sent = r.reference ? local : saved
  const messages = r.body.split(/\n+/).filter(Boolean)
  const actor = r.by.split(/[·,;&]/)[0].trim() || 'Desk operator'
  const peers = relatedRecords(r, chapter)
  const corroborator = records.find((a) => peers.includes(a.id) && pinned.includes(a.id))
  const quotation =
    voiceNotes.find(([who]) => who.test(r.by))?.[1] ??
    'I have left the wording as it appeared on the desk copy. My later recollection would be another account.'
  const response =
    sent === 'Check the source label'
      ? `Look at the filing mark. It reads “${r.by}”, ${r.stamp}. ${quotation}`
      : sent === 'Compare my pinned source' && corroborator
        ? `You have “${corroborator.title}”. Its source label names ${corroborator.by}. Read that account beside this one, especially where the wording differs.`
        : quotation
  const choices = [
    'Check the source label',
    corroborator ? 'Compare my pinned source' : 'Keep the original wording',
  ]
  return (
    <article className="nxv-sheet nxv-chat-sheet">
      <RecordHeader record={r} eyebrow="Recovered conversation" />
      <div className="nxv-chat-log">
        {messages.map((part, i) => {
          const parsed = part.match(/^([^:]{2,35}):\s+([\s\S]+)$/)
          return (
            <div key={i} className={'nxv-bubble ' + (i % 2 === 1 ? 'alternate' : '')}>
              <small>{parsed?.[1] ?? (i === 0 ? actor : 'Transcript')}</small>
              <p>{parsed?.[2] ?? part}</p>
            </div>
          )
        })}
      </div>
      {r.detail && <div className="nxv-caption">{r.detail}</div>}
      <EvidenceTools record={r} openApp={openApp} />
      <div className="nxv-script">
        <div className="nxv-eyebrow">Desk annotation channel</div>
        {sent && (
          <>
            <div className="nxv-bubble outgoing">
              <small>You</small>
              <p>{sent}</p>
            </div>
            <div className="nxv-bubble">
              <small>{actor} · filed reply</small>
              <p>{response}</p>
            </div>
          </>
        )}
        <div className="nxv-script-options">
          {choices.map((choice) => (
            <button
              key={choice}
              onClick={() => (r.reference ? setLocal(choice) : actions.recordReply(r.id, choice))}
              aria-pressed={sent === choice}
            >
              <Send size={12} />
              {choice}
            </button>
          ))}
        </div>
      </div>
    </article>
  )
}

export function Messenger({ records, chapter, focusId, openApp }: WorkspaceProps) {
  const [query, setQuery] = useState('')
  const list = records.filter((r) => (r.app === 'chat' || r.kind === 'chat') && matches(r, query))
  const [contact, setContact] = useState('All')
  const contacts = [...new Set(list.map((r) => r.by))]
  const shown = list.filter((r) => contact === 'All' || r.by === contact)
  const { record, select, showDocument, back } = useSelected(shown, focusId)
  return (
    <>
      <div className="nxv-toolbar">
        <div className="nxv-toolbar-id">
          <MessageCircle size={15} />
          <b>Messages</b>
        </div>
        <SearchBox value={query} setValue={setQuery} label="Find in conversations" />
      </div>
      <TwoPane
        showDocument={showDocument}
        back={back}
        nav={
          <>
            <label className="nxv-control-label">
              <UsersRound size={14} /> Channel
              <select value={contact} onChange={(e) => setContact(e.target.value)}>
                <option value="All">All participants</option>
                {contacts.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <RecordList records={shown} selected={record?.id} select={select} sub={(r) => r.folder ?? r.by} />
          </>
        }
      >
        {record ? (
          <ChatBody key={record.id} record={record} records={records} chapter={chapter} openApp={openApp} />
        ) : (
          <Empty title="No matching conversations" />
        )}
      </TwoPane>
    </>
  )
}
