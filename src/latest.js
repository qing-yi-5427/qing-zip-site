export const repo = 'https://github.com/qing-yi-5427/qing-zip'
export const api = 'https://api.github.com/repos/qing-yi-5427/qing-zip/releases/latest'

function parts(version) {
  if (typeof version !== 'string' || !/^(0|[1-9]\d{0,8})(\.(0|[1-9]\d{0,8})){2}$/.test(version)) {
    throw Error('Expected a stable x.y.z version')
  }
  return version.split('.').map(Number)
}

export function compare(a, b) {
  const left = parts(a), right = parts(b)
  return left[0] - right[0] || left[1] - right[1] || left[2] - right[2]
}

export function describe({ version, setup, portable }) {
  parts(version)
  function asset(suffix, { size, sha256 }) {
    const name = `qing-zip-${version}-${suffix}`
    if (!Number.isSafeInteger(size) || size <= 0 || typeof sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(sha256)) {
      throw Error(`Invalid size or digest for ${name}`)
    }
    return { name, url: `${repo}/releases/download/v${version}/${name}`, size, sha256 }
  }
  return { version, release: `${repo}/releases/tag/v${version}`,
    setup: asset('setup.exe', setup), portable: asset('portable.zip', portable) }
}

export async function parseLatest(data) {
  const { tag_name: tag, assets } = data
  if (data.draft !== false || data.prerelease !== false || !data.published_at ||
      typeof tag !== 'string' || !tag.startsWith('v') || !Array.isArray(assets)) {
    throw Error('Expected a published stable release')
  }
  const version = tag.slice(1)
  parts(version)
  function find(name) {
    const matches = assets.filter(item => item.name === name)
    const item = matches[0]
    if (matches.length !== 1 || item.state !== 'uploaded' ||
        item.browser_download_url !== `${repo}/releases/download/${tag}/${name}` ||
        typeof item.digest !== 'string' || !/^sha256:[a-f0-9]{64}$/.test(item.digest)) {
      throw Error(`Missing, ambiguous or invalid asset: ${name}`)
    }
    return { size: item.size, sha256: item.digest.slice(7) }
  }
  const snapshot = { version, setup: find(`qing-zip-${version}-setup.exe`),
    portable: find(`qing-zip-${version}-portable.zip`) }
  const { setup, portable } = describe(snapshot)
  // GitHub download redirects aren't CORS-readable. Check the digest of
  // each expected checksum file against the API without downloading binaries.
  for (const { name, sha256 } of [setup, portable]) {
    const checksum = find(name + '.sha256')
    const line = sha256 + '  ' + name
    const ending = ['', '\n', '\r\n'][checksum.size - line.length]
    if (ending === undefined) throw Error(`Invalid checksum size for ${name}`)
    const bytes = new TextEncoder().encode(line + ending)
    const digest = await crypto.subtle.digest('SHA-256', bytes)
    const hex = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('')
    if (hex !== checksum.sha256) throw Error(`Checksum mismatch for ${name}`)
  }
  return snapshot
}
