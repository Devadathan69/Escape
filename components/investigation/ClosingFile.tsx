'use client'

import { ArrowDownToLine } from 'lucide-react'
import { continuationFile, CUSTODIANS, type EndingId } from '@/engine/endings'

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
