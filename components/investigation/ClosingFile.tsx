'use client'

import { useEffect, useRef } from 'react'
import { ArrowDownToLine } from 'lucide-react'
import { continuationFile, CUSTODIANS, type EndingId } from '@/engine/endings'
import { useGame } from '@/stores/game'

function ArchivistCassette() {
  const audio = useRef<HTMLAudioElement>(null)
  const volume = useGame((state) => state.save.settings.master)
  useEffect(() => {
    if (audio.current) audio.current.volume = volume / 100
  }, [volume])

  return (
    <details className="inv-details inv-cassette" data-testid="archivist-cassette">
      <summary>The cassette from 2004</summary>
      <p>The accession seal predates ORION. A voice on the tape answers to yours.</p>
      <audio
        ref={audio}
        controls
        preload="none"
        src="/assets/apps/voice/archivist-cassette.mp3"
        aria-label="Old cassette"
      />
      <p lang="ml">വീട്ടിലേക്ക് വരല്ലേ. ഞാനവിടെയുണ്ട്.</p>
      <p>“Don’t come home. I’m there.” Two taps. Tape stops.</p>
    </details>
  )
}

export function downloadClosingFile(id: EndingId) {
  const file = continuationFile(id)
  const url = URL.createObjectURL(new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `escape-closing-file-${id}.json`
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function ClosingFileDetails({ id, ...props }: { id: EndingId; className?: string }) {
  const file = continuationFile(id)
  return (
    <section {...props} aria-label="Where the case leaves off">
      <dl className="inv-custody">
        <div>
          <dt>Evidence custodian</dt>
          <dd>{CUSTODIANS[file.custodian]}</dd>
        </div>
        <div>
          <dt>Witness on file</dt>
          <dd>{file.testimony === 'W-03' ? 'W-03 · identity sealed' : file.testimony}</dd>
        </div>
      </dl>
      <div className="inv-next-lead">
        <b>The next lead</b>
        <p>{file.firstLead}</p>
      </div>
      {file.verdict === 'archivist' && <ArchivistCassette />}
    </section>
  )
}

export function ClosingFileDownload({ id, className }: { id: EndingId; className: string }) {
  return (
    <button
      type="button"
      data-testid="download-closing-file"
      className={className}
      onClick={() => downloadClosingFile(id)}
    >
      <ArrowDownToLine size={15} /> Export closing file
    </button>
  )
}
