import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { api, repo } from '../src/latest.js'
import { version, setup, portable } from '../src/release.mjs'
import { fixture } from './fixture.mjs'

const site = new URL(process.env.SITE_URL || 'http://127.0.0.1:4173/')
const browser = await chromium.launch(process.env.SITE_BROWSERS === 'chromium' ? {} : { channel: 'msedge' })
const next = (Number(version.split('.')[0]) + 1) + '.0.0'
const cases = ['upgrade', 'same', 'older', 'draft', 'preview', 'missing', 'tampered', 'rate-limit', 'offline', 'timeout', 'no-js']
try {
  for (const lang of ['', 'en/']) {
    for (const scenario of cases) {
      const page = await browser.newPage({ javaScriptEnabled: scenario !== 'no-js', reducedMotion: 'reduce' })
      const errors = []
      page.on('pageerror', err => errors.push(err.message))
      let calls = 0
      await page.route(api, route => {
        calls++
        const json = fixture(scenario === 'older' ? '0.0.1' : scenario === 'same' ? version : next)
        if (scenario === 'draft') json.draft = true
        if (scenario === 'preview') json.prerelease = true
        if (scenario === 'missing') json.assets.pop()
        if (scenario === 'tampered') json.assets[3].digest = json.assets[1].digest
        if (scenario === 'offline') return route.abort()
        if (scenario === 'timeout') return
        return route.fulfill({ json, status: scenario === 'rate-limit' ? 429 : 200,
          headers: { 'access-control-allow-origin': '*' } })
      })
      await page.goto(new URL(lang, site).href, { waitUntil: 'domcontentloaded' })
      if (scenario !== 'no-js') {
        await page.locator('html[data-release-checked]').waitFor({ state: 'attached', timeout: 9000 })
      }
      assert.equal(calls, scenario === 'no-js' ? 0 : 1)
      const upgrade = scenario === 'upgrade'
      const v = upgrade ? next : version
      const base = repo + '/releases/download/v' + v + '/qing-zip-' + v + '-'
      const href = selector => page.locator(selector).getAttribute('href')
      assert.equal(await href('.release'), repo + '/releases/tag/v' + v)
      assert.deepEqual(await page.locator('[data-version]').allTextContents(), ['v' + v, 'v' + v])
      assert.equal(await href('[data-asset="setup"]'), base + 'setup.exe')
      assert.equal(await href('[data-notices]'), repo + '/blob/v' + v + '/licenses/THIRD-PARTY-NOTICES.txt')
      assert.equal(await page.locator('.command').textContent(),
        `Get-FileHash -Algorithm SHA256 -LiteralPath '.\\qing-zip-${v}-setup.exe'`)
      const ld = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())
      assert.equal(ld.softwareVersion, v)
      assert.equal(ld.downloadUrl, base + 'setup.exe')
      assert.equal(ld.license, repo + '/blob/v' + v + '/LICENSE')
      for (const [index, asset] of [setup, portable].entries()) {
        const pkg = page.locator('.package').nth(index)
        const url = base + (index ? 'portable.zip' : 'setup.exe')
        assert.equal(await pkg.locator('.btn').getAttribute('href'), url)
        assert.equal(await pkg.locator('details a').getAttribute('href'), url + '.sha256')
        assert.equal(await pkg.locator('code').textContent(), upgrade ? (index ? 'b' : 'a').repeat(64) : asset.sha256)
        const mib = upgrade ? (index ? 17 : 13) : asset.size / 1048576
        assert.equal(await pkg.locator('small').textContent(), (index ? 'ZIP' : 'EXE') + ' · ' + mib.toFixed(1) + ' MiB')
      }
      assert.deepEqual(errors, [])
      await page.close()
      console.log(lang || 'zh/', scenario, 'OK')
    }
  }
} finally {
  await browser.close()
}
