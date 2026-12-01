import { expect, it } from 'vitest'
import { parseByteRange } from '../../lib/byte-range.mjs'
it('serves whole, closed, open-ended and suffix ranges for sound recordings', () => {
  expect(parseByteRange(undefined, 100)).toBeUndefined()
  expect(parseByteRange('bytes=13-27', 100)).toEqual({ start: 13, end: 27 })
  expect(parseByteRange('bytes=50-', 100)).toEqual({ start: 50, end: 99 })
  expect(parseByteRange('bytes=-10', 100)).toEqual({ start: 90, end: 99 })
  expect(parseByteRange('bytes=0-200', 100)).toEqual({ start: 0, end: 99 })
})
it('rejects unsatisfiable and malformed byte requests consistently for local and offline playback', () => {
  for (const name of ['bytes=100-', 'bytes=80-10', 'bytes=-0', 'bytes=-', 'bytes=a-b'])
    expect(parseByteRange(name, 100)).toBeNull()
  expect(parseByteRange('bytes=0-1', 0)).toBeNull()
})
