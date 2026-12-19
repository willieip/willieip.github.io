// Publish the active game files only. Old releases can remain in the Pages repo.
import { createHash } from 'node:crypto'
import { lstatSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'

const web = new URL('../', import.meta.url)
const dist = new URL('./dist/', import.meta.url)
const index = readFileSync(new URL('index.html', web))
const html = index.toString('utf8')
const files = new Map([['index.html', index]])

// Both local script URLs and absolute social preview URLs point into assets/.
const refs = html.matchAll(/\b(?:src|href|content)\s*=\s*["'](?:https:\/\/sewardparktabletennis\.com\/|\.?\/)?(assets\/[^"']+)["']/gi)
if (!lstatSync(new URL('assets/', web)).isDirectory()) throw new Error('Expected an assets directory')
for (const [, path] of refs) {
  if (files.has(path)) continue
  const match = /^assets\/[\w.-]+-([0-9a-f]{12})\.[a-z0-9]+$/.exec(path)
  if (!match) throw new Error('Unexpected asset path ' + path)
  const url = new URL(path, web)
  if (!lstatSync(url).isFile()) throw new Error('Expected a regular file ' + path)
  const data = readFileSync(url)
  const hash = createHash('sha256').update(data).digest('hex')
  if (!hash.startsWith(match[1])) throw new Error('Content hash mismatch for ' + path)
  files.set(path, data)
}

const paths = [...files.keys()]
if (!paths.some(p => p.startsWith('assets/game-') && p.endsWith('.js')) ||
    !paths.some(p => p.startsWith('assets/models-') && p.endsWith('.js')) ||
    !paths.some(p => p.startsWith('assets/group-photo-'))) {
  throw new Error('Game entry point, models or link preview missing')
}

// This directory belongs exclusively to the build. Only replace it after validation.
rmSync(dist, { recursive: true, force: true })
mkdirSync(new URL('assets/', dist), { recursive: true })
for (const [path, bytes] of files) writeFileSync(new URL(path, dist), bytes)
console.log('Prepared ' + files.size + ' files for sewardparktabletennis.com')
