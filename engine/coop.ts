import type { AppId, Save } from './types'

// Transport boundary for a future cooperative session. The released game has no network dependency.
export type Role = 'custodian' | 'analyst' | 'correspondent' | 'archivist'
export interface Player {
  id: string
  role: Role
  device: AppId
  privateArtifacts: string[]
}
export interface SharedRoom {
  id: string
  sequence: number
  chapter: number
  players: Player[]
  publicEvidence: string[]
  resolved: string[]
  deductions: [string, string][]
}
export type RoomEvent =
  | { type: 'share-evidence'; id: string }
  | { type: 'link'; evidence: [string, string] }
  | { type: 'record-finding'; puzzle: string; values: string[] }
  | { type: 'resolve-chapter'; chapter: number }
export interface CoopTransport {
  create(host: Player, snapshot: Pick<Save, 'chapter' | 'evidence' | 'completed'>): Promise<SharedRoom>
  join(roomId: string, role: Role): Promise<{ player: Player; state: SharedRoom }>
  publish(roomId: string, expectedSequence: number, event: RoomEvent): Promise<SharedRoom>
  reconnect(roomId: string, playerId: string, fromSequence: number): Promise<SharedRoom>
  subscribe(roomId: string, receive: (state: SharedRoom) => void): () => void
  serialize(room: SharedRoom): string
}
