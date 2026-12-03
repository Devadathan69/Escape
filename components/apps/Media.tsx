import { useEffect, useRef, useState } from 'react'
import {
  AudioLines,
  Camera,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Image as ImageIcon,
  Pause,
  Play,
  RotateCw,
  SkipBack,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { actions, useGame } from '../../stores/game'
import { recordings } from './audio-index'
import { matches, transcript, type DeskRecord } from './records'
import {
  BodyText,
  Empty,
  EvidenceTools,
  Metadata,
  RecordHeader,
  RecordList,
  SearchBox,
  TwoPane,
  useSelected,
  type WorkspaceProps,
  type OpenApp,
} from './Reader'
import { Plate } from './Plates'
import { CameraAlignment } from './CameraAlignment'

function CaptionWatch() {
  const altered = useGame((s) => s.save.captionAltered)
  const onFirstDesk = useGame((s) => s.save.chapter === 1)
  useEffect(() => {
    if (altered || !onFirstDesk) return
    const update = window.setTimeout(() => actions.revealCaptionRevision(), 2400)
    return () => window.clearTimeout(update)
  }, [altered, onFirstDesk])
  return (
    <section className="nxv-caption-watch" data-revised={altered} aria-label="Family album caption">
      <div className="nxv-caption-current" role="status" data-testid="live-caption">
        <small>{altered ? 'Revision 02 received · source still open' : 'Family album · revision 01'}</small>
        <strong>{altered ? 'No residence at this address.' : 'Our house, Ward Five'}</strong>
      </div>
      <details>
        <summary>Caption revision history</summary>
        <dl>
          <div>
            <dt>01 · Family album</dt>
            <dd>Our house, Ward Five</dd>
          </div>
          {altered && (
            <div>
              <dt>02 · Varsha Records archive mirror</dt>
              <dd>No residence at this address.</dd>
            </div>
          )}
        </dl>
        <p>Two children are visible. The hand-stamped date belongs to the physical print.</p>
      </details>
    </section>
  )
}

function GalleryView({ record: r, all, openApp }: { record: DeskRecord; all: DeskRecord[]; openApp: OpenApp }) {
  const [zoom, setZoom] = useState(1)
  const [rotation, setRotation] = useState(0)
  const [otherId, setOther] = useState('')
  const [metadata, setMetadata] = useState(false)
  const [annotate, setAnnotate] = useState(false)
  const other = all.find((a) => a.id === otherId)
  return (
    <article className="nxv-sheet">
      <RecordHeader record={r} eyebrow="Photographic collection" />
      {r.id === 'c01a03' && <CaptionWatch />}
      <div className="nxv-media-controls">
        <button aria-label="Zoom out" disabled={zoom <= 0.75} onClick={() => setZoom(zoom - 0.25)}>
          <ZoomOut size={15} />
        </button>
        <output>{Math.round(zoom * 100)}%</output>
        <button aria-label="Zoom in" disabled={zoom >= 2.5} onClick={() => setZoom(zoom + 0.25)}>
          <ZoomIn size={15} />
        </button>
        <button aria-label="Rotate clockwise" onClick={() => setRotation((rotation + 90) % 360)}>
          <RotateCw size={15} />
        </button>
        <button
          onClick={() => {
            setZoom(1)
            setRotation(0)
          }}
        >
          Fit
        </button>
        <button onClick={() => setAnnotate(!annotate)} aria-pressed={annotate}>
          Annotations
        </button>
      </div>
      <div className={`nxv-compares ${other ? 'double' : ''}`}>
        <figure>
          <Plate record={r} zoom={zoom} rotation={rotation} />
          <figcaption>{r.title}</figcaption>
        </figure>
        {other && (
          <figure>
            <Plate record={other} zoom={zoom} rotation={rotation} />
            <figcaption>{other.title}</figcaption>
          </figure>
        )}
      </div>
      <label className="nxv-control-label">
        <Columns2 size={14} /> Compare with
        <select value={otherId} onChange={(e) => setOther(e.target.value)}>
          <option value="">Single image</option>
          {all
            .filter((a) => a.id !== r.id)
            .map((a) => (
              <option key={a.id} value={a.id}>
                {a.title}
              </option>
            ))}
        </select>
      </label>
      {annotate && (
        <div className="nxv-caption">
          <b>Print annotation</b>
          <BodyText text={r.detail || r.body} />
          {!r.reference && (
            <button className="nxv-muted-button" onClick={() => openApp('board', r.id)}>
              Add a board note
            </button>
          )}
        </div>
      )}
      <details open className="nxv-details">
        <summary>Image description</summary>
        <BodyText text={r.body} />
        {r.detail && <p>{r.detail}</p>}
        {other && (
          <>
            <b>{other.title}</b>
            <BodyText text={other.body} />
          </>
        )}
      </details>
      <button className="nxv-muted-button" onClick={() => setMetadata(!metadata)} aria-expanded={metadata}>
        Print metadata
      </button>
      {metadata && <Metadata record={r} />}
      <EvidenceTools record={r} openApp={openApp} />
    </article>
  )
}

function CCTVView({ record: r, openApp }: { record: DeskRecord; openApp: OpenApp }) {
  const frames = transcript(r)
  const [frame, setFrame] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => {
      if (frame >= frames.length - 1) setPlaying(false)
      else setFrame(frame + 1)
    }, 1600 / speed)
    return () => window.clearTimeout(timer)
  }, [playing, frame, frames.length, speed])
  const choose = (n: number) => {
    setFrame(n)
    setPlaying(false)
  }
  return (
    <article className="nxv-sheet">
      <RecordHeader record={r} eyebrow="Playback / camera archive" />
      <Plate record={r} frame={frame} caption={frames[frame]} />
      <div className="nxv-frame-caption" aria-live={playing ? 'off' : 'polite'}>
        <span>F{String(frame + 1).padStart(2, '0')}</span>
        <p>{frames[frame]}</p>
      </div>
      <div className="nxv-media-controls">
        <button aria-label="Previous frame" onClick={() => choose(frame - 1)} disabled={frame === 0}>
          <ChevronLeft size={15} />
        </button>
        <button
          aria-label={playing ? 'Pause sequence' : 'Play sequence'}
          disabled={frames.length < 2}
          onClick={() => {
            if (!playing && frame === frames.length - 1) setFrame(0)
            setPlaying(!playing)
          }}
        >
          {playing ? <Pause size={15} /> : <Play size={15} />}
        </button>
        <button aria-label="Next frame" onClick={() => choose(frame + 1)} disabled={frame >= frames.length - 1}>
          <ChevronRight size={15} />
        </button>
        <input
          aria-label="Scrub frame"
          type="range"
          min={0}
          max={frames.length - 1}
          value={frame}
          onChange={(e) => choose(+e.target.value)}
        />
        <select aria-label="Sequence speed" value={speed} onChange={(e) => setSpeed(+e.target.value)}>
          <option value={0.5}>½×</option>
          <option value={1}>1×</option>
          <option value={2}>2×</option>
        </select>
      </div>
      <details className="nxv-details" open>
        <summary>Frame inspection log</summary>
        <ol>
          {frames.map((f, i) => (
            <li key={i}>
              <button onClick={() => choose(i)} aria-pressed={i === frame}>
                {f}
              </button>
            </li>
          ))}
        </ol>
      </details>
      <BodyText text={r.body} />
      {r.detail && <div className="nxv-caption">{r.detail}</div>}
      <EvidenceTools record={r} openApp={openApp} />
    </article>
  )
}

