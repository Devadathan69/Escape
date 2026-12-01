import Dexie, { type Table } from 'dexie'
import type { Save } from '../../engine/types'

interface Snapshot {
  id: string
  revision: number
  data: Save
}
class CaseDatabase extends Dexie {
  sessions!: Table<Snapshot, string>
  constructor() {
    super('escape-exe-nexus')
    this.version(1).stores({ sessions: 'id' })
  }
}
const backupKey = 'escape-exe.session.v2'
let database: CaseDatabase | undefined
let revision = 0
let fallback = false
let blocked = false
const conflict = 'Another tab has saved newer progress. Reload this tab to continue from that save.'
function localCopy(): Snapshot | null {
  const raw = localStorage.getItem(backupKey)
  return raw ? (JSON.parse(raw) as Snapshot) : null
}
export async function readSession(): Promise<{ saved: unknown; issue: string }> {
  let local: Snapshot | null = null
  try {
    local = localCopy()
  } catch {
    /* IndexedDB can still be available. */
  }
  try {
    database ??= new CaseDatabase()
    const row = await database.sessions.get('primary')
    const chosen = local && (!row || local.revision > row.revision) ? local : row
    revision = chosen?.revision ?? 0
    return { saved: chosen?.data ?? null, issue: '' }
  } catch {
    fallback = true
    revision = local?.revision ?? 0
    return {
      saved: local?.data ?? null,
      issue: 'IndexedDB is unavailable. This session will use the browser’s backup storage.',
    }
  }
}
async function commitSession(save: Save) {
  if (blocked) throw new Error(conflict)
  const snapshot: Snapshot = { id: 'primary', revision: revision + 1, data: save }
  let backupRevision = 0
  try {
    backupRevision = localCopy()?.revision ?? 0
  } catch {
    /* IndexedDB remains available. */
  }
  if (backupRevision > revision) {
    blocked = true
    throw new Error(conflict)
  }
  if (database && !fallback) {
    try {
      await database.transaction('rw', database.sessions, async () => {
        const row = await database!.sessions.get('primary')
        if (row && row.revision > revision) {
          blocked = true
          throw new Error(conflict)
        }
        await database!.sessions.put(snapshot)
      })
      revision = snapshot.revision
      try {
        localStorage.setItem(backupKey, JSON.stringify(snapshot))
      } catch {
        /* Primary write succeeded. */
      }
      return
    } catch (error) {
      if (blocked) throw error
      fallback = true
    }
  }
  try {
    if ((localCopy()?.revision ?? 0) > revision) {
      blocked = true
      throw new Error(conflict)
    }
    localStorage.setItem(backupKey, JSON.stringify(snapshot))
    revision = snapshot.revision
  } catch {
    throw new Error(
      blocked ? conflict : 'Browser storage is unavailable. Export your save before closing the game.',
    )
  }
}
export async function writeSession(save: Save) {
  if (typeof navigator !== 'undefined' && navigator.locks) {
    await navigator.locks.request('escape-exe-nexus.save', () => commitSession(save))
  } else {
    await commitSession(save)
  }
}
