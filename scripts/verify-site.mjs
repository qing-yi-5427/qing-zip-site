import { readdir,readFile,mkdir,writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const site='https://qingzip.qyvega.top/'
const root=new URL('../dist/',import.meta.url)
const files=(await readdir(root,{recursive:true,withFileTypes:true}))
  .filter(d=>d.isFile()&&!['.nojekyll','CNAME'].includes(d.name))
const output=new URL('../qa-output/',import.meta.url)
const hashes={}
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')

async function verify(d){
  const file=relative(fileURLToPath(root),d.parentPath+'/'+d.name).replaceAll('\\','/')
  const actual=new URL(file.replace(/index\.html$/,''),site)
  const source=await readFile(new URL(file,root))
  if(/^google[a-f0-9]+\.html$/.test(file)){
    assert.equal(source.toString().trim(),'google-site-verification: '+file)
  }else if(file.endsWith('.html')){
    const html=source.toString()
    if(file==='index.html')assert.match(html,/<meta name="msvalidate\.01" content="[A-F0-9]{32}"\s*\/>/)
    assert.ok(html.includes(`rel="canonical" href="${actual}"`))
    assert.doesNotMatch(html,/file:\/\/|localhost|127\.0\.0\.1|[A-Z]:\\Users\\/i)
    for(const link of html.matchAll(/(?:src|href)="(\/[^"]*)"/g)){
      const dest=new URL(link[1],site)
      assert.equal(dest.origin,actual.origin)
      const target=await readFile(new URL(dest.pathname.slice(1)+(dest.pathname.endsWith('/')?'index.html':''),root))
      if(dest.hash)assert.ok(target.toString().includes('id="'+dest.hash.slice(1)+'"'),dest.href)
    }
  }
  const res=await fetch(actual,{redirect:'error',signal:AbortSignal.timeout(35000)})
  assert.equal(res.status,200,actual.href)
  const digest=hash(await res.bytes())
  assert.equal(digest,hash(source),actual.href+' does not match the build')
  hashes[actual.href]=digest
}

for(let i=0;i<files.length;i+=5)await Promise.all(files.slice(i,i+5).map(verify))
const redirect=await fetch(site.replace('https:','http:'),{redirect:'manual',signal:AbortSignal.timeout(15000)})
assert.ok([301,302,307,308].includes(redirect.status))
assert.equal(redirect.headers.get('location'),site)
await mkdir(output,{recursive:true})
await writeFile(new URL('public.json',output),JSON.stringify({verified:new Date(),site,hashes},null,2))
console.log(`Verified HTTP → HTTPS and ${Object.keys(hashes).length} files including ${Object.keys(hashes).filter(f=>f.endsWith('/')).length} pages`)
