import { test as base } from '@playwright/test'
import { stat, readFile } from 'node:fs/promises'
import { parseByteRange } from '../../lib/byte-range.mjs'
import { resolve, sep } from 'node:path'

// Some managed Chromium processes cannot open loopback sockets. In that profile the browser
// receives the unmodified production export from disk, with its own real IndexedDB and DOM.
export const test = base.extend({
  context: async ({ context }, runWithContext) => {
    if (process.env.ESCAPE_TEST_STATIC === '1') {
      const root = resolve('out')
      await context.route('https://escape.test/**', async (route) => {
        const url = new URL(route.request().url())
        let file = resolve(root, '.' + decodeURIComponent(url.pathname))
        if (file !== root && !file.startsWith(root + sep)) {
          await route.fulfill({ status: 404, body: '' })
          return
        }
        try {
          if ((await stat(file)).isDirectory()) file = resolve(file, 'index.html')
          const total = (await stat(file)).size
          const range = parseByteRange(route.request().headers().range, total)
          const headers = { 'Accept-Ranges': 'bytes' }
          if (range === null)
            await route.fulfill({ status: 416, headers: { 'Content-Range': 'bytes */' + total }, body: '' })
          else if (range)
            await route.fulfill({
              status: 206,
              contentType: file.endsWith('.mp3') ? 'audio/mpeg' : 'audio/wav',
              headers: { ...headers, 'Content-Range': `bytes ${range.start}-${range.end}/${total}` },
              body: (await readFile(file)).subarray(range.start, range.end + 1),
            })
          else await route.fulfill({ path: file, headers })
        } catch {
          await route.fulfill({ status: 404, body: 'No such asset' })
        }
      })
    }
    await runWithContext(context)
  },
})
export { expect } from '@playwright/test'
