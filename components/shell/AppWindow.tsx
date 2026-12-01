'use client'

import dynamic from 'next/dynamic'
import { useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { motion, useIsPresent, useReducedMotion } from 'motion/react'
import { Copy, Minus, Square, X } from 'lucide-react'
import type { AppId, WindowState } from '@/engine/types'
import { appIcon, programs } from './identity'
import { constrainWindow, type Bounds } from './windowing'

const loading = () => (
  <div className="nx-loading" role="status">
    <span /> Opening application…
  </div>
)
const VirtualApp = dynamic(() => import('@/components/apps/VirtualApp'), { loading })
const Investigation = dynamic(() => import('@/components/investigation/Investigation'), { loading })

interface Props {
  win: WindowState
  stack: number
  front: boolean
  reduced: boolean
  bounds: Bounds
  focusId?: string
  focusRevision?: number
  openApp: (app: AppId, id?: string) => void
  focus: () => void
  update: (patch: Partial<WindowState>) => void
  close: () => void
}

type Gesture = { id: number; kind: 'move' | 'resize'; x: number; y: number; rect: WindowState }

export function AppWindow({
  win,
  stack,
  bounds,
  front,
  reduced,
  focusId,
  focusRevision,
  openApp,
  focus,
  update,
  close,
}: Props) {
  const systemReduced = useReducedMotion()
  const present = useIsPresent()
  const still = reduced || systemReduced
  const gesture = useRef<Gesture | null>(null)
  const [preview, setPreview] = useState<WindowState | null>(null)
  const rect = constrainWindow(preview ?? win, bounds)
  const maximized = win.max
  const begin = (e: PointerEvent<HTMLElement>, kind: Gesture['kind']) => {
    const target = e.target as Element
    if (e.button !== 0 || windowsMobile() || maximized || target.closest('.nx-window-controls')) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    gesture.current = { id: e.pointerId, kind, x: e.clientX, y: e.clientY, rect }
  }
  const position = (e: PointerEvent<HTMLElement>, g: Gesture) => {
    const dx = e.clientX - g.x,
      dy = e.clientY - g.y
    return constrainWindow(
      g.kind === 'move'
        ? { ...g.rect, x: g.rect.x + dx, y: g.rect.y + dy }
        : { ...g.rect, w: g.rect.w + dx, h: g.rect.h + dy },
      bounds,
    )
  }
  const move = (e: PointerEvent<HTMLElement>) => {
    const g = gesture.current
    if (g?.id === e.pointerId) setPreview(position(e, g))
  }
  const end = (e: PointerEvent<HTMLElement>) => {
    const g = gesture.current
    if (g?.id !== e.pointerId) return
    const next = position(e, g)
    update({ x: next.x, y: next.y, w: next.w, h: next.h })
    gesture.current = null
    setPreview(null)
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId)
  }
  const keyboard = (e: KeyboardEvent<HTMLElement>) => {
    if (e.target !== e.currentTarget || maximized || windowsMobile()) return
    const keys: Record<string, [number, number]> = {
      ArrowLeft: [-20, 0],
      ArrowRight: [20, 0],
      ArrowUp: [0, -20],
      ArrowDown: [0, 20],
    }
    const delta = keys[e.key]
    if (!delta) return
    e.preventDefault()
    const next = constrainWindow(
      e.shiftKey
        ? { ...rect, w: rect.w + delta[0], h: rect.h + delta[1] }
        : { ...rect, x: rect.x + delta[0], y: rect.y + delta[1] },
      bounds,
    )
    update({ x: next.x, y: next.y, w: next.w, h: next.h })
  }
  const common = {
    onPointerMove: move,
    onPointerUp: end,
    onPointerCancel: () => {
      gesture.current = null
      setPreview(null)
    },
  }
  const info = programs[win.app]
  const contentProps = { app: win.app, openApp, focusId }
  return (
    <motion.section
      initial={still ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: still ? 1 : 0, y: still ? 0 : 2 }}
      transition={{ duration: still ? 0 : 0.12 }}
      className={`nx-window${maximized ? ' nx-maximized' : ''}`}
      data-front={front && present}
      data-minimized={win.min}
      data-testid={present ? `window-${win.app}` : undefined}
      aria-label={`${info.name} window`}
      aria-hidden={!present || win.min || undefined}
      inert={!present || undefined}
      style={{
        left: rect.x,
        top: rect.y,
        width: rect.w,
        height: rect.h,
        zIndex: present ? stack : 0,
        pointerEvents: present ? undefined : 'none',
      }}
      onFocusCapture={focus}
      onPointerDownCapture={focus}
    >
      <header
        className="nx-window-bar"
        tabIndex={0}
        aria-label={`${info.name} title bar. Arrow keys move the window, Shift and arrow keys resize it.`}
        onKeyDown={keyboard}
        onPointerDown={(e) => begin(e, 'move')}
        onDoubleClick={(e) => {
          if (!(e.target as Element).closest('button') && !windowsMobile()) update({ max: !maximized })
        }}
        {...common}
      >
        <div className={`nx-window-name nx-tone-${info.tone}`}>
          {appIcon(win.app, 16)}
          <strong>{info.name}</strong>
        </div>
        <div className="nx-window-handle" aria-hidden="true" />
        <div className="nx-window-controls">
          <button onClick={() => update({ min: true })} aria-label={`Minimize ${info.name}`} title="Minimize">
            <Minus size={14} />
          </button>
          <button
            onClick={() => update({ max: !maximized })}
            aria-label={`${maximized ? 'Restore' : 'Maximize'} ${info.name}`}
            title={maximized ? 'Restore' : 'Maximize'}
            className="nx-max-button"
          >
            {maximized ? <Copy size={12} /> : <Square size={12} />}
          </button>
          <button className="nx-win-close" onClick={close} aria-label={`Close ${info.name}`} title="Close">
            <X size={15} />
          </button>
        </div>
      </header>
      <div className="nx-window-content">
        {win.app === 'casebook' || win.app === 'board' ? (
          <Investigation key={focusRevision ?? 0} {...contentProps} />
        ) : (
          <VirtualApp key={focusRevision ?? 0} {...contentProps} />
        )}
      </div>
      {!maximized && (
        <div className="nx-resize-grip" aria-hidden="true" onPointerDown={(e) => begin(e, 'resize')} {...common} />
      )}
    </motion.section>
  )
}

const windowsMobile = () => window.matchMedia('(max-width: 760px)').matches
