import { expect, test } from './browser'
import type { Download, Locator, Page } from '@playwright/test'

async function start(page: Page) {
  await page.goto('/')
  await page.getByTestId('begin-investigation').click()
  await page.getByTestId('connect-workstation').click()
  await expect(page.getByTestId('window-casebook')).toBeVisible()
}

async function launch(page: Page, app: string, title: string) {
  await page.getByTestId('app-launcher').click()
  const launcher = page.getByRole('region', { name: 'Application launcher' })
  await launcher.getByRole('button', { name: title, exact: true }).click()
  const window = page.getByTestId('window-' + app)
  await expect(window).toHaveAttribute('data-front', 'true')
  return window
}

async function bounds(locator: Locator) {
  const box = await locator.boundingBox()
  if (!box) throw new Error('Expected a visible workstation control.')
  return box
}

async function fileFirstFinding(page: Page) {
  const book = page.getByTestId('window-casebook')
  await book.getByTestId('puzzle-c01p01').click()
  await book.getByTestId('source-c01a01').click()
  const mail = page.getByTestId('window-mail')
  const pin = mail.getByTestId('pin-c01a01')
  await pin.click()
  await expect(pin).toContainText(/pinned/i)
  await page.getByTestId('task-casebook').click()
  await book.getByRole('button', { name: 'The night of the house survey' }).click()
  await book.getByTestId('submit-puzzle').click()
  await expect(book.getByTestId('puzzle-complete')).toBeVisible()
}

async function openSaves(page: Page) {
  await page.getByRole('button', { name: 'Settings', exact: true }).click()
  const settings = page.getByRole('dialog', { name: 'Settings' })
  await settings.getByRole('button', { name: 'Saves', exact: true }).click()
  return settings
}

async function downloadBytes(download: Download) {
  const stream = await download.createReadStream()
  if (!stream) throw new Error('The save download did not produce a readable file.')
  const chunks: Buffer[] = []
  for await (const part of stream) chunks.push(Buffer.from(part))
  return Buffer.concat(chunks)
}

