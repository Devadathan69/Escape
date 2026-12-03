import type { AppId, Artifact, Chapter } from '../../engine/types'

export type DeskRecord = Artifact & { chapterNo: number; reference?: boolean }

export const appLabels: Partial<Record<AppId, string>> = {
  files: 'Files',
  mail: 'Mail',
  chat: 'Messenger',
  gallery: 'Gallery',
  browser: 'Intranet',
  calendar: 'Calendar',
  cctv: 'CCTV',
  audio: 'Audio',
  terminal: 'Terminal',
  bin: 'Recycle bin',
  board: 'Evidence board',
  archive: 'Archive',
  orion: 'ORION',
  casebook: 'Casebook',
}

type Reference = Omit<Artifact, 'id' | 'stamp'> & { slug: string; stamp?: string }

const references: Reference[] = [
  {
    slug: 'readme',
    app: 'files',
    title: 'Read me first.txt',
    by: 'NEXUS Records Office',
    folder: 'Desk/Instructions',
    body: 'This device is a working copy of a fictional Mazhakkunnu archive. Each case has its own source records. Open a record and use Pin evidence to keep it on your board.\n\nSome records have more than one edition. Keep the original wording in view when comparing them. Use Show hidden in Files to inspect withdrawn folders. Discarded records are recoverable in the Recycle bin.',
  },
  {
    slug: 'mail-offline',
    app: 'mail',
    kind: 'mail',
    title: 'Archive handover',
    by: 'Sindhu Ravi · Records Office',
    folder: 'Inbox',
    body: 'The desk copy arrived intact. For context I have attached our reading-room hours. Keep your investigation notes on the evidence board so they travel with the case.\n\nSima',
  },
  {
    slug: 'mail-reply',
    app: 'mail',
    kind: 'mail',
    title: 'Re: Archive handover',
    by: 'Duty operator · Reading Room',
    folder: 'Sent',
    body: 'Receipt countersigned. I left the reading-room card by the lamp.\n\nDuty desk',
  },
  {
    slug: 'mail-draft',
    app: 'mail',
    kind: 'mail',
    title: 'Lost property enquiry',
    by: 'Duty operator · Reading Room',
    folder: 'Drafts',
    body: 'A green folding umbrella is still in the rack. I will ask the day shift before putting a label on it.',
  },
  {
    slug: 'mail-archive',
    app: 'mail',
    kind: 'mail',
    title: 'Returned keys',
    by: 'Facilities desk',
    folder: 'Archive',
    body: 'The keys to the map cabinet have been returned. The cabinet number is back on the sign-out board.',
  },
  {
    slug: 'mail-trash',
    app: 'mail',
    kind: 'mail',
    title: 'Spare notice labels',
    by: 'Print room',
    folder: 'Trash',
    body: 'The surplus notice labels have been collected. Please recycle this message.',
  },
  {
    slug: 'desk-chat',
    app: 'chat',
    kind: 'chat',
    title: 'Reading-room desk',
    by: 'Sindhu Ravi',
    folder: 'Desk channel',
    body: 'Sima: I can hear the rain on the skylight today. The reading room is open. What do you need?\nDuty desk: The inventory and handover notes are on the drive.',
  },
  {
    slug: 'gallery-test',
    app: 'gallery',
    kind: 'image',
    title: 'Enlarger alignment plate',
    by: 'Janatha Reading Room',
    folder: 'Reference prints',
    body: 'A reference negative of the print room’s alignment target. Four registration corners surround a numbered alignment circle. A crescent scratch crosses the lower right margin. This is a calibration image.',
    detail: 'Contact print • alignment reference • no case assignment',
    tags: ['Calibration'],
  },
  {
    slug: 'camera-test',
    app: 'cctv',
    kind: 'video',
    title: 'Reading room · calibration loop',
    by: 'Camera bench',
    folder: 'Calibration',
    body: 'A three-frame calibration recording used to check the playback spindle. It was recorded on the bench before the device was issued.',
    frames: [
      'Door closed. The bench trolley is just outside the doorway.',
      'Door opens. A trolley crosses the registration mark.',
      'Door closed again. The trolley stands beside the wall.',
    ],
  },
  {
    slug: 'audio-test',
    app: 'audio',
    kind: 'audio',
    title: 'Reading-room line check',
    by: 'Night operator',
    folder: 'Calibration',
    body: 'Reading room to archive desk. The rain has stopped. I am returning the spare key to its hook. End of line check.',
    frames: [
      'Reading room to archive desk.',
      'The rain has stopped.',
      'I am returning the spare key to its hook.',
      'End of line check.',
    ],
  },
  {
    slug: 'desk-hours',
    app: 'calendar',
    kind: 'calendar',
    title: 'Reading room opens',
    by: 'Mazhakkunnu Public Reading Room',
    folder: 'Public schedule',
    stamp: 'Every weekday · 09:00 local',
    body: 'Weekday reading room, 09:00–17:00 in the time printed on the public clock. Requests for boxed material close one hour before the reading room.',
  },
  {
    slug: 'archive-style',
    app: 'archive',
    kind: 'archive',
    title: 'Reading-room style card',
    by: 'Reading room archivist',
    folder: 'Reference/Desk manuals',
    body: 'Current edition of the public desk notice. Carbon copies are retained after each change.',
    versions: [
      'Edition A • Open the public desk at nine. Leave requests in the blue tray. Close at five.',
      'Edition B • Open the public desk at nine. Leave requests in the green tray. Close at five.',
    ],
  },
  {
    slug: 'asterion',
    app: 'browser',
    kind: 'web',
    title: 'Varsha Records',
    by: 'asterion.gh',
    folder: 'Corporate',
    body: 'Research on the Mazhakkunnu waterfront.\n\nAsterion maintains archival systems for local collections and research groups. Public visitors may consult the project catalogue in the south reading room. Business enquiries go through the company desk.',
  },
  {
    slug: 'news',
    app: 'browser',
    kind: 'web',
    title: 'Mazhakkunnu Evening Register',
    by: 'register.gh',
    folder: 'Local news',
    body: 'Reservoir road light returns to service\n\nThe light at the old ferry landing came on again at dusk after a week in the workshop. Two fishers watching from the steps said it looked brighter in the mist. The maintenance clerk credited the cleaned glass.\n\nFrom the panchayat desk • local edition',
  },
  {
    slug: 'papers',
    app: 'browser',
    kind: 'web',
    title: 'Mazhakkunnu research publications',
    by: 'papers.gh',
    folder: 'Publications',
    body: 'Reading a reconstructed record\n\nInstitutional notes distinguish an original observation from an index generated later. Historians keep both, but cite the observation when testing a claim. An index entry is a route back to a source.',
  },
  {
    slug: 'directory',
    app: 'browser',
    kind: 'web',
    title: 'Employee directory',
    by: 'directory.asterion.gh',
    folder: 'Staff',
    body: 'Public contacts\n\nDr. Nikhil Soman — Research.\nDr. Meera Nair — Research systems.\nNoah Reed — Corporate security engineering.\nElias Menon — Executive office.\n\nStaff entries reproduce public desk titles. Current case files may contain more precise assignments.',
  },
  {
    slug: 'transit',
    app: 'browser',
    kind: 'web',
    title: 'Mazhakkunnu Transit register',
    by: 'transit.gh',
    folder: 'Transport',
    body: 'Reservoir road interchange • Service notices\n\nThe blue-line bus connects the ferry landing, market and reading room. For historical enquiries use the date and service name printed on the original ticket. Timetable cards record scheduled times.',
  },
  {
    slug: 'events',
    app: 'browser',
    kind: 'web',
    title: 'City event archive',
    by: 'events.gh',
    folder: 'Civic archive',
    body: 'From the reading-room catalogues\n\nThe printed collection includes ward survey photograph prints, reservoir weather logs and public lectures. Original admission cards are cross-filed by venue and year.',
  },
  {
    slug: 'handbook',
    app: 'browser',
    kind: 'web',
    title: 'Internal project documentation',
    by: 'handbook.asterion.gh',
    folder: 'Project library',
    body: 'Records handbook • Citation policy\n\nRecord the source, its creator, the time of capture and the sequence of copies. A matching phrase in two copies does not make two independent witnesses.',
  },
  {
    slug: 'web-history',
    app: 'browser',
    kind: 'web',
    title: 'Archived website editions',
    by: 'webarchive.gh',
    folder: 'Snapshots',
    body: 'Archived public notices from the Mazhakkunnu reading room. A snapshot preserves a publication at the time of filing.',
    versions: [
      'Earlier edition: Reading-room retrieval requests are collected at the blue tray.',
      'Later edition: Reading-room retrieval requests are collected at the green tray.',
    ],
  },
]

