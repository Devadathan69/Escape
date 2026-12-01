import { describe, expect, it } from 'vitest'
import { runTerminal, type TerminalContext } from '../../../lib/terminal'
import { makeRecords, recordPath, type DeskRecord } from '../records'
import opening from '../../../content/campaign/ch01'

const sample: DeskRecord = {
  id: 'record-1',
  app: 'files',
  title: 'Keeper’s copy',
  by: 'Municipal binder',
  stamp: 'Oct 18',
  body: 'The original contains a torn corner.',
  chapterNo: 1,
  folder: 'Desk/Registers',
  provenance: 'Carbon copy',
}
const privateCopy: DeskRecord = {
  ...sample,
  id: 'hidden-note',
  hidden: true,
  title: 'Under the blotter',
  folder: 'Desk/Hidden',
  body: 'Third bell',
}
const discarded: DeskRecord = { ...sample, id: 'discard', deleted: true, title: 'Discard cover' }
const gated: DeskRecord = {
  ...sample,
  id: 'sealed',
  gate: 'opening',
  title: 'Unopened folio',
  body: 'Contents sealed',
}
const context: TerminalContext = {
  records: [sample, privateCopy, discarded, gated],
  completed: [],
  restored: [],
  evidence: [],
  history: [],
  cwd: '/',
  chapter: 1,
}
const run = (line: string, change: Partial<TerminalContext> = {}) => runTerminal(line, { ...context, ...change })

describe('NEXUS virtual record commands', () => {
  it('navigates the virtual folder tree and lists files by ID', () => {
    expect(run('ls').output).toContain('Desk/')
    expect(run('cd Desk').cwd).toBe('/Desk')
    expect(run('ls', { cwd: '/Desk' }).output).toContain('Registers/')
    expect(run('ls', { cwd: '/Desk' }).output).not.toContain('Hidden')
    expect(run('ls -a', { cwd: '/Desk' }).output).toContain('Hidden')
    expect(run('ls', { cwd: '/Desk/Registers' }).output).toContain('record-1')
    expect(run('cd ../../../../../').cwd).toBe('/')
  })
  it('reads quoted record names and preserves the source declaration', () => {
    expect(run('cat "Keeper’s copy"')).toMatchObject({ action: { id: 'record-1', kind: 'inspect' } })
    expect(run('verify record-1').output).toContain('Carbon copy')
    expect(run('compare record-1 hidden-note').output).toContain('Third bell')
    expect(run('pin record-1').action).toEqual({ kind: 'pin', id: 'record-1' })
  })
  it('keeps unavailable records and discards out of the ordinary tree', () => {
    expect(run('cat sealed').action).toBeUndefined()
    expect(run('cat sealed', { completed: ['opening'] }).output).toContain('Contents sealed')
    expect(run('ls /Discards').output).toContain('discard')
    expect(run('cat discard').action).toBeUndefined()
    expect(run('restore discard').action).toEqual({ kind: 'restore', id: 'discard' })
    expect(run('cat discard', { restored: ['discard'] }).action?.kind).toBe('inspect')
    expect(run('restore record-1').action).toBeUndefined()
  })
  it('recognizes only the fixed game vocabulary and never expands host paths', () => {
    for (const cmd of [
      'whoami',
      'open',
      'fetch',
      'cat C:/Windows/win.ini',
      'cat ../../package.json',
      'cd C:/Windows',
      'cat record-1;',
      'eval 2+2',
    ])
      expect(run(cmd).action).toBeUndefined()
    expect(run('A'.repeat(321)).output).toContain('limit')
    expect(run('clear').clear).toBe(true)
    expect(run('decode ring bar fork arc').output).toBe('RAIN')
    expect(run('decode constructor').output).toContain('Unknown')
  })
  it('indexes actual campaign materials and keeps desk references separate', () => {
    const records = makeRecords(opening)
    const original = records.find((r) => r.id === 'c01a03')!
    expect(original.chapterNo).toBe(1)
    expect(original.reference).toBeUndefined()
    expect(recordPath(original).length).toBeGreaterThan(0)
    expect(records.filter((r) => r.reference && r.app === 'browser')).toHaveLength(8)
  })
})
