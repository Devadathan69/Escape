import type { Page } from '@playwright/test'
import { test, expect } from './browser'
import { campaignFixture } from '../fixtures/chapters'
import { fixtureAnswers } from '../../engine/validate'
import { nightmareCheck } from '../../engine/variants'
import type { Artifact, Puzzle } from '../../engine/types'
import { crossingAt } from '../../engine/narrative'
import { readFile } from 'node:fs/promises'

async function enter(page: Page, nightmare: boolean) {
  await page.goto('/')
  await page.getByTestId('begin-investigation').click()
  if (nightmare) await page.getByRole('radio', { name: /Nightmare/i }).check()
  await page.getByTestId('connect-workstation').click()
  await expect(page.getByTestId('window-casebook')).toBeVisible()
}
async function collect(page: Page, a: Artifact) {
  const book = page.getByTestId('window-casebook')
  await book.getByTestId('source-' + a.id).click()
  const front = page.locator('.nx-window[data-front="true"]')
  const pin = front.getByTestId('pin-' + a.id)
  if (a.hidden) {
    const reveal = front.getByRole('button', { name: /reveal directory/i })
    if (await reveal.isVisible()) await reveal.click()
  }
  if (a.deleted) {
    const restore = front.getByRole('button', { name: /restore record/i })
    await expect(restore.or(pin)).toBeVisible()
    if (await restore.isVisible()) await restore.click()
  }
  await expect(pin).toBeVisible()
  if (!(await pin.textContent())?.includes('Pinned')) await pin.click()
  await expect(pin).toContainText(/pinned/i)
  if (a.id === 'c01a03') {
    await expect(front.getByTestId('live-caption')).toContainText('No residence at this address.')
    await front.getByText('Caption revision history', { exact: true }).click()
    await expect(front.getByText('Our house, Ward Five', { exact: true })).toBeVisible()
  }
  await front.getByRole('button', { name: /^Close / }).click()
}
async function submit(page: Page, p: Puzzle, choice?: string, creator?: string) {
  const book = page.getByTestId('window-casebook')
  const answers = choice ? [choice] : fixtureAnswers(p),
    options = p.options ?? []
  if (p.mode === 'text') await book.getByTestId('answer-text').fill(answers[0])
  else if (p.mode === 'classify') {
    for (const [i, v] of answers.entries()) await book.getByTestId('classify-' + i).selectOption(v)
  } else {
    for (const v of answers)
      await book.getByTestId((p.mode === 'order' ? 'order-add-' : 'choice-') + options.indexOf(v)).click()
  }
  if (creator) await book.getByTestId('nightmare-source').selectOption(creator)
  await book.getByTestId('submit-puzzle').click()
}