export function makeRecords(chapter: Chapter): DeskRecord[] {
  const authored = chapter.artifacts.map((a) => ({ ...a, chapterNo: chapter.n }))
  const desk: DeskRecord[] = references.map(({ slug, ...a }) => ({
    ...a,
    id: `desk-${chapter.n}-${slug}`,
    stamp: a.stamp ?? 'Desk reference',
    chapterNo: chapter.n,
    reference: true,
  }))
  return [...authored, ...desk]
}

export function recordPath(record: DeskRecord): string[] {
  const raw =
    record.folder
      ?.split(/[\\/]+/)
      .map((s) => s.trim())
      .filter(Boolean) ?? []
  return raw.length ? raw : [record.deleted ? 'Recovered' : 'Case files', appLabels[record.app] || 'Records']
}

export function canRead(record: DeskRecord, completed: string[]): boolean {
  return !record.gate || completed.includes(record.gate)
}

export function matches(record: DeskRecord, query: string): boolean {
  const key = query.trim().toLocaleLowerCase()
  return (
    !key ||
    [record.title, record.by, record.body, record.detail, record.folder, record.id, ...(record.tags ?? [])].some(
      (s) => s?.toLocaleLowerCase().includes(key),
    )
  )
}

export function evidenceUrl(record: DeskRecord): string {
  const host = /^[a-z0-9.-]+\.gh$/i.test(record.by) ? record.by : 'records.mazhakkunnu.gh'
  return `${host}/${record.reference ? 'index' : record.id}`
}

export function mailFolder(record: DeskRecord): string {
  const path = `${record.folder ?? ''} ${record.title}`.toLowerCase()
  if (record.deleted || /\b(trash|deleted|waste)\b/.test(path)) return 'Trash'
  if (/\bdrafts?\b|unsent/.test(path)) return 'Drafts'
  if (/\bsent\b|outbox/.test(path)) return 'Sent'
  if (/\barchive[d]?\b/.test(record.folder?.toLowerCase() ?? '')) return 'Archive'
  return 'Inbox'
}

export function transcript(record: DeskRecord): string[] {
  if (record.frames?.length) return record.frames
  const paragraphs = record.body
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean)
  if (paragraphs.length > 1) return paragraphs
  return (
    record.body
      .match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g)
      ?.map((s) => s.trim())
      .filter(Boolean) ?? [record.body]
  )
}

export function relatedRecords(record: DeskRecord, chapter: Chapter): string[] {
  return [
    ...new Set(chapter.puzzles.filter((p) => p.sources.includes(record.id)).flatMap((p) => p.sources)),
  ].filter((id) => id !== record.id)
}
