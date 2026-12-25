import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdir, writeFile, rename, rm } from 'node:fs/promises'
import previous from '../src/release.json' with { type: 'json' }
import { api, repo, compare, describe, parseLatest } from '../src/latest.js'

const sync = process.argv.includes('--sync')
const headers = process.env.GH_TOKEN ? { Authorization: 'Bearer ' + process.env.GH_TOKEN } : {}
const response = await fetch(api, { headers, redirect: 'error', signal: AbortSignal.timeout(20000) })
assert.equal(response.status, 200, 'Latest release API returned ' + response.status)
const candidate = await parseLatest(await response.json())
const { version, release, setup, portable } = describe(candidate)
const expected = process.env.EXPECTED_TAG
if (expected) {
  assert.ok(expected.startsWith('v') && compare(version, expected.slice(1)) >= 0, 'Latest release has not caught up')
}
assert.ok(compare(version, previous.version) >= 0, 'Refusing downgrade')
if (!sync || version === previous.version) assert.deepEqual(candidate, previous, 'Snapshot mismatch')

const output = new URL('../qa-output/', import.meta.url)
const latest = `${repo}/releases/latest`

async function request(url, method = 'GET') {
  const response = await fetch(url, { method, signal: AbortSignal.timeout(120_000) })
  assert.equal(response.status, 200, `${url} returned HTTP ${response.status}`)
  assert.equal(new URL(response.url).protocol, 'https:')
  return response
}

async function verify(asset) {
  const { name, url, size, sha256 } = asset
  const checksumUrl = `${url}.sha256`
  assert.equal(url, `${repo}/releases/download/v${version}/${name}`)
  assert.match(sha256, /^[0-9a-f]{64}$/)
  const checksum = (await (await request(checksumUrl)).text()).trim()
  assert.equal(checksum, `${sha256}  ${name}`, `Checksum file mismatch for ${name}`)

  // Hash the exact file linked on the site without saving or running it.
  const response = await request(url)
  const hash = createHash('sha256')
  let bytes = 0
  for await (const chunk of response.body) {
    bytes += chunk.byteLength
    assert.ok(bytes <= size, `${name} exceeds its advertised size`)
    hash.update(chunk)
  }
  const digest = hash.digest('hex')
  assert.equal(bytes, size, `Incorrect download size for ${name}`)
  assert.equal(digest, sha256, `SHA-256 mismatch for ${name}`)
  console.log(`${name}  ${bytes} bytes  SHA-256 ${digest}`)
  return { name, url, checksumUrl, size: bytes, sha256: digest }
}

await mkdir(output, { recursive: true })
const report = { checkedAt: new Date().toISOString(), version, latest, release, ok: false }
try {
  // GitHub's public latest link tracks the stable release without an API token.
  const current = await request(latest, 'HEAD')
  assert.equal(current.url, release, `Expected ${release}, found ${current.url}`)
  report.assets = await Promise.all([verify(setup), verify(portable)])
  if (sync) {
    const target = new URL('../src/release.json', import.meta.url)
    const temp = new URL(target.href + '.' + process.pid + '.tmp')
    try {
      await writeFile(temp, JSON.stringify(candidate, null, 2) + '\n', { flag: 'wx' })
      await rename(temp, target)
    } finally {
      await rm(temp, { force: true })
    }
  }
  report.ok = true
} finally {
  await writeFile(new URL('release.json', output), JSON.stringify(report, null, 2) + '\n')
}
