import { useState } from 'react'
import { Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { actions, useGame } from '../../stores/game'
import { Plate } from './Plates'
import { EvidenceTools, type OpenApp } from './Reader'
import { transcript, type DeskRecord } from './records'

function timeAt(frame: string, offset = 0) {
  const [hours, minutes, seconds] = frame.slice(0, 8).split(':').map(Number)
  const minuteOfDay = (hours * 60 + minutes + offset + 1440) % 1440
  return [Math.floor(minuteOfDay / 60), minuteOfDay % 60, seconds]
    .map((value) => String(value).padStart(2, '0'))
    .join(':')
}

function Feed({
  record,
  index,
  setIndex,
  openApp,
}: {
  record: DeskRecord
  index: number
  setIndex: (n: number) => void
  openApp: OpenApp
}) {
  const sequence = transcript(record)
  const label = record.id === 'c03a03' ? 'C2 lobby' : 'C4 east'
  return (
    <section aria-label={label}>
      <h3>{label}</h3>
      <Plate record={record} frame={index} caption={sequence[index]} />
      <p>{sequence[index]}</p>
      <div className="nxv-media-controls">
        <button aria-label={`Previous ${label} frame`} disabled={index === 0} onClick={() => setIndex(index - 1)}>
          <ChevronLeft size={15} />
        </button>
        <input
          type="range"
          aria-label={`${label} frame`}
          min={0}
          max={sequence.length - 1}
          value={index}
          onChange={(event) => setIndex(+event.target.value)}
        />
        <button
          aria-label={`Next ${label} frame`}
          disabled={index === sequence.length - 1}
          onClick={() => setIndex(index + 1)}
        >
          <ChevronRight size={15} />
        </button>
      </div>
      <EvidenceTools record={record} openApp={openApp} />
    </section>
  )
}

export function CameraAlignment({
  lobby,
  east,
  openApp,
}: {
  lobby: DeskRecord
  east: DeskRecord
  openApp: OpenApp
}) {
  const [c2, setC2] = useState(0)
  const [c4, setC4] = useState(2)
  const [offset, setOffset] = useState(0)
  const [message, setMessage] = useState('')
  const done = useGame((s) => s.save.completed.includes('c03p02'))
  const left = transcript(lobby)[c2]
  const right = transcript(east)[c4]
  const corrected = timeAt(left, offset)
  const reference = timeAt(right)
  const file = () => {
    if (!left.includes('catches') || !right.includes('catches')) {
      setMessage('Find the instant Bindu catches the umbrella in both feeds.')
      return
    }
    if (corrected !== reference) {
      setMessage('Shift the lobby clock until its time matches the panchayat reference at the catch.')
      return
    }
    setMessage(actions.submit('c03p02', ['C2 runs two minutes fast; subtract two']).message)
  }
  return (
    <article className="nxv-sheet nxv-alignment">
      <header className="nxv-record-head">
        <div className="nxv-eyebrow">Lower Junction / two-camera review</div>
        <h2>Align the camera clocks</h2>
        <p>
          Scrub both reels to the same umbrella catch, then align the corrected lobby time with the panchayat
          clock.
        </p>
      </header>
      <div className="nxv-compares double">
        <Feed record={lobby} index={c2} setIndex={setC2} openApp={openApp} />
        <Feed record={east} index={c4} setIndex={setC4} openApp={openApp} />
      </div>
      <label className="nxv-control-label">
        C2 clock adjustment in minutes
        <input type="range" min={-6} max={6} value={offset} onChange={(event) => setOffset(+event.target.value)} />
        <output>
          {offset > 0 ? '+' : ''}
          {offset}
        </output>
      </label>
      <p className="nxv-alignment-times">
        C2 corrected <b>{corrected}</b> · C4 reference <b>{reference}</b>
      </p>
      <button type="button" className="nxv-primary" disabled={done} onClick={file}>
        {done ? (
          <>
            <Check size={15} /> Clock correction filed
          </>
        ) : (
          'File clock correction'
        )}
      </button>
      {message && (
        <p className="nxv-caption" role="status">
          {message}
        </p>
      )}
    </article>
  )
}
