'use client'

import { useMemo, useState } from 'react'
import dynamic from 'next/dynamic'
import { useGame } from '../../stores/game'
import { onStoryRoute } from '../../engine/narrative'
import { Archive, Orion } from './Archive'
import { Mailbox, Messenger } from './Correspondence'
import { Browser, Calendar } from './Directory'
import Files from './Files'
import { canRead, makeRecords } from './records'
import { Empty, type AppProps } from './Reader'
import './virtual-apps.css'

const Media = dynamic(() => import('./Media'), {
  loading: () => (
    <p className="nxv-pad" role="status">
      Mounting media reader…
    </p>
  ),
})
const Console = dynamic(() => import('./Console'), {
  loading: () => (
    <p className="nxv-pad" role="status">
      Mounting record terminal…
    </p>
  ),
})

export default function VirtualApp(props: AppProps) {
  const chapter = useGame((s) => s.chapter)
  const library = useGame((s) => s.library)
  const completed = useGame((s) => s.save.completed)
  const restored = useGame((s) => s.save.restored)
  const seen = useGame((s) => s.save.seen)
  const story = useGame((s) => s.save.story)
  const [revealed, setRevealed] = useState<number[]>([])
  const deskVolume = props.focusId?.match(/^desk-(\d+)-/)
  const actual = props.focusId
    ? (library.find((c) => c.n === Number(deskVolume?.[1]) || c.artifacts.some((r) => r.id === props.focusId)) ??
      chapter)
    : chapter
  const records = useMemo(
    () => (actual ? makeRecords(actual).filter((record) => onStoryRoute(record, story)) : []),
    [actual, story],
  )
  if (!actual)
    return (
      <div className="nxv">
        <Empty title="Loading device…" />
      </div>
    )
  const all =
    props.app === 'files'
      ? records.filter((r) => canRead(r, completed) || r.id === props.focusId)
      : records.filter(
          (r) =>
            canRead(r, completed) &&
            (props.app === 'terminal' || props.app === 'bin' || !r.deleted || restored.includes(r.id)),
        )
  const appHandlesHidden = props.app === 'files' || props.app === 'terminal'
  const showHidden = appHandlesHidden || revealed.includes(actual.n)
  const hidden = all.filter((r) => r.app === props.app && r.hidden && !seen.includes(r.id))
  const missingTarget = !showHidden && hidden.some((r) => r.id === props.focusId)
  const args = {
    ...props,
    records: showHidden ? all : all.filter((r) => !r.hidden || seen.includes(r.id)),
    chapter: actual,
  }
  const reveal = () => setRevealed((volumes) => (volumes.includes(actual.n) ? volumes : [...volumes, actual.n]))
  const Component = {
    files: Files,
    bin: Files,
    mail: Mailbox,
    chat: Messenger,
    browser: Browser,
    calendar: Calendar,
    gallery: Media,
    cctv: Media,
    audio: Media,
    terminal: Console,
    archive: Archive,
    orion: Orion,
    board: null,
    casebook: null,
  }[props.app]
  return (
    <section className={`nxv nxv-${props.app}`} aria-label={`${props.app} workspace`}>
      {actual.n !== chapter?.n && (
        <div className="nxv-volume-label">
          Mounted source · Case {String(actual.n).padStart(2, '0')} / {actual.title}
        </div>
      )}
      {missingTarget ? (
        <div className="nxv-sheet">
          <Empty title="Concealed source directory">
            This device filed the selected source outside its public catalogue.
          </Empty>
          <button className="nxv-primary" onClick={reveal}>
            Reveal directory
          </button>
        </div>
      ) : Component ? (
        <>
          {!showHidden && hidden.length > 0 && (
            <div className="nxv-discovery">
              <span>Restricted index</span>
              <button onClick={reveal}>Show concealed records</button>
            </div>
          )}
          <Component key={`${props.app}-${actual.n}-${props.focusId ?? 'root'}`} {...args} />
        </>
      ) : (
        <button onClick={() => props.openApp('casebook')}>Open casebook</button>
      )}
    </section>
  )
}
