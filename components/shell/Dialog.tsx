'use client'

import { useEffect, useId, useRef } from 'react'
import type { ReactNode } from 'react'
import { X } from 'lucide-react'

export function Dialog({
  title,
  label,
  children,
  close,
  wide = false,
}: {
  title: string
  label?: string
  children: ReactNode
  close: () => void
  wide?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => {
    const element = ref.current
    if (element && !element.open) element.showModal()
    return () => {
      if (element?.open) element.close()
    }
  }, [])
  return (
    <dialog
      className={`nx-dialog${wide ? ' nx-wide-dialog' : ''}`}
      aria-labelledby={titleId}
      ref={ref}
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          const r = event.currentTarget.getBoundingClientRect()
          if (
            event.clientX < r.left ||
            event.clientX > r.right ||
            event.clientY < r.top ||
            event.clientY > r.bottom
          )
            close()
        }
      }}
    >
      <header className="nx-dialog-head">
        <div>
          {label && <div className="nx-eyebrow">{label}</div>}
          <h2 id={titleId}>{title}</h2>
        </div>
        <button type="button" className="nx-iconbtn nx-close" onClick={close} aria-label="Close dialog">
          <X size={19} />
        </button>
      </header>
      <div className="nx-dialog-body">{children}</div>
    </dialog>
  )
}
