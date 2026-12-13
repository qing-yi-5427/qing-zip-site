import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium, firefox, webkit } from 'playwright'
import { guides } from '../src/guides.mjs'
import { portable, release, setup, version } from '../src/release.mjs'

const site = new URL(process.env.SITE_URL || 'http://127.0.0.1:4173/')
const engines = { edge: () => chromium.launch({ channel: 'msedge' }), chromium: () => chromium.launch(), firefox: () => firefox.launch(), webkit: () => webkit.launch() }
const requested = (process.env.SITE_BROWSERS || 'edge').split(',').map(name => name.trim())
const out = new URL('../qa-output/', import.meta.url)
await mkdir(out, { recursive: true })

async function layout(page) {
  if (!page.noScript) await page.evaluate(() => document.fonts.ready.then(() => true))
  const [width, content] = await page.evaluate(() => [document.documentElement.clientWidth, document.documentElement.scrollWidth])
  assert.ok(content <= width + 1, `${page.url()} — content ${content}px exceeds viewport ${width}px`)
}

async function checkLinks(page, lang) {
  assert.match(await page.locator('html').getAttribute('lang'), new RegExp('^' + lang + '(-|$)', 'i'))
  assert.equal((await page.locator('h1').innerText()).trim(), 'qing-zip')
  assert.equal(await page.locator('.release').getAttribute('href'), release)
  assert.equal(await page.locator('[data-asset="setup"]').getAttribute('href'), setup.url)
  const missing = await page.evaluate(() => [...document.links]
    .filter(a => a.origin === location.origin && a.pathname === location.pathname && a.hash)
    .filter(a => !document.getElementById(a.hash.slice(1))).map(a => a.hash))
  assert.deepEqual(missing, [], 'Every same-page link should have a destination')
  const prefix = lang === 'en' ? '/en/' : '/'
  assert.deepEqual(await page.locator('#guides .guide-list a').evaluateAll(links => links.map(a => a.pathname)),
    guides.map(g => prefix + 'guides/' + g.slug + '/'))
  await layout(page)
}

async function downloadAndFaq(page) {
  await page.locator('header a[href$="#download"]:visible, .sub a[href="#download"]:visible').first().click()
  await page.waitForURL(url => url.hash === '#download')
  const packages = page.locator('#download .package')
  assert.equal(await packages.count(), 2)
  for (const [index, asset] of [setup, portable].entries()) {
    const pkg = packages.nth(index)
    assert.equal(await pkg.locator('a.btn').getAttribute('href'), asset.url)
    await pkg.locator('summary').click()
    await pkg.locator('code').waitFor()
    assert.equal(await pkg.locator('code').innerText(), asset.sha256)
    assert.equal(await pkg.locator('details a').getAttribute('href'), asset.url + '.sha256')
    await layout(page)
    await pkg.locator('summary').click()
  }
  const question = page.locator('#faq details').last()
  await question.locator('summary').click()
  await question.locator('code').waitFor()
  assert.ok((await question.innerText()).includes(setup.name))
  await layout(page)
  await question.locator('summary').click()
  await question.locator('p').waitFor({ state: 'hidden' })
}

async function slide(page, index) {
  const active = page.locator(`.slide.active[data-index="${index}"]`)
  await active.waitFor()
  await active.locator('img').evaluate(img => img.decode())
  assert.equal(await page.locator('#tour .select').nth(index).getAttribute('aria-pressed'), 'true')
  assert.ok(await page.locator('#tour .caption').nth(index).isVisible())
  return active.getAttribute('href')
}

async function tour(page) {
  await page.locator('.play-tour').click()
  await slide(page, 1)
  await page.locator('#tour .select').nth(3).click()
  const create = await slide(page, 3)
  await page.locator('#tour .prev').click()
  const extract = await slide(page, 2)
  await page.locator('#tour .expand').click()
  const viewer = page.locator('dialog.viewer[open]')
  await viewer.waitFor()
  const shown = async href => {
    await page.waitForFunction(path => document.querySelector('.viewer .viewport img')?.src === new URL(path, location.href).href, href)
    await viewer.locator('.viewport img').evaluate(img => img.decode())
  }
  await shown(extract)
  await page.keyboard.press('ArrowRight')
  await shown(create)
  await page.keyboard.press('ArrowLeft')
  await shown(extract)
  await viewer.locator('.zoom').click()
  assert.equal(await viewer.locator('.zoom').getAttribute('aria-pressed'), 'true')
  await page.keyboard.press('Escape')
  await viewer.waitFor({ state: 'hidden' })
}

