'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import {
  ArrowUpRight,
  Bell,
  BellDot,
  Check,
  ChevronRight,
  Grid2X2,
  HardDrive,
  Home,
  Keyboard,
  Layers,
  Monitor,
  Moon,
  Search,
  Settings2,
  Trophy,
  X,
} from 'lucide-react'
import type { AppId, WindowState } from '@/engine/types'
import { useGame, actions } from '@/stores/game'
import { audioCue } from '@/lib/audio'
import { appIcon, availableApps, NexusMark, pad, programs } from './identity'
import { AppWindow } from './AppWindow'
import { frontWindow, initialWindows, openWindow, viewportBounds } from './windowing'
import type { PanelName } from './TitleScreen'

interface Props {
  home: () => void
  panel: (name: PanelName) => void
  daily: () => void
  blocked: boolean
}
type MenuName = 'launcher' | 'windows' | 'notifications' | 'context' | null
type Message = { text: string; stamp: string }

function clock(seconds: number) {
  const minutes = (20 * 60 + 14 + Math.floor(seconds / 60)) % (24 * 60)
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`
}

const desktopIcons: AppId[] = ['casebook', 'files', 'mail', 'board', 'bin']
const pinnedApps: AppId[] = ['casebook', 'mail', 'files', 'board']

export function Desktop({ home, panel, daily, blocked }: Props) {
  const chapter = useGame((s) => s.chapter),
    save = useGame((s) => s.save)
  const storageIssue = useGame((s) => s.storageIssue)
  const area = useRef<HTMLDivElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const [bounds, setBounds] = useState(viewportBounds)
  const [focusIds, setFocusIds] = useState<Partial<Record<AppId, { id: string; revision: number }>>>({})
  const [menu, setMenu] = useState<MenuName>(null)
  const [query, setQuery] = useState('')
  const [context, setContext] = useState({ x: 0, y: 0 })
  const [messages, setMessages] = useState<Message[]>([])
  const [toast, setToast] = useState('')
  const [unread, setUnread] = useState(false)
  const dismissTimer = useRef<number | undefined>(undefined)
  const windows = save.windows
  const latest = useRef(windows)
  useEffect(() => {
    latest.current = windows
  }, [windows])
  const write = useCallback((update: (all: WindowState[]) => WindowState[]) => {
    const next = update(latest.current)
    if (next === latest.current) return
    latest.current = next
    actions.updateWindows(next)
  }, [])
  const openApp = useCallback(
    (app: AppId, id?: string) => {
      if (id) setFocusIds((prev) => ({ ...prev, [app]: { id, revision: (prev[app]?.revision ?? 0) + 1 } }))
      setMenu(null)
      setQuery('')
      write((all) => openWindow(all, app, bounds))
    },
    [bounds, write],
  )
  const focusWindow = useCallback((app: AppId) => write((all) => openWindow(all, app, bounds)), [bounds, write])
  const patch = (app: AppId, delta: Partial<WindowState>) =>
    write((all) => all.map((w) => (w.app === app ? { ...w, ...delta } : w)))
  const close = (app: AppId) => {
    setFocusIds((prev) => {
      const next = { ...prev }
      delete next[app]
      return next
    })
    write((all) => all.filter((w) => w.app !== app))
  }
  const toggle = (name: MenuName) => {
    setMenu((old) => (old === name ? null : name))
    setQuery('')
    if (name === 'notifications') setUnread(false)
  }
  const toPanel = (name: PanelName) => {
    setMenu(null)
    panel(name)
  }
  const apps = availableApps(chapter, save.maxChapter)
  const front = frontWindow(windows)
  const dock = [...pinnedApps, ...windows.map((w) => w.app).filter((a) => !pinnedApps.includes(a))]
  const stage =
    save.chapter >= 11
      ? 'orion'
      : save.chapter === 9
        ? 'blackout'
        : save.chapter >= 6
          ? 'archive'
          : save.chapter >= 4
            ? 'corporate'
            : 'research'

  useEffect(() => {
    const element = area.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setBounds({ width: entry.contentRect.width, height: entry.contentRect.height })
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (menu === 'launcher') search.current?.focus()
  }, [menu])

  useEffect(() => {
    const unsub = useGame.subscribe((state, previous) => {
      let text = ''
      if (state.save.chapter !== previous.save.chapter) {
        setFocusIds({})
        if (state.save.windows.length === 0)
          queueMicrotask(() => {
            const current = useGame.getState().save
            if (current.chapter === state.save.chapter && current.windows.length === 0)
              actions.updateWindows(initialWindows(viewportBounds()))
          })
      }
      if (state.notice && state.notice !== previous.notice) text = state.notice
      else if (state.save.chapter !== previous.save.chapter && state.chapter)
        text = `Mounted Case ${pad(state.save.chapter)} · ${state.chapter.title}`
      if (!text) return
      setMessages((list) => [{ text, stamp: clock(state.save.playtime) }, ...list].slice(0, 15))
      setUnread(true)
      setToast(text)
      window.clearTimeout(dismissTimer.current)
      dismissTimer.current = window.setTimeout(() => setToast(''), 3800)
    })
    return () => {
      unsub()
      window.clearTimeout(dismissTimer.current)
    }
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (blocked || document.querySelector('dialog[open]') || useGame.getState().save.pendingSummary !== null)
        return
      if (event.key === 'Escape') {
        setMenu(null)
        setQuery('')
        return
      }
      if (!event.altKey || event.ctrlKey || event.metaKey) return
      const key = event.key.toLowerCase()
      const keyApps: Record<string, AppId> = { '1': 'casebook', '2': 'mail', '3': 'files', b: 'board' }
      if (keyApps[key]) {
        event.preventDefault()
        openApp(keyApps[key])
        return
      }
      if (key === 'l') {
        event.preventDefault()
        setMenu((m) => (m === 'launcher' ? null : 'launcher'))
        setQuery('')
      }
      if (key === ']') {
        event.preventDefault()
        const list = latest.current
        if (list.length) {
          const current = frontWindow(list)
          const index = list.findIndex((w) => w.app === current)
          openApp(list[(index + 1) % list.length].app)
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [blocked, openApp])

  return (
    <main className="nx-desktop" data-stage={stage} aria-label="NEXUS OS desktop">
      <header className="nx-systembar">
        <button
          className="nx-brand nx-desktop-brand"
          onClick={home}
          aria-label="Return to title screen"
          title="Return to title screen"
        >
          <NexusMark size={25} />
          <span>
            NEXUS<span className="nx-brand-os">OS</span>
          </span>
        </button>
        <div className="nx-breadcrumb">
          <i />
          <span>Case {pad(save.chapter)}</span>
          <ChevronRight size={12} />
          <strong>{chapter?.title ?? 'Opening case'}</strong>
        </div>
        <div className="nx-tray">
          <span className="nx-session-status" title={storageIssue || 'Progress saves on this device'}>
            <i />
            {storageIssue ? 'Temporary session' : 'Local session'}
          </span>
          <button aria-label="Settings" onClick={() => toPanel('settings')} className="nx-iconbtn">
            <Settings2 size={17} />
          </button>
          <button
            aria-label="Notifications"
            aria-expanded={menu === 'notifications'}
            className="nx-iconbtn"
            onClick={() => toggle('notifications')}
          >
            {unread ? <BellDot size={17} /> : <Bell size={17} />}
          </button>
          <span className="nx-clock" title="Mazhakkunnu workstation time">
            {clock(save.playtime)}
            <small> IST</small>
          </span>
        </div>
      </header>
      <div
        className="nx-workarea"
        ref={area}
        onContextMenu={(e) => {
          if ((e.target as Element).closest('.nx-window,button,input,textarea')) return
          e.preventDefault()
          const rect = e.currentTarget.getBoundingClientRect()
          setContext({
            x: Math.max(4, Math.min(e.clientX - rect.left, bounds.width - 220)),
            y: Math.max(4, Math.min(e.clientY - rect.top, bounds.height - 190)),
          })
          setMenu('context')
        }}
      >
        <div className="nx-wallpaper" aria-hidden="true" />
        <div className="nx-desktop-shortcuts" aria-label="Desktop shortcuts">
          {desktopIcons.map((app) => (
            <button
              key={app}
              onClick={() => openApp(app)}
              className={`nx-shortcut nx-tone-${programs[app].tone}`}
              aria-label={`Open ${programs[app].name}`}
            >
              <span>{appIcon(app, 24)}</span>
              <small>{programs[app].name}</small>
            </button>
          ))}
        </div>
        <div className="nx-wallpaper-caption" aria-hidden="true">
          <span>MAZHAKKUNNU / {stage.toUpperCase()}</span>
          <strong>{chapter?.device || 'Research workstation'}</strong>
        </div>
        <AnimatePresence initial={false}>
          {[...windows]
            .sort((a, b) => a.z - b.z)
            .map((w, i) => (
              <AppWindow
                key={`${save.chapter}/${w.app}`}
                win={w}
                stack={i + 1}
                front={front === w.app}
                reduced={save.settings.reducedMotion}
                bounds={bounds}
                focusId={focusIds[w.app]?.id}
                focusRevision={focusIds[w.app]?.revision}
                openApp={openApp}
                focus={() => focusWindow(w.app)}
                update={(delta) => patch(w.app, delta)}
                close={() => close(w.app)}
              />
            ))}
        </AnimatePresence>
        {!windows.some((w) => !w.min) && (
          <div className="nx-empty-workspace">
            <NexusMark size={34} />
            <div>
              <span className="nx-eyebrow">Case {pad(save.chapter)}</span>
              <h2>{chapter?.title}</h2>
              <p>{chapter?.objective}</p>
              <button className="nx-btn nx-btn-secondary" onClick={() => openApp('casebook')}>
                Open Casebook <ArrowUpRight size={14} />
              </button>
            </div>
          </div>
        )}
        {menu && (
          <button
            className="nx-popover-backdrop"
            aria-label="Dismiss menu"
            tabIndex={-1}
            onClick={() => setMenu(null)}
          />
        )}
        {menu === 'context' && (
          <div
            className="nx-popover nx-context-menu"
            aria-label="Desktop menu"
            style={{ left: context.x, top: context.y }}
          >
            <button onClick={() => openApp('casebook')}>{appIcon('casebook')}Open Casebook</button>
            <button
              onClick={() => {
                write((list) => list.map((w) => ({ ...w, min: true })))
                setMenu(null)
              }}
            >
              <Monitor size={16} />
              Show desktop
            </button>
            <button onClick={() => toPanel('settings')}>
              <Settings2 size={16} />
              Settings
            </button>
            <button onClick={() => toPanel('shortcuts')}>
              <Keyboard size={16} />
              Keyboard shortcuts
            </button>
          </div>
        )}
        {menu === 'launcher' && (
          <section className="nx-popover nx-launcher" aria-label="Application launcher">
            <div className="nx-pop-heading">
              <div>
                <span className="nx-eyebrow">NEXUS OS</span>
                <h2>Applications</h2>
              </div>
              <button className="nx-iconbtn" aria-label="Close launcher" onClick={() => setMenu(null)}>
                <X size={17} />
              </button>
            </div>
            <label className="nx-app-search">
              <Search size={15} />
              <input
                ref={search}
                aria-label="Search applications"
                placeholder="Find an application"
                value={query}
                onChange={(e) => setQuery(e.currentTarget.value)}
              />
            </label>
            <div className="nx-app-grid">
              {apps
                .filter((app) =>
                  `${programs[app].name} ${programs[app].purpose}`.toLowerCase().includes(query.toLowerCase()),
                )
                .map((app) => (
                  <button
                    className={`nx-app-entry nx-tone-${programs[app].tone}`}
                    key={app}
                    onClick={() => openApp(app)}
                    aria-label={programs[app].name}
                  >
                    <i>{appIcon(app, 19)}</i>
                    <span>
                      <strong>{programs[app].name}</strong>
                      <small>{programs[app].purpose}</small>
                    </span>
                  </button>
                ))}
              {!apps.some((app) =>
                `${programs[app].name} ${programs[app].purpose}`.toLowerCase().includes(query.toLowerCase()),
              ) && <p className="nx-none">No matching applications.</p>}
            </div>
            <div className="nx-launcher-bottom">
              <button onClick={() => toPanel('chapters')}>
                <HardDrive size={14} />
                Case files
              </button>
              <button onClick={() => toPanel('collection')}>
                <Trophy size={14} />
                Collection
              </button>
              <button onClick={() => toPanel('shortcuts')}>
                <Keyboard size={14} />
                Shortcuts
              </button>
              <button onClick={home}>
                <Home size={14} />
                Title
              </button>
            </div>
          </section>
        )}
        {menu === 'windows' && (
          <section className="nx-popover nx-switcher" aria-label="Open applications">
            <div className="nx-pop-heading">
              <h2>Open windows</h2>
              <button className="nx-iconbtn" aria-label="Close window switcher" onClick={() => setMenu(null)}>
                <X size={16} />
              </button>
            </div>
            {windows.length ? (
              [...windows]
                .sort((a, b) => b.z - a.z)
                .map((w) => (
                  <button
                    key={w.app}
                    onClick={() => openApp(w.app)}
                    className={`nx-switch-row nx-tone-${programs[w.app].tone}`}
                  >
                    {appIcon(w.app)}
                    <span>{programs[w.app].name}</span>
                    <small>{w.min ? 'Minimized' : w.app === front ? 'Focused' : 'Open'}</small>
                  </button>
                ))
            ) : (
              <p className="nx-none">Open an application in the launcher.</p>
            )}
          </section>
        )}
        {menu === 'notifications' && (
          <aside className="nx-popover nx-notifications" aria-label="Notification center">
            <div className="nx-pop-heading">
              <h2>Notifications</h2>
              <button className="nx-iconbtn" aria-label="Close notifications" onClick={() => setMenu(null)}>
                <X size={16} />
              </button>
            </div>
            {messages.map((m, i) => (
              <div className="nx-notice" key={`${m.stamp}/${i}`}>
                <span>{m.stamp} IST</span>
                <p>{m.text}</p>
              </div>
            ))}
            <div className="nx-notice">
              <span>NEXUS OS · CASE {pad(save.chapter)}</span>
              <p>{chapter?.objective || 'Case archive mounted.'}</p>
              <button onClick={() => openApp('casebook')}>
                Open Casebook <ChevronRight size={13} />
              </button>
            </div>
          </aside>
        )}
        {toast && menu !== 'notifications' && (
          <div className="nx-toast" role="status">
            <Check size={16} />
            <span>{toast}</span>
            <button aria-label="Dismiss notification" onClick={() => setToast('')}>
              <X size={13} />
            </button>
          </div>
        )}
      </div>
      <footer className="nx-taskbar" aria-label="Taskbar">
        <button
          className={`nx-launch-button${menu === 'launcher' ? ' nx-selected' : ''}`}
          data-testid="app-launcher"
          aria-expanded={menu === 'launcher'}
          onClick={() => {
            audioCue('click')
            toggle('launcher')
          }}
        >
          <Grid2X2 size={17} />
          <span>Applications</span>
        </button>
        <span className="nx-task-divider" />
        <div className="nx-task-apps">
          {dock.map((app) => (
            <button
              data-testid={`task-${app}`}
              aria-label={programs[app].name}
              title={programs[app].name}
              className={`nx-task-app nx-tone-${programs[app].tone}`}
              data-active={front === app}
              data-open={windows.some((w) => w.app === app)}
              onClick={() => openApp(app)}
              key={app}
            >
              {appIcon(app, 17)}
              <span>{programs[app].name}</span>
            </button>
          ))}
        </div>
        <button
          className="nx-task-switch"
          onClick={() => toggle('windows')}
          title="Switch windows"
          aria-label="Switch windows"
          aria-expanded={menu === 'windows'}
        >
          <Layers size={17} />
          <span>{windows.length}</span>
        </button>
        <button className="nx-desktop-daily" onClick={daily}>
          <Moon size={15} />
          <span>Daily case</span>
        </button>
      </footer>
    </main>
  )
}