const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`
function AudioView({ record: r, all, openApp }: { record: DeskRecord; all: DeskRecord[]; openApp: OpenApp }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [position, setPosition] = useState(0)
  const [otherId, setOther] = useState('')
  const [error, setError] = useState('')
  const vol = useGame((s) => s.save.settings.master)
  const other = all.find((a) => a.id === otherId)
  const meta = recordings[r.id] ?? (r.reference ? recordings['line-check'] : undefined)
  const lines = meta?.captions ?? transcript(r)
  const src = r.media?.startsWith('/assets/') && /\.(wav|ogg|mp3|m4a)$/i.test(r.media) ? r.media : meta?.url
  const [duration, setDuration] = useState(meta?.duration ?? 0)
  const totalLetters = lines.reduce((sum, t) => sum + t.length, 0) || 1
  let letters = 0
  const starts =
    meta?.starts ??
    lines.map((t) => {
      const start = duration * (letters / totalLetters)
      letters += t.length
      return start
    })
  const cue = starts.reduce((current, start, index) => (start <= position ? index : current), 0)
  const wave =
    meta?.wave ?? Array.from({ length: 80 }, (_, i) => 10 + Math.abs(Math.sin(i * 2.3) * Math.cos(i / 8)) * 65)
  useEffect(() => {
    if (audio.current) {
      audio.current.volume = Math.min(1, Math.max(0, vol / 100))
      audio.current.playbackRate = speed
    }
  }, [vol, speed])
  const seek = (n: number) => {
    if (audio.current && Number.isFinite(audio.current.duration)) {
      audio.current.currentTime = n
      setPosition(n)
    }
  }
  return (
    <article className="nxv-sheet">
      <RecordHeader record={r} eyebrow="Field recordings / playback" />
      {src && (
        <audio
          ref={audio}
          preload="metadata"
          src={src}
          onLoadedMetadata={() => setDuration(audio.current?.duration ?? 0)}
          onTimeUpdate={() => setPosition(audio.current?.currentTime ?? 0)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onError={() => setError('The recording could not be decoded. Its full transcript is below.')}
        />
      )}
      <div className="nxv-wave" role="img" aria-label={`Waveform for ${r.title}`}>
        <i />
        {wave.map((h, i) => (
          <span
            key={i}
            className={duration && i / wave.length <= position / duration ? 'elapsed' : ''}
            style={{ height: `${Math.max(4, h)}%` }}
          />
        ))}
      </div>
      {src ? (
        <div className="nxv-media-controls">
          <button aria-label="Return to start" onClick={() => seek(0)}>
            <SkipBack size={14} />
          </button>
          <button
            aria-label={playing ? 'Pause recording' : 'Play recording'}
            onClick={() => {
              if (playing) audio.current?.pause()
              else
                void audio.current
                  ?.play()
                  .catch(() => setError('Playback is unavailable. The transcript remains readable.'))
            }}
          >
            {playing ? <Pause size={15} /> : <Play size={15} />}
          </button>
          <output>
            {clock(position)} / {clock(duration)}
          </output>
          <input
            aria-label="Seek recording"
            type="range"
            min="0"
            max={duration || 1}
            step=".1"
            value={position}
            onChange={(e) => seek(+e.target.value)}
          />
          <select aria-label="Playback speed" value={speed} onChange={(e) => setSpeed(+e.target.value)}>
            {[0.75, 1, 1.25, 1.5, 2].map((n) => (
              <option key={n} value={n}>
                {n}×
              </option>
            ))}
          </select>
        </div>
      ) : (
        <div className="nxv-caption">Transcript copy of the recording</div>
      )}
      {error && (
        <p role="status" className="nxv-caption">
          {error}
        </p>
      )}
      <div className="nxv-transcript">
        <div className="nxv-list-heading">Transcript / subtitles</div>
        {lines.map((line, i) => (
          <button
            key={i}
            disabled={!src}
            onClick={() => seek(starts[i])}
            className={i === cue ? 'is-current' : ''}
          >
            <span>{duration ? clock(starts[i]) : String(i + 1).padStart(2, '0')}</span>
            {line}
          </button>
        ))}
      </div>
      {!lines.includes(r.body) && (
        <details className="nxv-details" open>
          <summary>Recording notes</summary>
          <BodyText text={r.body} />
        </details>
      )}
      {r.detail && <div className="nxv-caption">{r.detail}</div>}
      <label className="nxv-control-label">
        <Columns2 size={14} /> Compare transcript
        <select value={otherId} onChange={(e) => setOther(e.target.value)}>
          <option value="">No second recording</option>
          {all
            .filter((a) => a.id !== r.id)
            .map((a) => (
              <option key={a.id} value={a.id}>
                {a.title}
              </option>
            ))}
        </select>
      </label>
      {other && (
        <div className="nxv-caption">
          <b>{other.title}</b>
          <BodyText text={transcript(other).join('\n')} />
        </div>
      )}
      <EvidenceTools record={r} openApp={openApp} />
    </article>
  )
}

export default function Media({ app, records, focusId, openApp }: WorkspaceProps) {
  const [query, setQuery] = useState('')
  const [aligning, setAligning] = useState(false)
  const gallery = app === 'gallery',
    video = app === 'cctv'
  const all = records.filter(
    (r) => r.app === app || (gallery ? r.kind === 'image' : video ? r.kind === 'video' : r.kind === 'audio'),
  )
  const list = all.filter((r) => matches(r, query))
  const lobby = video && all.find((r) => r.id === 'c03a03')
  const east = video && all.find((r) => r.id === 'c03a04')
  const { record, select, showDocument, back } = useSelected(list, focusId)
  const Icon = gallery ? ImageIcon : video ? Camera : AudioLines
  return (
    <>
      <div className="nxv-toolbar">
        <div className="nxv-toolbar-id">
          <Icon size={15} />
          <b>{gallery ? 'Light table' : video ? 'Camera index' : 'Listening desk'}</b>
        </div>
        <SearchBox
          value={query}
          setValue={setQuery}
          label={gallery ? 'Find photographs' : video ? 'Find cameras or frames' : 'Find recordings'}
        />
        {lobby && east && (
          <button
            type="button"
            className="nxv-muted-button"
            aria-pressed={aligning}
            onClick={() => setAligning(!aligning)}
          >
            {aligning ? 'Back to recordings' : 'Compare camera clocks'}
          </button>
        )}
      </div>
      <TwoPane
        showDocument={showDocument || aligning}
        back={() => {
          if (aligning) setAligning(false)
          else back()
        }}
        nav={
          <>
            <div className="nxv-list-heading">
              <span>{gallery ? 'Prints' : video ? 'Camera sources' : 'Recordings'}</span>
              <span>{String(list.length).padStart(2, '0')}</span>
            </div>
            <RecordList
              records={list}
              selected={record?.id}
              select={(id) => {
                setAligning(false)
                select(id)
              }}
              sub={(r) => r.stamp}
            />
          </>
        }
      >
        {aligning && lobby && east ? (
          <CameraAlignment lobby={lobby} east={east} openApp={openApp} />
        ) : record ? (
          gallery ? (
            <GalleryView key={record.id} record={record} all={all} openApp={openApp} />
          ) : video ? (
            <CCTVView key={record.id} record={record} openApp={openApp} />
          ) : (
            <AudioView key={record.id} record={record} all={all} openApp={openApp} />
          )
        ) : (
          <Empty title="No matching media" />
        )}
      </TwoPane>
    </>
  )
}