test.describe('Desktop workstation', () => {
  test('drags, resizes, maximizes, restores, switches and closes an application', async ({ page }) => {
    await start(page)
    const book = page.getByTestId('window-casebook')
    const mail = page.getByTestId('window-mail')
    await expect(book).toHaveAttribute('data-front', 'true')
    await expect(mail).toBeHidden()

    await page.getByTestId('task-mail').click()
    await expect(mail).toHaveAttribute('data-front', 'true')
    const title = mail.getByLabel(/Mail title bar/)
    const header = await bounds(title)
    const initial = await bounds(mail)
    const startX = header.x + 70
    const startY = header.y + header.height / 2
    await page.mouse.move(startX, startY)
    await page.mouse.down()
    await page.mouse.move(startX + 52, startY + 27, { steps: 5 })
    await page.mouse.up()
    await expect.poll(async () => (await bounds(mail)).x).toBeGreaterThan(initial.x + 30)
    await expect.poll(async () => (await bounds(mail)).y).toBeGreaterThan(initial.y + 10)

    const moved = await bounds(mail)
    await title.focus()
    await title.press('Shift+ArrowLeft')
    await expect.poll(async () => (await bounds(mail)).width).toBeLessThan(moved.width - 10)
    const resized = await bounds(mail)
    await mail.getByRole('button', { name: 'Maximize Mail', exact: true }).click()
    await expect.poll(async () => (await bounds(mail)).width).toBeGreaterThan(resized.width + 20)
    await mail.getByRole('button', { name: 'Restore Mail', exact: true }).click()
    await expect.poll(async () => Math.round((await bounds(mail)).width)).toBe(Math.round(resized.width))

    await mail.getByRole('button', { name: 'Minimize Mail', exact: true }).click()
    await expect(mail).toBeHidden()
    await expect(book).toHaveAttribute('data-front', 'true')
    await page.getByRole('button', { name: 'Switch windows' }).click()
    await page
      .getByRole('region', { name: 'Open applications' })
      .getByRole('button', { name: /Mail.*Minimized/ })
      .click()
    await expect(mail).toHaveAttribute('data-front', 'true')
    await page.keyboard.press('Alt+3')
    await expect(page.getByTestId('window-files')).toHaveAttribute('data-front', 'true')
    await page.getByTestId('task-mail').click()
    await mail.getByRole('button', { name: 'Close Mail', exact: true }).click()
    await expect(mail).toHaveCount(0)
    await expect(book).toBeVisible()
  })

  test('uses the folder tree, mail attachment and calendar revisions', async ({ page }) => {
    await start(page)
    await page.getByTestId('task-files').click()
    const files = page.getByTestId('window-files')
    await files.getByRole('button', { name: 'Folders', exact: true }).click()
    await files.getByRole('button', { name: 'Home', exact: true }).click()
    await files.getByRole('button', { name: 'Receipts', exact: true }).click()
    await files.getByRole('button', { name: /The lamp shop ticket/ }).click()
    await files.getByRole('button', { name: 'Metadata', exact: true }).click()
    await expect(files.getByText('Personal errand receipt', { exact: true })).toBeVisible()
    await files.getByRole('button', { name: 'Parent folder', exact: true }).click()
    await expect(files.getByRole('button', { name: 'Receipts', exact: true })).toBeVisible()

    await page.getByTestId('task-mail').click()
    const mail = page.getByTestId('window-mail')
    await mail.getByLabel('Search all mail').fill('Archive handover')
    await mail.getByRole('button', { name: /^Archive handover/ }).click()
    await mail.getByRole('button', { name: 'Filing headers' }).click()
    await expect(mail.getByText('desk-1-mail-offline', { exact: true })).toBeVisible()
    await mail.getByRole('button', { name: /Thread/ }).click()
    await expect(mail.getByText(/Receipt countersigned/)).toBeVisible()
    await mail.getByRole('button', { name: 'Reading room opens' }).click()
    const calendar = page.getByTestId('window-calendar')
    await expect(calendar.getByRole('heading', { name: 'Reading room opens' })).toBeVisible()
    await calendar.getByLabel('Offset from the filed clock').selectOption('1')
    await expect(calendar.getByText('10:00', { exact: true })).toBeVisible()
    await calendar.getByLabel('Find appointments').fill('Daybook')
    await calendar.getByRole('button', { name: /Daybook/ }).click()
    await calendar.getByRole('button', { name: 'Editions' }).click()
    await expect(calendar.getByText(/Revision 3.*held room/)).toBeVisible()
    await expect(calendar.getByText(/Revision 4.*free/)).toBeVisible()
  })

  test('inspects an authored photograph and plays a locally filed recording', async ({ page }) => {
    await start(page)
    const gallery = await launch(page, 'gallery', 'Gallery')
    await gallery.getByRole('button', { name: /PRINT 17/ }).click()
    const print = gallery.getByRole('img', { name: /Scan of an original paper print/i })
    await expect(print).toBeVisible()
    await expect(print).toHaveAttribute('src', /print-17\.svg/)
    await gallery.getByRole('button', { name: 'Zoom in' }).click()
    await expect(gallery.getByText('125%', { exact: true })).toBeVisible()
    await gallery.getByRole('button', { name: 'Rotate clockwise' }).click()
    await gallery.getByRole('button', { name: 'Annotations' }).click()
    await expect(gallery.getByText('Print annotation', { exact: true })).toBeVisible()
    await gallery.getByLabel('Compare with').selectOption('desk-1-gallery-test')
    await expect(gallery.locator('figure')).toHaveCount(2)
    await gallery.getByRole('button', { name: 'Fit', exact: true }).click()
    await expect(gallery.getByText('100%', { exact: true })).toBeVisible()
    await gallery.getByRole('button', { name: 'Print metadata' }).click()
    await expect(gallery.getByText('c01a03', { exact: true })).toBeVisible()

    const audio = await launch(page, 'audio', 'Audio Player')
    await audio.getByRole('button', { name: /^Reading-room line check/ }).click()
    await expect(audio.getByRole('heading', { name: 'Reading-room line check' })).toBeVisible()
    await expect(audio.getByRole('button', { name: /The rain has stopped/ })).toBeVisible()
    await audio.getByRole('button', { name: 'Play recording' }).click()
    await expect(audio.getByRole('button', { name: 'Pause recording' })).toBeVisible()
    await audio.getByLabel('Playback speed').selectOption('1.5')
    await expect(audio.getByLabel('Playback speed')).toHaveValue('1.5')
    await audio.getByRole('button', { name: 'Pause recording' }).click()
    await expect(audio.getByRole('button', { name: 'Play recording' })).toBeVisible()
  })

  test('keeps commands and typed site addresses inside the fictional device', async ({ page, context }) => {
    const outside: string[] = []
    await context.route('**://outside.invalid/**', async (route) => {
      outside.push(route.request().url())
      await route.abort()
    })
    await start(page)
    const desktopUrl = page.url()
    const terminal = await launch(page, 'terminal', 'Terminal')
    const field = terminal.getByLabel('Fictional terminal command')
    async function command(line: string) {
      await field.fill(line)
      await field.press('Enter')
      return terminal.locator('.nxv-console section pre').last()
    }
    await expect(await command('help')).toContainText('built-in vocabulary')
    await expect(await command('weather-radar')).toContainText('Unknown desk command')
    await expect(await command('cat c01a10')).toContainText('Record unavailable')
    await expect(await command('cd /Home/Receipts')).toHaveText('/Home/Receipts')
    await expect(await command('ls')).toContainText('The lamp shop ticket')
    await expect(await command('cat c01a11')).toContainText('Ticket 411. Your emergency lamp is ready.')
    await expect(await command('history')).toContainText('weather-radar')
    await command('clear')
    await expect(terminal.locator('.nxv-console section pre')).toHaveCount(0)
    await expect(await command('status')).toContainText('Pinned case evidence across devices: 0')

    const browser = await launch(page, 'browser', 'Browser')
    const address = browser.getByLabel('Fictional address or search')
    await address.fill('directory.asterion.gh')
    await address.press('Enter')
    await expect(browser.getByRole('heading', { name: 'Employee directory' })).toBeVisible()
    await address.fill('https://outside.invalid/reading-room')
    await address.press('Enter')
    await expect(browser.getByText('No matching internal pages', { exact: true })).toBeVisible()
    await expect(page).toHaveURL(desktopUrl)
    expect(context.pages()).toHaveLength(1)
    expect(outside).toEqual([])
  })

  test('round-trips a downloaded save, preserves notes on refresh and rejects invalid imports', async ({
    page,
  }) => {
    await start(page)
    await fileFirstFinding(page)
    await page.getByTestId('task-mail').click()
    await page.getByTestId('window-mail').getByTestId('pin-c01a01').click()
    const board = page.getByTestId('window-board')
    const note = 'Check the print border against the album caption.'
    const noteField = board.getByLabel(/Investigator['’]s note/i)
    await noteField.fill(note)

    let settings = await openSaves(page)
    await settings.getByRole('button', { name: 'Accessibility' }).click()
    await settings.getByRole('switch', { name: 'High contrast' }).check()
    await settings.getByRole('button', { name: 'Saves', exact: true }).click()
    const downloaded = page.waitForEvent('download')
    await settings.getByRole('button', { name: 'Export JSON' }).click()
    const download = await downloaded
    expect(download.suggestedFilename()).toBe('escape-exe-save.json')
    const bytes = await downloadBytes(download)
    const exported = JSON.parse(bytes.toString('utf8'))
    expect(exported.format).toBe('ESCAPE.EXE')
    expect(exported.save.completed).toContain('c01p01')
    expect(exported.save.evidence).toContain('c01a01')
    expect(exported.save.notes.c01a01).toBe(note)

    await settings.getByLabel('Import save file').setInputFiles({
      name: 'unsupported.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify({ format: 'ESCAPE.EXE', save: { version: 999 } })),
    })
    await settings.getByRole('button', { name: 'Import this save' }).click()
    await expect(settings.getByText(/Invalid or unsupported save/)).toBeVisible()
    await settings.getByRole('button', { name: 'Reset', exact: true }).click()
    await expect(settings.getByRole('alert')).toContainText('Erase your entire local investigation')
    await settings.getByRole('button', { name: 'Cancel', exact: true }).click()
    await settings.getByRole('button', { name: 'Close dialog' }).click()
    await expect(noteField).toHaveValue(note)

    settings = await openSaves(page)
    await settings.getByRole('button', { name: 'Reset', exact: true }).click()
    await settings.getByRole('button', { name: 'Erase all progress' }).click()
    await expect(page.getByTestId('begin-investigation')).toBeVisible()
    settings = await openSaves(page)
    await settings.getByLabel('Import save file').setInputFiles({
      name: 'escape-exe-save.json',
      mimeType: 'application/json',
      buffer: bytes,
    })
    await settings.getByRole('button', { name: 'Import this save' }).click()
    await page.getByTestId('continue-investigation').click()
    await expect(page.getByTestId('window-board')).toBeVisible()
    await page.reload()
    await page.getByTestId('continue-investigation').click()
    await expect(page.locator('html')).toHaveAttribute('data-nx-contrast', 'true')

    const book = page.getByTestId('window-casebook')
    await page.getByTestId('task-casebook').click()
    await book.getByRole('button', { name: 'Resolved', exact: true }).click()
    await book.getByTestId('puzzle-c01p01').click()
    await expect(book.getByTestId('puzzle-complete')).toBeVisible()
    await book.getByTestId('source-c01a01').click()
    await page.getByTestId('window-mail').getByTestId('pin-c01a01').click()
    await expect(noteField).toHaveValue(note)
  })
})

test.describe('Phone workstation', () => {
  test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true })

  test('files a finding and manually links two records using taps and the app switcher', async ({ page }) => {
    await page.goto('/')
    await page.getByTestId('begin-investigation').tap()
    await page.getByTestId('connect-workstation').tap()
    const book = page.getByTestId('window-casebook')
    await book.getByTestId('puzzle-c01p01').tap()
    await book.getByRole('button', { name: 'His first day at Varsha Records' }).tap()
    await book.getByTestId('submit-puzzle').tap()
    await expect(book.getByRole('status')).toContainText(/inspect and pin/i)
    for (let count = 1; count <= 3; count++) {
      await book.getByTestId('reveal-hint').tap()
      await expect(book.getByText(count + '/3', { exact: true })).toBeVisible()
    }
    await book.getByTestId('reveal-solution').tap()
    await expect(book.locator('.inv-solution')).toHaveText('The night of the house survey')
    await book.getByTestId('source-c01a01').tap()
    const mail = page.getByTestId('window-mail')
    await expect(book).toBeHidden()
    await expect(mail).toBeVisible()
    await mail.getByTestId('pin-c01a01').tap()
    await page.getByRole('button', { name: 'Switch windows' }).tap()
    await page
      .getByRole('region', { name: 'Open applications' })
      .getByRole('button', { name: /Casebook/ })
      .tap()
    await book.getByRole('button', { name: 'His first day at Varsha Records' }).tap()
    await book.getByTestId('submit-puzzle').tap()
    await expect(book.getByRole('status')).toContainText(/night Nikhil describes/i)
    await book.getByRole('button', { name: 'The night of the house survey' }).tap()
    await book.getByTestId('submit-puzzle').tap()
    await expect(book.getByTestId('puzzle-complete')).toBeVisible()
    await book.getByRole('button', { name: 'Return to open leads' }).tap()
    await expect(book.getByTestId('puzzle-c01p02')).toBeVisible()

    await page.getByTestId('task-mail').tap()
    await mail.getByRole('button', { name: 'Back to list' }).tap()
    await mail.getByRole('button', { name: /^Your Lower Junction desk receipt/ }).tap()
    const receipt = mail.getByTestId('pin-c01a08')
    await receipt.tap()
    await expect(receipt).toContainText(/pinned/i)
    await receipt.tap()
    const board = page.getByTestId('window-board')
    await board.getByLabel('Evidence to connect').selectOption('c01a01')
    await board.getByRole('button', { name: 'Link', exact: true }).tap()
    await expect(board.getByRole('button', { name: 'Unlink Anu, keep the original' })).toBeVisible()
    await expect(page.locator('.nx-window:visible')).toHaveCount(1)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true)
  })
})
