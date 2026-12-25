import test from 'node:test'
import assert from 'node:assert/strict'
import { parseLatest, compare } from '../src/latest.js'
import { fixture } from './fixture.mjs'

test('numeric order', () => {
  assert.ok(compare('0.10.0', '0.9.9') > 0)
  assert.ok(compare('1.5.19', '2.0.0') < 0)
  assert.equal(compare('1.0.0', '1.0.0'), 0)
})

for (const ending of ['', '\n', '\r\n']) {
  test('checksum ending ' + JSON.stringify(ending), async () => {
    const data = fixture('1.2.3', ending)
    data.assets.unshift({ name: 'qing-zip-1.2.3-engine-sources.zip' })
    const result = await parseLatest(data)
    assert.equal(result.setup.sha256, 'a'.repeat(64))
    assert.equal(result.portable.size, 17 * 1048576)
  })
}

for (const [label, change] of Object.entries({
  draft: d => { d.draft = true },
  prerelease: d => { d.prerelease = true },
  unpublished: d => { d.published_at = null },
  'rc tag': d => { d.tag_name += '-rc1' },
  'invalid version': d => { d.tag_name = 'v1.00.0' },
  duplicate: d => d.assets.push(d.assets[0]),
  'missing package': d => d.assets.splice(2, 1),
  'missing sidecar': d => d.assets.pop(),
  'partial upload': d => { d.assets[2].state = 'starter' },
  'other host': d => { d.assets[0].browser_download_url = 'https://example.org/fake.exe' },
  'bad checksum URL': d => { d.assets[3].browser_download_url += '?x' },
  'bad size': d => { d.assets[0].size = -3 },
  'wrong algorithm': d => { d.assets[0].digest = 'md5:' + 'a'.repeat(32) },
  'checksum disagreement': d => { d.assets[1].digest = d.assets[3].digest },
  'missing digest': d => { delete d.assets[2].digest },
  'checksum size': d => { d.assets[3].size += 1 }
})) {
  test('reject ' + label, async () => {
    const data = fixture('1.2.3')
    change(data)
    await assert.rejects(parseLatest(data))
  })
}
