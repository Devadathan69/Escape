import type { DeskRecord } from '../components/apps/records'
import { recordPath } from '../components/apps/records'

export interface TerminalContext {
  records: DeskRecord[]
  completed: string[]
  restored: string[]
  evidence: string[]
  history: string[]
  cwd: string
  chapter: number
}
export interface TerminalResult {
  output: string
  cwd?: string
  clear?: boolean
  action?: { kind: 'inspect' | 'restore' | 'pin'; id: string }
}

const manual = [
  'NEXUS RECORD DESK / built-in vocabulary',
  'ls [-a]               list directory; -a includes hidden entries',
  'cd <folder>, cd /, cd ..',
  'cat <record>          read a record by ID or quoted title',
  'inspect <record>      inspect filing label',
  'compare <id> <id>     place two records beside one another',
  'verify <record>       examine the source declaration',
  'restore <id>          recover a discard from this device',
  'pin <id>              collect an inspected record',
  'decode <tokens>       read the desk’s sample symbol key',
  'history, status, clear, help',
  'Record IDs are printed by ls. Enclose names with spaces in double quotes.',
].join('\n')

function virtualPath(cwd: string, input: string) {
  const parts = input.startsWith('/') ? [] : cwd.split('/').filter(Boolean)
  for (const part of input.split('/')) {
    if (part === '..') parts.pop()
    else if (part && part !== '.') parts.push(part)
  }
  return '/' + parts.join('/')
}

export function runTerminal(line: string, context: TerminalContext): TerminalResult {
  if (line.length > 320) return { output: 'Input limit: 320 characters.' }
  const tokens: string[] = []
  const pattern = /"([^"]*)"|'([^']*)'|([^\s]+)/g
  for (const part of line.trim().matchAll(pattern)) tokens.push(part[1] ?? part[2] ?? part[3])
  const [command = '', ...args] = tokens
  const available = context.records.filter((r) => !r.gate || context.completed.includes(r.gate))
  const find = (name?: string) =>
    name
      ? available.find(
          (r) => r.id.toLowerCase() === name.toLowerCase() || r.title.toLowerCase() === name.toLowerCase(),
        )
      : undefined
  const isDiscard = (r: DeskRecord) => !!r.deleted && !context.restored.includes(r.id)
  const filable = available.filter((r) => !isDiscard(r))
  const directories = new Set<string>(['/', '/Discards'])
  for (const r of filable) {
    const trail = recordPath(r)
    for (let i = 1; i <= trail.length; i++) directories.add('/' + trail.slice(0, i).join('/'))
  }
  const r = find(args[0])
  const unreadable = () => ({ output: 'Record unavailable. Use ls or ls -a to inspect the virtual directory.' })
  switch (command.toLowerCase()) {
    case '':
      return { output: '' }
    case 'help':
      return { output: manual }
    case 'clear':
      return { output: '', clear: true }
    case 'status':
      return {
        output: `CASE ${String(context.chapter).padStart(2, '0')}\nVolume: read-only archive copy\nCurrent path: ${context.cwd}\nFiled records: ${filable.length}\nDiscarded: ${available.filter(isDiscard).length}\nPinned case evidence across devices: ${context.evidence.length}`,
      }
    case 'history':
      return {
        output: context.history.length
          ? context.history
              .slice(-30)
              .map((v, i) => `${i + 1}  ${v}`)
              .join('\n')
          : 'No earlier desk commands in this session.',
      }
    case 'cd': {
      const wanted = virtualPath(context.cwd, args[0] ?? '/')
      const dir = [...directories].find((d) => d.toLowerCase() === wanted.toLowerCase())
      return dir ? { output: dir, cwd: dir } : { output: 'No such virtual folder. Use ls to list its name.' }
    }
    case 'ls': {
      const hidden = args.includes('-a')
      const loc = virtualPath(context.cwd, args.find((a) => a !== '-a') ?? '.')
      const base = [...directories].find((d) => d.toLowerCase() === loc.toLowerCase())
      if (!base) return { output: 'No such virtual folder.' }
      if (base === '/Discards')
        return {
          output:
            available
              .filter(isDiscard)
              .map((a) => `${a.id}  ${a.title}`)
              .join('\n') || 'The discard directory is empty.',
        }
      const prefix = base === '/' ? '/' : base + '/'
      const visible = filable.filter((a) => hidden || !a.hidden)
      const paths = [
        ...new Set(
          visible
            .map((a) => '/' + recordPath(a).join('/'))
            .filter((p) => p.startsWith(prefix) && p !== base)
            .map((p) => p.slice(prefix.length).split('/')[0]),
        ),
      ]
        .filter(Boolean)
        .sort()
      if (base === '/') paths.push('Discards')
      const files = visible
        .filter((a) => '/' + recordPath(a).join('/') === base)
        .map((a) => `${a.id}  ${a.title}${a.hidden ? '  [hidden]' : ''}`)
      return {
        output: [...paths.map((p) => p + '/'), ...files].join('\n') || 'Directory contains no visible entries.',
      }
    }
    case 'compare': {
      const b = find(args[1])
      if (!r || !b || isDiscard(r) || isDiscard(b)) return unreadable()
      return { output: `A / ${r.title} · ${r.by}\n${r.body}\n\nB / ${b.title} · ${b.by}\n${b.body}` }
    }
    case 'decode': {
      const legend: Record<string, string> = { ring: 'R', bar: 'A', fork: 'I', arc: 'N' }
      if (!args.length)
        return {
          output:
            'Desk sample key: ring=R, bar=A, fork=I, arc=N. Example: decode ring bar fork arc. Case-specific keys are filed with their source notes.',
        }
      return {
        output: args.every((a) => Object.hasOwn(legend, a.toLowerCase()))
          ? args.map((a) => legend[a.toLowerCase()]).join('')
          : 'Unknown desk symbol. Type decode to view its four-token legend.',
      }
    }
    case 'restore':
      if (!r || !isDiscard(r)) return { output: 'Choose a discarded record from ls /Discards.' }
      return {
        output: `Recovered ${r.id} into /${recordPath(r).join('/')}.`,
        action: { kind: 'restore', id: r.id },
      }
    case 'cat':
    case 'inspect':
    case 'verify':
    case 'pin': {
      if (!r || isDiscard(r)) return unreadable()
      if (command.toLowerCase() === 'pin')
        return r.reference
          ? { output: 'Desk reference material does not enter the case ledger.' }
          : {
              output: context.evidence.includes(r.id) ? 'Already on your board.' : `Pinned ${r.title}.`,
              action: { kind: 'pin', id: r.id },
            }
      const label = `${r.id} / ${r.title}\nCreator: ${r.by}\nStamp: ${r.stamp}\nLocation: /${recordPath(r).join('/')}`
      const output =
        command.toLowerCase() === 'cat'
          ? `${r.title}\n\n${r.body}`
          : command.toLowerCase() === 'verify'
            ? `${label}\nDeclared origin: ${r.provenance ?? 'No independent origin declaration filed.'}\nSource declarations require independent comparison.`
            : label + (r.detail ? '\n' + r.detail : '')
      return { output, ...(r.reference ? {} : { action: { kind: 'inspect' as const, id: r.id } }) }
    }
    default:
      return { output: `Unknown desk command “${command}”. Type help for the fictional record vocabulary.` }
  }
}