async function phone(page) {
  await page.locator('.menu').tap()
  await page.locator('#navigation a[href$="#tour"]').tap()
  await page.waitForURL(url => url.hash === '#tour')
  await page.locator('#tour .select').nth(1).tap()
  await slide(page, 1)
  await page.locator('.slide.active').tap()
  const dialog = page.locator('.viewer[open]')
  await dialog.locator('.next').tap()
  await dialog.locator('.viewport img').evaluate(img => img.decode())
  assert.equal(await dialog.locator('.viewport img').evaluate(img => new URL(img.src).pathname), '/extract.webp')
  await dialog.locator('.close').tap()
  await dialog.waitFor({ state: 'hidden' })
  await layout(page)
}

async function run(name) {
  assert.ok(Object.hasOwn(engines, name), 'Unknown browser ' + name)
  const browser = await engines[name]()
  const report = { site: site.href, version, name, engine: browser.version(), start: new Date(), passed: [], errors: [], images: [] }
  async function scenario(label, width, height, test, javaScriptEnabled = true) {
    console.log(`${name} · ${label}`)
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: width <= 390, javaScriptEnabled })
    page.noScript = !javaScriptEnabled
    page.setDefaultTimeout(15_000)
    page.on('pageerror', e => report.errors.push(`${label} — ${e.message}`))
    page.on('response', r => {
      const url = new URL(r.url())
      if (url.origin === site.origin && r.status() >= 400) report.errors.push(`${label} — ${url.pathname} HTTP ${r.status()}`)
    })
    const snapshot = async (id, fullPage = false) => {
      const file = `${name}-${id}.png`
      await page.screenshot({ path: fileURLToPath(new URL(file, out)), fullPage })
      report.images.push(file)
    }
    try {
      assert.equal((await page.goto(site.href)).status(), 200)
      await checkLinks(page, 'zh')
      await test(page, snapshot)
      assert.deepEqual(report.errors, [])
      report.passed.push(label)
    } catch (error) {
      await snapshot('failure').catch(() => {})
      throw error
    } finally {
      await page.close()
    }
  }
  try {
    await scenario('desktop 1440×900', 1440, 900, async (page, snapshot) => {
      await snapshot('desktop')
      // A full-page screenshot does not scroll offscreen lazy images into view.
      await page.locator('img[loading=lazy]').evaluateAll(images => images.forEach(img => { img.loading = 'eager' }))
      await page.waitForFunction(() => [...document.querySelectorAll('img[src]')].every(img => img.complete && img.naturalWidth))
      await snapshot('full', true)
      await tour(page)
      await downloadAndFaq(page)
      await page.locator('header .language').click()
      await page.waitForURL(new URL('en/', site).href)
      await checkLinks(page, 'en')
      await snapshot('en-desktop')
      await downloadAndFaq(page)
    })
    await scenario('touch 390×844', 390, 844, async (page, snapshot) => {
      await snapshot('mobile')
      await phone(page)
      await downloadAndFaq(page)
    })
    await scenario('compact 320×700', 320, 700, async (page, snapshot) => {
      await snapshot('320')
      await downloadAndFaq(page)
      await page.goto(new URL('en/', site).href)
      await checkLinks(page, 'en')
      await downloadAndFaq(page)
    })
    await scenario('without JavaScript', 1280, 800, async page => {
      console.log('  Checking static download links')
      await downloadAndFaq(page)
      console.log('  Opening guide index and article')
      await page.locator('#guides .text-link').click()
      await page.waitForURL(new URL('guides/', site).href)
      await page.locator(`a[href="/guides/${guides[0].slug}/"]`).first().click()
      await page.waitForURL(new URL('guides/' + guides[0].slug + '/', site).href)
      assert.ok((await page.locator('main').innerText()).includes(guides[0].zh.sections[0].title))
      await layout(page)
    }, false)
  } catch (error) {
    report.errors.push(error.message)
    throw error
  } finally {
    await browser.close()
    report.end = new Date()
    await writeFile(new URL(name + '-check.json', out), JSON.stringify(report, null, 2) + '\n')
  }
}

for (const name of requested) await run(name)
