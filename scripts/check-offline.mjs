import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { runInNewContext } from 'node:vm'

// Exercise the generated worker with the exported files as its origin. This verifies the
// install, activation, offline navigation and media handlers independent of a web host.
const root = resolve('out')
const origin = 'https://escape.test'
const events = new Map()
const stores = new Map()
let online = true
let claimed = false
const pathname = (request) => new URL(typeof request === 'string' ? request : request.url, origin).pathname
async function network(request) {
  if (!online) throw new TypeError('Offline')
  const path = pathname(request)
  const bytes = await readFile(resolve(root, '.' + (path === '/' ? '/index.html' : path)))
  return new Response(bytes, {
    headers: { 'Content-Type': path.endsWith('.mp3') ? 'audio/mpeg' : 'application/octet-stream' },
  })
}
const caches = {
  async open(name) {
    if (!stores.has(name)) stores.set(name, new Map())
    const records = stores.get(name)
    return {
      async addAll(urls) {
        for (const url of urls) records.set(pathname(url), await network(url))
      },
      async match(request) {
        return records.get(pathname(request))?.clone()
      },
    }
  },
  async delete(name) {
    return stores.delete(name)
  },
  async keys() {
    return [...stores.keys()]
  },
}
const self = {
  location: { origin },
  addEventListener: (name, fn) => events.set(name, fn),
  skipWaiting: async () => {},
  clients: {
    claim: async () => {
      claimed = true
    },
  },
}
// Only the locally generated release worker is executed. This verifier never accepts supplied code.
runInNewContext(await readFile(resolve(root, 'sw.js'), 'utf8'), {
  self,
  caches,
  fetch: network,
  URL,
  Response,
  Headers,
})
await caches.open('escape-exe-static-old')
await caches.open('unrelated-site-cache')
for (const step of ['install', 'activate']) {
  let task
  events.get(step)({
    waitUntil(job) {
      task = job
    },
  })
  await task
}
assert(claimed)
assert(!stores.has('escape-exe-static-old'))
assert(stores.has('unrelated-site-cache'))
const edition = [...stores].find(([name]) => name.startsWith('escape-exe-static-'))[1]
assert(edition.size > 50)
online = false
async function request(path, mode = 'cors', range) {
  let promise
  const request = { url: origin + path, method: 'GET', mode, headers: new Headers(range ? { Range: range } : {}) }
  events.get('fetch')({
    request,
    respondWith(job) {
      promise = job
    },
  })
  return promise
}
assert.match(await (await request('/?daily=reconstruction', 'navigate')).text(), /ESCAPE\.EXE/i)
for (const path of edition.keys()) {
  const response = await request(path)
  assert.equal(response.status, 200)
  assert((await response.arrayBuffer()).byteLength > 0, path)
}
const mp3 = '/assets/apps/voice/c06a03.mp3'
const clip = await request(mp3, 'cors', 'bytes=150-349')
assert.equal(clip.status, 206)
assert.match(clip.headers.get('Content-Range'), /^bytes 150-349\//)
const original = await readFile(resolve(root, '.' + mp3))
assert.deepEqual(Buffer.from(await clip.arrayBuffer()), original.subarray(150, 350))
assert.equal((await request(mp3, 'cors', 'bytes=99999999-')).status, 416)
console.log(
  'Generated worker cached and retrieved ' +
    edition.size +
    ' release assets offline, recovered navigation, retained foreign caches and served seekable media.',
)
