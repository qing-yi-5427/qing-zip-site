import {readFileSync} from 'node:fs'
import {repo,version} from './release.mjs'
const github=readFileSync(new URL('./github.svg',import.meta.url),'utf8')
const paths={
  down:'M12 3v12m-5-5 5 5 5-5M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3',
  arrow:'m5 12h14m-6-6 6 6-6 6', next:'m9 6 6 6-6 6',back:'m15 6-6 6 6 6',chev:'m6 9 6 6 6-6',
  out:'M6 18 18 6M7 6h11v11',plus:'M5 12h14M12 5v14',x:'m5 5 14 14M19 5 5 19',
  menu:'M3 7h18M3 17h18', pause:'M8 5v14M16 5v14',
  expand:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
  zoom:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM16 16l6 6M10 6v8m-4-4h8',
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20m-6 0c0 5.5-1.8 10-4 10s-4-4.5-4-10 1.8-10 4-10 4 4.5 4 10Z',
  browse:'M2 7.5V6a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7.5Zm0 3h20',
  preview:'M4 3h16q1 0 1 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 1-2Zm-1 15 5-5 4 3 5-6 4 4M10 8a1.6 1.6 0 1 1-3.2 0A1.6 1.6 0 1 1 10 8Z',
  create:'m3 7 9-5 9 5v10l-9 5-9-5V7Zm0 0 9 5 9-5m-9 5v10M7.5 4.5l9 5',
  extract:'M3 6h18v14H3ZM2 3h20v3H2Zm10 14V9m-3 3 3-3 3 3',
  check:'m4 13 5 5L20 6',copy:'M9 9h12v12H9ZM5 15H3V3h12v2',
  file:'M6 2h8l5 5v15H5V2Zm7 0v6h6M9 13h6m-6 4h4',
  shield:'M12 2c4 3 6 3.5 9 4v6q0 6-9 10-9-4-9-10V6c3-.5 5-1 9-4Zm-4 10 3 3 5-6',
  refresh:'M4 5v6h6m-6 0a8.5 8.5 0 1 1 2 7'
}
export function icon(id,size=20) {
  if(id==='github')return github
  const solid=id==='windows'||id==='play'
  const shape= id==='windows'?'M1 1h10v10H1zm12 0h10v10H13zM1 13h10v10H1zm12 0h10v10H13z':id==='play'?'M6 4.4a1.3 1.3 0 0 1 2-1.1L21 11a1.15 1.15 0 0 1 0 2L8 20.7a1.3 1.3 0 0 1-2-1.1Z':paths[id]
  if(!shape)throw Error(id)
  return `<svg aria-hidden="true" viewBox="0 0 24 24" width="${size}" height="${size}" fill="${solid?'currentColor':'none'}" stroke="${solid?'none':'currentColor'}" stroke-width="${id==='pause'?3.5:1.75}" stroke-linecap="round" stroke-linejoin="round"><path d="${shape}"/></svg>`
}

export function context(lang,path=''){
  const en=lang==='en', L=(zh,english)=>en?english:zh, home=en?'/en/':'/'
  const other=(en?'/':'/en/')+path
  const brand=`<a class="brand" href="${home}"><img src="/icon.png" alt="" width="44" height="44">qing-zip</a>`
  const links=[['#tour','界面导览','Tour'],['#demo','功能体验','Try it'],['guides/','使用指南','Guides'],['#faq','常见问题','FAQ']]
  const header=`<a class="skip" href="#main">${L('跳到正文','Skip to content')}</a>
    <header><div class="wrap bar">${brand}
    <nav id="navigation" aria-label="${L('主导航','Navigation')}">${links.map(([target,zh,us])=>`<a href="${home+target}">${L(zh,us)}</a>`).join('')}</nav>
    <div class="bar-actions"><a class="language" href="${other}" hreflang="${en?'zh-Hans':'en'}" aria-label="${L('English','简体中文')}">${icon('globe',17)} ${L('EN','中文')}</a>
    <a class="github" href="${repo}" aria-label="GitHub">${icon('github')}</a>
    <a class="btn small" href="${home}#download">${icon('down',17)}${L('下载','Download')}</a>
    <button class="menu round" aria-controls="navigation" aria-expanded="false" aria-label="${L('菜单','Menu')}">${icon('menu')}${icon('x')}</button></div></div></header>`
  const footer=`<footer><div class="wrap"><div>${brand}<span>© ${new Date().getFullYear()} qing-zip contributors</span></div>
  <div><a href="${home}guides/">${L('使用指南','Guides')}</a><a href="${repo}/issues">${L('问题反馈','Report an issue')}${icon('out',15)}</a><a href="${repo}">GitHub${icon('out',15)}</a><a href="/credits.txt">${L('素材与许可','Credits')}</a><a href="${other}">${L('English','简体中文')}</a></div></div></footer>`
  return {L,en,home,header,footer,other}
}

// A single bent sheet of glass. Light catches the rim and the folded corner.
export function slip(label,id){
  const p='M15 3H52L76 27V84Q76 94 66 94H15Q5 94 5 84V13Q5 3 15 3Z'
  return `<span class="sat s${id}"><svg viewBox="0 0 82 100" fill="none">
    <defs>
      <linearGradient id="sheet${id}" x1="0" y1="0" x2=".7" y2="1">
        <stop stop-color="currentColor" stop-opacity=".86"/><stop offset=".42" stop-color="currentColor" stop-opacity=".22"/><stop offset="1" stop-color="currentColor" stop-opacity=".46"/>
      </linearGradient>
      <linearGradient id="edge${id}" x1=".22" y1="0" x2=".74" y2="1">
        <stop stop-color="white"/><stop offset=".38" stop-color="currentColor"/><stop offset=".80" stop-color="currentColor" stop-opacity=".5"/><stop offset="1" stop-color="white"/>
      </linearGradient>
    </defs>
    <path d="${p}" fill="#06122b" fill-opacity=".62" stroke="currentColor" stroke-opacity=".5" stroke-width="3.6" transform="translate(1 1.8)"/>
    <path d="${p}" fill="url(#sheet${id})" stroke="url(#edge${id})" stroke-width="1.6"/>
    <path d="M52 3v16q0 8 8 8h16" stroke="url(#edge${id})" stroke-width="1.5" fill="url(#edge${id})" fill-opacity=".58"/>
    <path d="M10 46V14q0-6 6-6h29" stroke="white" opacity=".18" stroke-width="2"/>
    <text x="40.5" y="67" fill="white" font-family="Manrope,Arial,sans-serif" font-weight="800" font-size="${label.length>2?23:27}" text-anchor="middle">${label}</text></svg></span>`
}
