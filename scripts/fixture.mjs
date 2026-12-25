import { createHash } from 'node:crypto'
import { repo } from '../src/latest.js'

export function fixture(version, ending = '\r\n') {
  const assets = []
  function append(name, size, sha) {
    assets.push({ name, state: 'uploaded', size, digest: 'sha256:' + sha,
      browser_download_url: `${repo}/releases/download/v${version}/${name}` })
  }
  for (const [suffix, size, hash] of [['setup.exe', 13, 'a'], ['portable.zip', 17, 'b']]) {
    const name = `qing-zip-${version}-${suffix}`
    const sha = hash.repeat(64)
    const line = sha + '  ' + name + ending
    append(name, size * 1048576, sha)
    append(name + '.sha256', line.length, createHash('sha256').update(line).digest('hex'))
  }
  return { draft: false, prerelease: false, published_at: '2026-12-25T00:00:00Z',
    tag_name: 'v' + version, assets }
}
