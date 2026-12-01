import { describe, expect, it } from 'vitest'
import { constrainWindow, frontWindow, initialWindows, openWindow } from './windowing'

const desktop = { width: 1440, height: 780 }

describe('NEXUS OS windows', () => {
  it('opens the Casebook in front of the minimized mailbox', () => {
    const initial = initialWindows(desktop)
    expect(frontWindow(initial)).toBe('casebook')
    expect(initial.find((w) => w.app === 'mail')?.min).toBe(true)
  })

  it('restores and raises an existing instance without losing its geometry', () => {
    const initial = initialWindows(desktop)
    const prior = initial.find((w) => w.app === 'mail')!
    const raised = openWindow(initial, 'mail', desktop)
    expect(raised.length).toBe(initial.length)
    expect(frontWindow(raised)).toBe('mail')
    expect(raised.find((w) => w.app === 'mail')).toMatchObject({ x: prior.x, y: prior.y, min: false })
    expect(openWindow(raised, 'mail', desktop)).toBe(raised)
  })

  it('keeps imported oversized or shifted windows inside a smaller display', () => {
    const [stored] = initialWindows(desktop)
    const clamped = constrainWindow(
      { ...stored, x: 9000, y: -4000, w: 8500, h: 4000 },
      { width: 810, height: 470 },
    )
    expect(clamped.x).toBeGreaterThanOrEqual(0)
    expect(clamped.y).toBeGreaterThanOrEqual(0)
    expect(clamped.x + clamped.w).toBeLessThanOrEqual(810)
    expect(clamped.y + clamped.h).toBeLessThanOrEqual(470)
  })

  it('keeps focus and layers bounded after an imported session', () => {
    const old = initialWindows(desktop).map((w, i) => ({ ...w, z: 99_999_999 + i }))
    const opened = openWindow(old, 'gallery', desktop)
    expect(frontWindow(opened)).toBe('gallery')
    expect(opened.map((w) => w.z).sort()).toEqual([1, 2, 3])
    expect(frontWindow(opened.map((w) => ({ ...w, min: true })))).toBeUndefined()
  })
})
