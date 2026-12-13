import {chromium} from 'playwright'
const browser=await chromium.launch({channel:'msedge'})
try {
  const page=await browser.newPage({viewport:{width:1200,height:630},reducedMotion:'reduce'})
  await page.goto('http://127.0.0.1:4173/')
  await page.evaluate(()=>document.fonts.ready.then(()=>true))
  await page.locator('.stone img').evaluate(img=>img.decode())
  await page.screenshot({path:'public/share.jpg',quality:93})
} finally {await browser.close()}
