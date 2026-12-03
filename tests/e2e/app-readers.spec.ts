import type { Page } from '@playwright/test'
import { test, expect } from './browser'
import { campaignFixture } from '../fixtures/chapters'
import { simulate, ROUTES } from '../fixtures/campaign'
import { evaluate, freshSave, unique } from '../../engine/model'
import { fixtureAnswers } from '../../engine/validate'
import type { Save } from '../../engine/types'

async function resumeAtDesk(page: Page, save: Save) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Settings', exact: true }).click()
  const settings = page.getByRole('dialog', { name: 'Settings' })
  await settings.getByRole('button', { name: 'Saves', exact: true }).click()
  await settings.getByLabel('Import save file').setInputFiles({
    name: 'reading-room.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ format: 'ESCAPE.EXE', save })),
  })
  await settings.getByRole('button', { name: 'Import this save' }).click()
  await page.getByTestId('continue-investigation').click()
  await page.getByTestId('app-launcher').waitFor()
  if (!(await page.getByTestId('window-casebook').count())) {
    await page.getByRole('button', { name: 'Open Casebook', exact: true }).first().click()
  }
  await expect(page.getByTestId('window-casebook')).toBeVisible()
}

async function reopenedChapter(chapter: number) {
  const save = simulate(campaignFixture, ROUTES.archivist)
  return { ...save, chapter, pendingSummary: null, windows: [] }
}

async function launch(page: Page, id: string, name: string) {
  await page.getByTestId('app-launcher').click()
  await page
    .getByRole('region', { name: 'Application launcher' })
    .getByRole('button', { name, exact: true })
    .click()
  const win = page.getByTestId(`window-${id}`)
  await expect(win).toHaveAttribute('data-front', 'true')
  return win
}

test('an investigator enters the discovered folio key inside its archive wrapper', async ({ page }) => {
  const [chapter] = campaignFixture
  let save = freshSave('Investigator', true)
  for (const p of chapter.puzzles.slice(0, 2)) {
    for (const id of p.sources) {
      save = { ...save, seen: unique(save.seen, id), evidence: unique(save.evidence, id) }
    }
    const result = evaluate(p, fixtureAnswers(p), save, chapter)
    expect(result.ok).toBe(true)
    save = result.save
  }
  await resumeAtDesk(page, save)
  const archive = await launch(page, 'archive', 'Archive Viewer')
  await archive.getByRole('button', { name: /^Personal folio/ }).click()
  await archive.getByTestId('pin-c01a04').click()
  const key = archive.getByLabel('Wrapper index key')
  await key.fill('10000000')
  await archive.getByRole('button', { name: 'Unseal folio' }).click()
  await expect(archive.getByRole('status')).not.toBeEmpty()
  await key.fill('14082021')
  await archive.getByRole('button', { name: 'Unseal folio' }).click()
  await expect(archive.getByText('Folio unsealed')).toBeVisible()
  await archive.getByRole('button', { name: 'Folio insert · paper index', exact: true }).click()
  await expect(archive.getByRole('heading', { name: 'Folio insert · paper index' })).toBeVisible()
  await archive.getByRole('button', { name: /^Reading-room style card/ }).click()
  await archive.getByLabel('Select archive revision').selectOption('0')
  await archive.getByLabel('Compare archive source').selectOption('edition:1')
  await archive.getByText('Distinct terms', { exact: true }).click()
  await expect(archive.getByText(/Left only.*blue/)).toBeVisible()
  await expect(archive.getByText(/Right only.*green/)).toBeVisible()
})

test('camera frames change on scrub and a duplicated film strip repeats visually', async ({ page }) => {
  await resumeAtDesk(page, await reopenedChapter(3))
  const reader = await launch(page, 'cctv', 'CCTV Viewer')
  await reader.getByRole('button', { name: /^C2 public extract/ }).click()
  const picture = reader.locator('.nxv-plate svg')
  // Render the film itself at a fixed size, independent of document scroll or viewport clipping.
  const pixels = () =>
    picture.evaluate(async (svg) => {
      const frame = new Image()
      frame.src =
        'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg))
      await frame.decode()
      const canvas = document.createElement('canvas')
      canvas.width = 480
      canvas.height = 260
      canvas.getContext('2d')!.drawImage(frame, 0, 0, 480, 260)
      return canvas.toDataURL()
    })
  const first = await pixels()
  await reader.getByRole('button', { name: 'Next frame' }).click()
  await expect(reader.locator('.nxv-frame-caption')).toContainText('102')
  expect(await pixels()).not.toBe(first)
  const scrub = reader.getByRole('slider', { name: 'Scrub frame' })
  await scrub.focus()
  await scrub.press('ArrowRight')
  await scrub.press('ArrowRight')
  await expect(reader.locator('.nxv-frame-caption')).toContainText('104')
  expect(await pixels()).toBe(first)
  await reader.getByRole('button', { name: 'Play sequence' }).click()
  await reader.getByRole('button', { name: 'Pause sequence' }).click()
  await reader.getByRole('button', { name: /^Camera directory/ }).click()
  await reader.getByRole('button', { name: 'Next frame' }).click()
  await expect(reader.locator('.nxv-frame-caption')).toContainText('C2')
})

