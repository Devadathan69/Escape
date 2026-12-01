import { readdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { join, relative, resolve, sep } from 'node:path'
import { parseByteRange } from '../lib/byte-range.mjs'
const root = resolve('out')
const files = []
async function collect(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, e.name)
    if (e.isDirectory()) await collect(path)
    else if (!['sw.js', '404.html'].includes(e.name) && !e.name.endsWith('.map'))
      files.push('/' + relative(root, path).split(sep).join('/'))
  }
}
await collect(root)
files.sort()
const hash = createHash('sha256')
for (const f of files) hash.update(f).update(await readFile(join(root, f)))
const key = 'escape-exe-static-' + hash.digest('hex').slice(0, 16)
const worker = `${parseByteRange.toString()}
const CACHE=${JSON.stringify(key)};
const FILES=${JSON.stringify(files)};
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  for(let i=0;i<FILES.length;i+=12) await cache.addAll(FILES.slice(i,i+12));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys()) if(name.startsWith('escape-exe-static-') && name!==CACHE) await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=='GET'||url.origin!==self.location.origin)return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    if(event.request.mode==='navigate'){try{return await fetch(event.request)}catch{return (await cache.match('/index.html'))||Response.error()}}
    const saved=await cache.match(event.request,{ignoreSearch:true});
    if(!saved) return fetch(event.request);
    const header=event.request.headers.get('Range');
    if(!header) return saved;
    const bytes=await saved.arrayBuffer(), range=parseByteRange(header,bytes.byteLength);
    if(range===undefined)return new Response(bytes,{headers:saved.headers});
    if(range===null)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+bytes.byteLength}});
    const headers=new Headers(saved.headers);
    headers.delete('Content-Encoding');headers.set('Accept-Ranges','bytes');
    headers.set('Content-Length',String(range.end-range.start+1));
    headers.set('Content-Range','bytes '+range.start+'-'+range.end+'/'+bytes.byteLength);
    return new Response(bytes.slice(range.start,range.end+1),{status:206,headers});
  })());
});`
await writeFile(join(root, 'sw.js'), worker)
console.log('Offline edition prepared with ' + files.length + ' same-origin assets.')
