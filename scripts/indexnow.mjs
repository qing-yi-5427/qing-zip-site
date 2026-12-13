import assert from 'node:assert/strict'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { guides } from '../src/guides.mjs'

const args = process.argv.slice(2)
if (args.length > 1 || (args.length && args[0] !== '--check')) {
  throw Error('Usage: npm run indexnow [-- --check]')
}

const site = 'https://qingzip.qyvega.top/'
const host = new URL(site).hostname
const endpoint = 'https://api.indexnow.org/indexnow'
const options = () => ({ redirect: 'error', signal: AbortSignal.timeout(60_000) })
async function get(url) {
  const response = await fetch(url, options())
  assert.equal(response.status, 200, `${url} returned HTTP ${response.status}`)
  return response.text()
}

// The host's IndexNow proof is a public, plain-text file at the site root.
const assets = new URL('../public/', import.meta.url)
const proofs = (await readdir(assets)).filter(name => /^[a-f0-9]{32}\.txt$/.test(name))
assert.equal(proofs.length, 1, 'Expected one IndexNow verification file')
const key = proofs[0].slice(0, -4)
const keyLocation = site + proofs[0]
assert.equal((await readFile(new URL(proofs[0], assets), 'utf8')).trim(), key)
assert.equal((await get(keyLocation)).trim(), key, 'Public proof mismatch')

// Reject missing, duplicate or unexpected entries before fetching any page.
const sitemap = site + 'sitemap.xml'
const xml = await get(sitemap)
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1])
const paths = ['', 'guides/', ...guides.map(g => 'guides/' + g.slug + '/')]
const expected = ['', 'en/'].flatMap(prefix => paths.map(path => site + prefix + path))
assert.equal(new Set(urlList).size, urlList.length, 'Duplicate sitemap entry')
assert.deepEqual(new Set(urlList), new Set(expected), 'Unexpected sitemap URLs')
for (let i = 0; i < urlList.length; i += 4) {
  await Promise.all(urlList.slice(i, i + 4).map(async url => {
    const html = await get(url)
    assert.ok(html.includes(`<link rel="canonical" href="${url}">`), 'Invalid canonical: ' + url)
  }))
}
console.log(`Verified IndexNow proof and ${urlList.length} canonical pages on ${host}`)

if (args[0] !== '--check') {
  const output = new URL('../qa-output/', import.meta.url)
  await mkdir(output, { recursive: true })
  const response = await fetch(endpoint, {
    ...options(),
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host, key, keyLocation, urlList })
  })
  const status = response.status
  const receipt = {
    submittedAt: new Date().toISOString(), endpoint, host, sitemap,
    urlList, status, accepted: [200, 202].includes(status)
  }
  await writeFile(new URL('indexnow.json', output), JSON.stringify(receipt, null, 2) + '\n')
  assert.ok(receipt.accepted, 'IndexNow returned HTTP ' + status)
  console.log(`IndexNow HTTP ${status} for ${urlList.length} URLs. Indexing remains unconfirmed.`)
}
