import type { AppId, WindowState } from '@/engine/types'

export interface Bounds {
  width: number
  height: number
}
export function viewportBounds(): Bounds {
  return typeof window === 'undefined'
    ? { width: 1280, height: 680 }
    : { width: window.innerWidth, height: Math.max(200, window.innerHeight - 107) }
}

export function constrainWindow(w: WindowState, bounds: Bounds): WindowState {
  const maxW = Math.max(1, bounds.width - 10),
    maxH = Math.max(1, bounds.height - 10)
  const width = Math.min(Math.max(310, w.w), maxW),
    height = Math.min(Math.max(224, w.h), maxH)
  return {
    ...w,
    x: Math.min(Math.max(5, w.x), Math.max(5, bounds.width - width - 5)),
    y: Math.min(Math.max(5, w.y), Math.max(5, bounds.height - height - 5)),
    w: width,
    h: height,
  }
}

export function openWindow(windows: WindowState[], app: AppId, bounds: Bounds): WindowState[] {
  const found = windows.find((w) => w.app === app)
  if (found && !found.min && frontWindow(windows) === app) return windows
  const lower = windows.filter((w) => w.app !== app).sort((a, b) => a.z - b.z)
  const ranks = new Map(lower.map((w, i) => [w.app, i + 1]))
  const z = lower.length + 1
  const ranked = windows.map((w) => (w.app === app ? { ...w, z, min: false } : { ...w, z: ranks.get(w.app)! }))
  if (found) return ranked
  const broad = app === 'casebook' || app === 'board' || app === 'orion'
  const width = Math.min(broad ? 1035 : 850, bounds.width * (broad ? 0.79 : 0.68))
  const height = Math.min(broad ? 760 : 675, bounds.height * (broad ? 0.9 : 0.83))
  const offset = (windows.length % 4) * 19
  const baseX = (bounds.width - width) * 0.49
  const next = constrainWindow(
    {
      app,
      x: Math.round(baseX + offset),
      y: Math.round((bounds.height - height) * 0.33 + offset),
      w: Math.round(width),
      h: Math.round(height),
      z,
      min: false,
      max: false,
    },
    bounds,
  )
  return [...ranked, next]
}

export function initialWindows(bounds: Bounds): WindowState[] {
  const created = openWindow(openWindow([], 'mail', bounds), 'casebook', bounds)
  return created.map((w) => (w.app === 'mail' ? { ...w, min: true } : w))
}

export function frontWindow(windows: WindowState[]) {
  return windows.filter((w) => !w.min).sort((a, b) => b.z - a.z)[0]?.app
}
