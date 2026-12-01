import type { Page } from '@playwright/test'
import { test, expect } from './browser'
import { campaignFixture } from '../fixtures/chapters'
import { fixtureAnswers } from '../../engine/validate'
import { nightmareCheck } from '../../engine/variants'
import type { Artifact, Puzzle } from '../../engine/types'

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
  await pin.click()
  await expect(pin).toContainText(/pinned/i)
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
      page.on('pageerror', (e) => errors.push(e.message))
      await enter(page, completionist)
      const book = page.getByTestId('window-casebook')
      for (const c of campaign) {
        await test.step('Resolve case ' + c.n + ' · ' + c.title, async () => {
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
              await submit(
                page,
                p,
                completionist && p.id === 'c12p11' ? 'Deposit with archivist' : undefined,
                extra?.answer,
              )
              if (index !== remaining.length - 1) {
                await expect(book.getByTestId('puzzle-complete')).toBeVisible()
                await book.getByRole('button', { name: 'Return to open leads' }).click()
              }
            })
          }
          await expect(page.getByTestId('chapter-summary')).toBeVisible()
          if (c.n < 12) await page.getByTestId('advance-chapter').click()
          else {
            await expect(
              page.getByRole('heading', { name: completionist ? 'The Archivist' : 'The Truth', exact: true }),
            ).toBeVisible()
            await page.getByTestId('finish-campaign').click()
          }
        })
      }
      expect(errors).toEqual([])
    },
  )
