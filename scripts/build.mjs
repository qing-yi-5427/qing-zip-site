import {mkdirSync,cpSync,readFileSync,writeFileSync,copyFileSync,existsSync,rmSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {landing,guideList} from '../src/home.mjs'
import {guides} from '../src/guides.mjs'
import {context,icon} from '../src/ui.mjs'
import {version,setup,repo} from '../src/release.mjs'

process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const host='qingzip.qyvega.top', base='https://'+host
const urls=[]
rmSync('dist',{recursive:true,force:true})
cpSync('public','dist',{recursive:true})
const font='node_modules/@fontsource-variable/manrope/'
copyFileSync(font+'files/manrope-latin-wght-normal.woff2','dist/manrope.woff2')
copyFileSync(font+'LICENSE','dist/manrope.txt')
copyFileSync('LICENSE','dist/license.txt')
const put=(name,value)=>writeFileSync('dist/'+name,value)
put('CNAME',host+'\n')
put('.nojekyll','')
put('robots.txt',`User-agent: *\nAllow: /\nSitemap: ${base}/sitemap.xml\n`)

function bundle(name,sources,ext){
  const body=sources.map(file=>readFileSync('src/'+file,'utf8').replaceAll('\r\n','\n')).join('\n')
  const id=createHash('sha256').update(body).digest('hex').slice(0,10)
  const path=`${name}-${id}.${ext}`
  put(path,body)
  return '/'+path
}
const css=bundle('site',['style.css','sections.css','depth.css','responsive.css'],'css')
const js=bundle('site',['main.js','sky.js'],'js')
const live=bundle('latest',['latest.js','live.js'],'js')
const share=existsSync('dist/share.jpg')?'/share.jpg':'/crystal.webp'

for(const lang of ['zh','en']){
  for(const path of ['', 'guides/', ...guides.map(g=>'guides/'+g.slug+'/')]){
    const {home,L,en,header,footer}=context(lang,path)
    const local=home+path,url=base+local
    const article=guides.find(g=>path==='guides/'+g.slug+'/')?.[lang]
    const name=article?.title??(path?L('使用指南','User guides'):L('Windows 免费开源压缩解压工具','Free, open-source archiver for Windows'))
    const title=path?name+' · qing-zip':'qing-zip · '+name
    const description=article?.summary??(path?L('用 qing-zip 在 Windows 上处理 ZIP 中文乱码、分卷、同名文件和下载校验。','Practical guides to ZIP filename encoding, split archives, selective extraction and SHA-256 checks on Windows.'):L('qing-zip 是 Windows 本地压缩工具。浏览 ZIP、7z 和 RAR，预览图片，选取解压，打包后检查完整性。提供 x64 安装版、便携版和 SHA-256 校验文件。','Open ZIP, 7z and RAR on Windows. Preview photos, extract selected files, and check new archives locally. Download the x64 installer or portable ZIP with SHA-256 checksums.'))
    const common={'@context':'https://schema.org',url,name,description,inLanguage:en?'en':'zh-Hans'}
    const ld=path?{...common,'@type':article?'TechArticle':'CollectionPage',isPartOf:{'@type':'WebSite',name:'qing-zip',url:base+home}}:
      {...common,'@type':'SoftwareApplication',name:'qing-zip',operatingSystem:'Windows 10 2004+ / Windows 11 x64',applicationCategory:'UtilitiesApplication',softwareVersion:version,downloadUrl:setup.url,softwareHelp:{'@type':'WebPage',url:base+home+'guides/'},screenshot:base+'/browse.webp',image:base+share,license:repo+'/blob/v'+version+'/LICENSE',offers:{'@type':'Offer',price:0,priceCurrency:'USD'}}
    const body=!path?landing(lang):`<div class="reading wrap">
      <a class="text-link" href="${home+(article?'guides/':'')}">${icon('back',16)}${article?L('全部指南','All guides'):'qing-zip'}</a>
      <h1>${name}</h1><p>${description}</p>
      ${article?`<article>${article.sections.map(({title,body},i)=>`<section><h2><span>0${i+1}</span>${title}</h2><p>${body}</p></section>`).join('')}</article>`:guideList(lang)}
      <div class="reading-links"><a class="btn main" href="${home}#download">${icon('windows',17)}${L('下载 qing-zip','Download qing-zip')}</a>
      <a class="text-link" href="${home}#tour">${L('查看界面','Take a tour')}${icon('arrow',18)}</a></div>
    </div>`
    const html=`<!doctype html>
<html lang="${en?'en':'zh-CN'}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">${local==='/'?'\n<meta name="msvalidate.01" content="C129273FCF9F0277CB3FF35B300BA668" />':''}
<title>${title}</title><meta name="description" content="${description}"><meta name="theme-color" content="#050813">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="zh-Hans" href="${base}/${path}"><link rel="alternate" hreflang="en" href="${base}/en/${path}"><link rel="alternate" hreflang="x-default" href="${base}/${path}">
<meta property="og:type" content="${article?'article':'website'}"><meta property="og:site_name" content="qing-zip"><meta property="og:locale" content="${en?'en_US':'zh_CN'}">
<meta property="og:url" content="${url}"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:image" content="${base+share}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/icon.png"><link rel="apple-touch-icon" href="/icon.png">
<link rel="preload" href="/manrope.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${css}"><script src="${js}" defer></script>${path?'':`<script type="module" src="${live}"></script>`}
<script type="application/ld+json">${JSON.stringify(ld).replaceAll('<','\\u003c')}</script>
<noscript><style>.controller,.menu,.choices,.play-tour,.unpack{display:none} .bar{flex-wrap:wrap;height:auto} header{position:relative} header nav{display:flex;position:static;transform:none;flex-flow:row wrap;background:none;width:100%;order:3;padding:10px 0;justify-content:space-around;font-size:13px} .stage{padding-top:20px}.intro{padding-top:10px}</style></noscript>
</head><body class="${path?'guide-page':'home'}">${header}<main id="main">${body}</main>${footer}</body></html>`
    mkdirSync('dist'+local,{recursive:true})
    writeFileSync('dist'+local+'index.html',html)
    urls.push(url)
  }
}
put('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u=>'<url><loc>'+u+'</loc></url>').join('\n')}\n</urlset>\n`)
console.log(`Generated ${urls.length} pages for ${host} v${version}`)
