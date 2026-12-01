import type { Page } from '@playwright/test'
import { test, expect } from './browser'
import { dailyCase } from '../../components/investigation/daily'

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

async function verifyExport(page: Page, orientation: 'portrait' | 'landscape') {
  await page.getByTestId(`share-${orientation}`).click()
  const receiving = page.waitForEvent('download')
  await page.getByTestId('share-download').click()
  const file = await receiving
  expect(file.suggestedFilename()).toMatch(new RegExp(`-${orientation}\\.png$`))
  const stream = await file.createReadStream()
  if (!stream) throw new Error('The result card download did not contain an image stream.')
  const pieces: Buffer[] = []
  for await (const part of stream) pieces.push(Buffer.from(part))
  const png = Buffer.concat(pieces)
  expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a')
  const [width, height] = orientation === 'portrait' ? [1080, 1920] : [1920, 1080]
  expect(png.readUInt32BE(16)).toBe(width)
  expect(png.readUInt32BE(20)).toBe(height)
  const tones = await page.evaluate(async (encoded) => {
    const picture = new Image()
    picture.src = `data:image/png;base64,${encoded}`
    await picture.decode()
    const canvas = document.createElement('canvas')
    canvas.width = 96
    canvas.height = 96
    const context = canvas.getContext('2d')
    if (!context) return 0
    context.drawImage(picture, 0, 0, 96, 96)
    const pixels = context.getImageData(0, 0, 96, 96).data
    const shades = new Set<number>()
    for (let i = 0; i < pixels.length; i += 4)
      shades.add((pixels[i] >> 4) * 256 + (pixels[i + 1] >> 4) * 16 + (pixels[i + 2] >> 4))
    return shades.size
  }, png.toString('base64'))
  expect(tones).toBeGreaterThan(12)
}

test('a shared daily case resumes on mobile and exports both illustrated result-card sizes', async ({ page }) => {
  test.setTimeout(120_000)
  const seed = 'river-archive-53'
  const investigation = dailyCase(seed)
  await page.goto(`/?daily=${seed}`)
  await expect(page.getByRole('dialog', { name: investigation.title })).toBeVisible()
  await page.getByTestId('daily-submit').click()
  await expect(page.getByText('Choose a finding and cite the records that establish it.')).toBeVisible()
  await page.getByRole('button', { name: 'Read a hint' }).click()
  await expect(page.getByText(investigation.stages[0].hint)).toBeVisible()

  for (const [index, stage] of investigation.stages.entries()) {
    if (index === 1) {
      await page.reload()
      await expect(page.getByText(investigation.stages[0].finding, { exact: true })).toBeVisible()
    }
    await expect(page.getByRole('heading', { name: stage.title, exact: true })).toBeVisible()
    for (const id of stage.proof) {
      await page.getByTestId(`daily-record-${id}`).click()
      await page.getByTestId(`daily-proof-${id}`).click()
    }
    const answer = stage.choices.indexOf(stage.answer)
    if (index === 0) {
      await page.getByTestId(`daily-answer-${(answer + 1) % stage.choices.length}`).click()
      await page.getByTestId('daily-submit').click()
      await expect(
        page.getByText('The cited records and finding do not establish this conclusion together.', {
          exact: false,
        }),
      ).toBeVisible()
    }
    await page.getByTestId(`daily-answer-${answer}`).click()
    await page.getByTestId('daily-submit').click()
  }

  await expect(page.getByTestId('daily-finished')).toBeVisible()
  await page.getByTestId('daily-share').click()
  const url = new URL(await page.getByRole('textbox', { name: 'Challenge URL' }).inputValue())
  expect(url.searchParams.get('daily')).toBe(seed)
  await verifyExport(page, 'portrait')
  await verifyExport(page, 'landscape')
  await page
    .getByRole('dialog', { name: 'Investigation result card' })
    .getByRole('button', { name: 'Close dialog' })
    .click()
  await page.reload()
  await expect(page.getByTestId('daily-finished')).toBeVisible()
  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)
  expect(fits).toBe(true)
})
