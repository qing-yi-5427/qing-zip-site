import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import {guides} from '../src/guides.mjs'
const browser=await chromium.launch({channel:process.env.SITE_BROWSERS==='chromium'?undefined:'msedge'})
const site=process.env.SITE_URL||'http://127.0.0.1:4173/'
const checked=[]
await mkdir('qa-output',{recursive:true})
try{
  const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'})
  page.setDefaultTimeout(10000)
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  await page.goto(site)
  const shot=async name=>page.screenshot({path:'qa-output/'+name+'.png'})
  await page.locator('.play-tour').click()
  await page.locator('#tour .select').nth(1).click()
  await page.locator('.slide.active img').evaluate(img=>img.decode())
  await shot('tour')
  const box=await page.locator('.caption:visible').boundingBox()
  assert.ok(box.y+box.height<720,'Short-screen caption visibility')
  checked.push('720p captions')
  for(const [width,height] of [[1280,780],[834,900],[390,844],[320,680]]){
    await page.setViewportSize({width,height})
    await page.locator('.unpack').click()
    await page.locator('.stack.done').waitFor()
    assert.match(await page.locator('#example-path span:visible').innerText(),/旅途 \/ 照片/)
    await page.locator('.stack img').evaluate(img=>img.decode())
    if(width===1280||width===390)await shot('depth-'+width)
    await page.locator('.unpack').click()
    await page.locator('.stack:not(.opened)').waitFor()
    for(const [i,files] of [[1,['lake']],[2,['peak']],[0,['lake','peak']]]){
      await page.locator('[data-mode]').nth(i).click()
      assert.deepEqual(await page.locator('.result:visible img').evaluateAll(images=>images.map(el=>el.getAttribute('src'))),files.map(f=>'/'+f+'.webp'))
    }
    if(width===390)await shot('rename')
    const clipped=await page.evaluate(()=>[...document.querySelectorAll('main button,main a,main h2,main h1,header a')].filter(e=>{
      const {left,right,width}=e.getBoundingClientRect()
      return width&&(left< -1||right>innerWidth+1)
    }).map(e=>e.innerText))
    assert.deepEqual(clipped,[])
    checked.push('both demos and overflow at '+width)
  }
  await page.locator('.menu').press('Enter')
  assert.equal(await page.locator('#navigation a:focus').count(),1)
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('.menu:focus').count(),1)
  checked.push('mobile keyboard nav')
  for(const path of ['','en/']){
    for(const slug of ['guides/',...guides.map(g=>'guides/'+g.slug+'/')]){
      const url=site+path+slug
      const r=await page.goto(url)
      assert.equal(r.status(),200)
      assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://qingzip.qyvega.top/'+path+slug)
      assert.equal(await page.locator('html').evaluate(el=>el.scrollWidth),320)
      assert.equal(await page.locator('article section').count(),slug==='guides/'?0:4)
      checked.push(path+slug)
    }
  }
  // Use real browser input events through Chromium's mobile emulation.
  const phone=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
  await phone.goto(site+'#tour')
  const rect=await phone.locator('.slides').boundingBox()
  const session=await phone.context().newCDPSession(phone)
  for(const [type,x] of [['touchStart',300],['touchMove',230],['touchMove',156],['touchMove',92],['touchEnd',0]]){
    await session.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:Math.round(rect.y+90)}]:[]})
  }
  await phone.locator('.slide.active[data-index="1"]').waitFor({timeout:4000})
  assert.equal(await phone.locator('.viewer[open]').count(),0)
  checked.push('touch swipe between screenshots')
  await page.setViewportSize({width:1440,height:960})
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.goto(site+'#demo')
  await page.locator('.unpack').click()
  await page.locator('.stack.opened:not(.done)').waitFor()
  await page.locator('.stack.done').waitFor()
  checked.push('animated nested extraction')
  assert.deepEqual(errors,[])
  console.log(checked)
  await writeFile('qa-output/experience.json',JSON.stringify({site,checked,errors},null,2))
}finally{await browser.close()}