test('a timed research recording and ORION can be examined on the same device', async ({ page }) => {
  await resumeAtDesk(page, await reopenedChapter(6))
  const audio = await launch(page, 'audio', 'Audio Player')
  await audio.getByRole('button', { name: /^Relief Camp Hall.*chamber recorder/ }).click()
  await audio.getByRole('button', { name: 'Play recording' }).click()
  const player = audio.locator('audio')
  await expect.poll(() => player.evaluate((el) => (el as HTMLAudioElement).currentTime)).toBeGreaterThan(0)
  await audio.getByRole('button', { name: 'Pause recording' }).click()
  await audio.getByRole('button', { name: /Third bell.*door opens/i }).click()
  await expect
    .poll(() => player.evaluate((el) => (el as HTMLAudioElement).currentTime))
    .toBeGreaterThanOrEqual(22.9)
  await audio.getByLabel('Playback speed').selectOption('1.5')
  await expect.poll(() => player.evaluate((el) => (el as HTMLAudioElement).playbackRate)).toBe(1.5)
  const orion = await launch(page, 'orion', 'ORION Console')
  await orion.getByRole('button', { name: /^Relief Camp Hall · paired reconstructions/ }).click()
  await orion.getByRole('button', { name: 'Compare witnesses' }).click()
  await orion.getByLabel('Second source').selectOption('c06a03')
  await expect(orion.getByText('On-site consent recorder', { exact: true })).toBeVisible()
  await expect(orion.getByRole('progressbar')).toBeVisible()
  await orion.getByRole('button', { name: 'Review tasks' }).click()
  await expect(orion.locator('.nxv-related').first()).toBeVisible()
})

test('threaded mail links to its schedule and internal browser history stays on the device', async ({ page }) => {
  await resumeAtDesk(page, await reopenedChapter(1))
  const mail = await launch(page, 'mail', 'Mail')
  await mail.getByRole('button', { name: /^Archive handover/ }).click()
  await mail.getByRole('button', { name: /^Thread ·/ }).click()
  await expect(mail.getByRole('button', { name: 'Open threaded record' })).toBeVisible()
  await mail.getByRole('button', { name: 'Reading room opens', exact: true }).click()
  const calendar = page.getByTestId('window-calendar')
  await expect(calendar.getByRole('heading', { name: 'Reading room opens' })).toBeVisible()
  await calendar.getByLabel('Offset from the filed clock').selectOption('1')
  await expect(calendar.locator('.nxv-clock-tool b')).toHaveText('10:00')
  const browser = await launch(page, 'browser', 'Browser')
  const address = browser.getByLabel('Fictional address or search')
  await address.fill('register.gh')
  await address.press('Enter')
  await expect(browser.getByRole('heading', { name: 'Mazhakkunnu Evening Register' })).toBeVisible()
  await address.fill('webarchive.gh')
  await address.press('Enter')
  await browser.getByLabel('Site edition').selectOption('0')
  await expect(browser.locator('.nxv-web-page .nxv-body')).toContainText('blue tray')
  await browser.getByRole('button', { name: 'Previous page' }).click()
  await expect(browser.getByRole('heading', { name: 'Mazhakkunnu Evening Register' })).toBeVisible()
  await address.fill('outside.invalid')
  await address.press('Enter')
  await expect(browser.getByText('No matching internal pages')).toBeVisible()
  expect(new URL(page.url()).hostname).not.toBe('outside.invalid')
  const lightTable = await launch(page, 'gallery', 'Gallery')
  await lightTable.getByRole('button', { name: /^PRINT 17/ }).click()
  await lightTable.getByRole('button', { name: 'Zoom in' }).click()
  await expect(lightTable.locator('output')).toHaveText('125%')
  await lightTable.getByRole('button', { name: 'Rotate clockwise' }).click()
  await expect(lightTable.locator('.nxv-plate-transform')).toHaveAttribute('style', /90deg/)
  await lightTable.getByLabel('Compare with').selectOption('c01a12')
  await expect(lightTable.locator('.nxv-compares figure')).toHaveCount(2)
  await lightTable.getByRole('button', { name: 'Print metadata' }).click()
  await expect(lightTable.locator('.nxv-metadata')).toContainText('c01a03')
})