async function alignCameras(page: Page) {
  await page.getByTestId('source-c03a03').click()
  const cameras = page.getByTestId('window-cctv')
  await cameras.getByRole('button', { name: 'Compare camera clocks' }).click()
  await cameras.getByRole('button', { name: 'File clock correction' }).click()
  await expect(cameras.getByText('Find the instant Bindu catches the umbrella in both feeds.')).toBeVisible()
  await cameras.getByRole('button', { name: 'Next C2 lobby frame' }).click()
  await cameras.getByRole('button', { name: 'Previous C4 east frame' }).click()
  const offset = cameras.getByRole('slider', { name: 'C2 clock adjustment in minutes' })
  await offset.press('ArrowLeft')
  await offset.press('ArrowLeft')
  await cameras.getByRole('button', { name: 'File clock correction' }).click()
  await expect(cameras.getByRole('button', { name: 'Clock correction filed' })).toBeDisabled()
  await cameras.getByRole('button', { name: 'Close CCTV Viewer', exact: true }).click()
}
test.describe.configure({ mode: 'parallel' })
for (const completionist of [false, true])
  test(
    completionist
      ? 'all optional discoveries on Nightmare reach The Archivist through the twelve devices'
      : 'a player can investigate and file every mandatory lead across all twelve devices',
    async ({ page }) => {
      test.setTimeout(14 * 60 * 1000)
      const campaign = campaignFixture
      const exhibits = new Map(campaign.flatMap((c) => c.artifacts).map((a) => [a.id, a]))
      const pinned = new Set<string>(),
        errors: string[] = []
      const story = completionist
        ? { photo: 'family', witness: 'protected', echo: 'provisional', transfer: 'split' }
        : { photo: 'press', witness: 'named', echo: 'correct', transfer: 'bindery' }
      page.on('pageerror', (e) => errors.push(e.message))
      await enter(page, completionist)
      const book = page.getByTestId('window-casebook')
      if (!completionist) {
        await book.getByTestId('transmission-c01a16').click()
        const audio = page.getByTestId('window-audio')
        await expect(audio.getByTestId('pin-c01a16')).toBeVisible()
        await audio.getByRole('button', { name: 'Play recording' }).click()
        await expect
          .poll(() => audio.locator('audio').evaluate((player) => (player as HTMLAudioElement).currentTime))
          .toBeGreaterThan(0)
        await audio.getByRole('button', { name: 'Close Audio Player', exact: true }).click()
      }
      for (const c of campaign) {
        await test.step('Resolve case ' + c.n + ' · ' + c.title, async () => {
          if (c.n === 3) {
            const id = completionist ? 'c03a16' : 'c03a17'
            await book.getByTestId('transmission-' + id).click()
            const inbox = page.getByTestId('window-mail')
            await expect(inbox.getByTestId('pin-' + id)).toBeVisible()
            await inbox.getByRole('button', { name: 'Close Mail', exact: true }).click()
          }
          if (c.n === 11)
            await expect(book.getByTestId('transmission-' + (completionist ? 'c11a17' : 'c11a16'))).toBeVisible()
          const remaining = c.puzzles.filter((p) => !p.optional)
          if (completionist) remaining.splice(remaining.length - 1, 0, ...c.puzzles.filter((p) => p.optional))
          for (const [index, p] of remaining.entries()) {
            await test.step(p.id + ' ' + p.title, async () => {
              await book.getByTestId('puzzle-' + p.id).click()
              for (const id of p.sources) {
                if (pinned.has(id)) continue
                await collect(page, exhibits.get(id)!)
                pinned.add(id)
              }
              const extra = completionist ? nightmareCheck(p, c) : null
              if (!completionist && p.id === 'c03p02') await alignCameras(page)
              else
                await submit(
                  page,
                  p,
                  completionist && p.id === 'c12p11' ? 'Deposit with archivist' : undefined,
                  extra?.answer,
                )
              if (index !== remaining.length - 1) {
                await expect(book.getByTestId('puzzle-complete')).toBeVisible()
                await book.getByRole('button', { name: 'Return to open leads' }).click()
                if (!completionist && p.id === 'c03p06') {
                  await book.getByTestId('transmission-c03a19').click()
                  const camera = page.getByTestId('window-cctv')
                  await camera.getByRole('button', { name: 'Next frame' }).click()
                  await expect(camera.locator('.nxv-frame-caption')).toContainText('patched coat')
                  await camera.getByRole('button', { name: 'Close CCTV Viewer' }).click()
                }
              }
            })
          }
          const summary = page.getByTestId('chapter-summary')
          await expect(summary).toBeVisible()
          if (c.n < 12) {
            const crossing = crossingAt(c.n)
            if (crossing) {
              await expect(summary.getByTestId('advance-chapter')).toBeDisabled()
              await summary.getByTestId(`story-${crossing.id}-${story[crossing.id]}`).click()
              await summary.getByTestId(`story-commit-${crossing.id}`).click()
              await expect(summary.getByTestId('story-' + crossing.id)).toContainText('Decision filed')
            }
            await summary.getByTestId('advance-chapter').click()
          } else {
            await expect(
              page.getByRole('heading', { name: completionist ? 'The Archivist' : 'The Truth', exact: true }),
            ).toBeVisible()
            await expect(summary.getByTestId('ending-variant')).toHaveText(
              completionist ? 'Unsigned Relay' : 'Counterfoil 20',
            )
            if (completionist) {
              const tape = summary.getByTestId('archivist-cassette')
              await tape.getByText('The cassette from 2004', { exact: true }).click()
              await expect(tape.getByLabel('Old cassette')).toBeVisible()
              await summary.getByTestId('finish-campaign').click()
            }
          }
        })
      }
      if (!completionist) {
        const download = page.waitForEvent('download')
        await page.getByTestId('download-closing-file').click()
        const closingFile = JSON.parse(await readFile((await (await download).path())!, 'utf8'))
        expect(closingFile).toMatchObject({
          case: 'house-no-17',
          verdict: 'truth',
          custodian: 'bindery',
          testimony: 'Bindu Varghese',
        })
        await page.getByTestId('open-ending-timeline').click()
        await page.getByTestId('fork-finale').click()
        await page.getByTestId('confirm-fork').click()
        await expect(page.getByRole('main', { name: 'NEXUS OS desktop' })).toHaveCount(1)
        const finale = campaign[11].puzzles.filter((p) => ['c12p09', 'c12p10', 'c12p11', 'c12p12'].includes(p.id))
        for (const p of finale) {
          await book.getByTestId('puzzle-' + p.id).click()
          for (const id of p.sources) await collect(page, exhibits.get(id)!)
          await submit(page, p, p.id === 'c12p11' ? 'Restrict ORION' : undefined)
          if (p.id !== 'c12p12') await book.getByRole('button', { name: 'Return to open leads' }).click()
        }
        await expect(page.getByRole('heading', { name: 'The Guardian', exact: true })).toBeVisible()
        await expect(page.getByTestId('ending-variant')).toHaveText('Civic Control')
        await page.getByTestId('finish-campaign').click()
        await page.reload()
        await page.getByRole('button', { name: 'Collection', exact: true }).click()
        await expect(page.getByRole('button', { name: 'Endings 2/100' })).toBeVisible()
      }
      expect(errors).toEqual([])
    },
  )
