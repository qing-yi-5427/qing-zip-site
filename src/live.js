async function refreshDownloads() {
  const json = document.querySelector('script[type="application/ld+json"]')
  const seo = JSON.parse(json.textContent)
  const response = await fetch(api, { credentials: 'omit', cache: 'no-store', redirect: 'error',
    referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(4500) })
  if (!response.ok) throw Error('Release API unavailable')
  const { version, release, setup, portable } = describe(await parseLatest(await response.json()))
  if (compare(version, seo.softwareVersion) <= 0) return

  // Prepare all edits before touching either download.
  const edits = []
  function set(selector, key, value) {
    const node = document.querySelector(selector)
    if (!node) throw Error('Missing ' + selector)
    edits.push(() => { node[key] = value })
  }
  set('.release', 'href', release)
  set('.release [data-version]', 'textContent', 'v' + version)
  set('#download [data-version]', 'textContent', 'v' + version)
  set('[data-asset="setup"]', 'href', setup.url)
  set('.command', 'textContent', `Get-FileHash -Algorithm SHA256 -LiteralPath '.\\${setup.name}'`)
  set('[data-notices]', 'href', `${repo}/blob/v${version}/licenses/THIRD-PARTY-NOTICES.txt`)
  for (const [key, asset] of Object.entries({ setup, portable })) {
    const pkg = `[data-package="${key}"] `
    set(pkg + '.btn', 'href', asset.url)
    set(pkg + 'small', 'textContent', (key === 'setup' ? 'EXE' : 'ZIP') + ' · ' + (asset.size / 1048576).toFixed(1) + ' MiB')
    set(pkg + 'code', 'textContent', asset.sha256)
    set(pkg + 'details a', 'href', asset.url + '.sha256')
  }
  seo.softwareVersion = version
  seo.downloadUrl = setup.url
  seo.license = `${repo}/blob/v${version}/LICENSE`
  edits.forEach(apply => apply())
  json.textContent = JSON.stringify(seo)
}

refreshDownloads().catch(() => {
  // Leave the verified static HTML intact on timeout, rate limits or missing assets.
}).finally(() => { document.documentElement.dataset.releaseChecked = 'true' })
