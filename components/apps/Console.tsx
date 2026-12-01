import { useRef, useState, type FormEvent } from 'react'
import { TerminalSquare } from 'lucide-react'
import { actions, useGame } from '../../stores/game'
import { runTerminal } from '../../lib/terminal'
import { EvidenceTools, RecordHeader, type WorkspaceProps } from './Reader'

export default function Console({ records, chapter, focusId, openApp }: WorkspaceProps) {
  const completed = useGame((s) => s.save.completed),
    restored = useGame((s) => s.save.restored),
    evidence = useGame((s) => s.save.evidence)
  const terminalRecords = records.filter((r) => r.app === 'terminal')
  const focus = records.find((r) => r.id === focusId)
  const [active, setActive] = useState(focus ?? terminalRecords[0])
  const [input, setInput] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [previous, setPrevious] = useState(0)
  const [cwd, setCwd] = useState('/')
  const [logs, setLogs] = useState<{ prompt: string; out: string }[]>([])
  const pane = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const run = (value: string) => {
    if (!value.trim()) return
    const result = runTerminal(value, { records, chapter: chapter.n, history, cwd, completed, restored, evidence })
    setHistory([...history, value].slice(-60))
    setPrevious(0)
    setInput('')
    if (result.cwd) setCwd(result.cwd)
    setLogs(result.clear ? [] : [...logs, { prompt: `${cwd} › ${value}`, out: result.output }].slice(-60))
    if (result.action) {
      const { id, kind } = result.action
      const record = records.find((r) => r.id === id)
      if (kind === 'restore') actions.restore(id)
      else if (kind === 'pin') {
        actions.inspect(id)
        actions.pin(id)
      } else actions.inspect(id)
      if (record) setActive(record)
    }
    requestAnimationFrame(() => {
      pane.current?.scrollTo({ top: pane.current.scrollHeight })
      field.current?.focus()
    })
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    run(input)
  }
  return (
    <>
      <div className="nxv-toolbar">
        <div className="nxv-toolbar-id">
          <TerminalSquare size={15} />
          <b>Virtual record terminal</b>
        </div>
        <span className="nxv-terminal-status">Local device copy</span>
      </div>
      <div className="nxv-console" ref={pane}>
        <p className="nxv-eyebrow">NEXUS / record desk revision 2</p>
        <p>
          Type <b>help</b> for the specimen commands. This prompt reads the case’s fictional records.
        </p>
        <div className="nxv-console-keys">
          {['help', 'ls', 'ls -a', 'ls /Discards', 'status'].map((cmd) => (
            <button key={cmd} onClick={() => run(cmd)}>
              {cmd}
            </button>
          ))}
        </div>
        {terminalRecords.length > 0 && (
          <div className="nxv-terminal-files">
            <span>Mounted diagnostic records</span>
            {terminalRecords.map((r) => (
              <button key={r.id} onClick={() => run(`cat ${r.id}`)}>
                {r.id} · {r.title}
              </button>
            ))}
          </div>
        )}
        {logs.map((l, i) => (
          <section key={i}>
            <strong>{l.prompt}</strong>
            <pre>{l.out}</pre>
          </section>
        ))}
        <form onSubmit={submit}>
          <label>
            <b>{cwd} ›</b>
            <input
              ref={field}
              aria-label="Fictional terminal command"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={320}
              autoComplete="off"
              spellCheck={false}
              onKeyDown={(e) => {
                if (!history.length || !['ArrowUp', 'ArrowDown'].includes(e.key)) return
                e.preventDefault()
                const next = Math.max(0, Math.min(history.length, previous + (e.key === 'ArrowUp' ? 1 : -1)))
                setPrevious(next)
                setInput(next ? history[history.length - next] : '')
              }}
            />
          </label>
          <button type="submit">Run</button>
        </form>
      </div>
      {active && (
        <details className="nxv-terminal-preview" open>
          <summary>Inspected record</summary>
          <RecordHeader record={active} eyebrow="Record buffer" />
          <pre className="nxv-terminal-body">{active.body}</pre>
          {active.detail && <p className="nxv-caption">{active.detail}</p>}
          <EvidenceTools record={active} openApp={openApp} />
        </details>
      )}
    </>
  )
}
