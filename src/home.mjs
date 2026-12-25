import {context,icon,slip} from './ui.mjs'
import {version,repo,release,setup,portable} from './release.mjs'
import {guides} from './guides.mjs'
import {demo} from './demo.mjs'

export function landing(lang) {
  const {L,home}=context(lang)
  const tour=[
    ['browse', L('浏览压缩包','Browse'), L('想找的文件，先选出来。','Pick exactly what you need.'), L('在不同标签间切换，按名称或路径搜索整个压缩包。这里选中了成片选集和一张雪山照片。','Switch between archives in tabs. Search by name or path, then select the photo and the PDF together.')],
    ['preview', L('图片预览','Preview'), L('看清了，再带走。','See the shot before you save it.'), L('选中图片，打开「归档维护 → 图片预览」。确认是这张雪山日照，点「解压此文件」即可。','Select an image and open the preview from Archive tools. When you spot the right frame, extract it straight from the preview.')],
    ['extract', L('选择解压','Extract'), L('只取所选，保留原包。','Extract only your picks.'), L('先确认输出目录和同名文件的处理方式。选「自动重命名」，就可以把新旧两份都留下。','Review the destination and choose how to handle duplicates. Auto-rename keeps both versions on disk.')],
    ['create', L('新建压缩包','Compress'), L('打包好，顺手验一遍。','Pack it up and check it.'), L('将照片和文档打包成 7z。勾选「创建后检查完整性」，完成后就能在同一条任务里查看校验结果。','Add the photo and PDF to a 7z archive. Enable the integrity check and see both results in the same task.')]
  ]
  const hero=`<section class="hero" aria-labelledby="name">
    <div class="sky" aria-hidden="true"><canvas id="waves"></canvas></div>
    <div class="wrap stage">
      <div class="intro">
        <a class="release" href="${release}"><i></i><span data-version>v${version}</span><b></b>${L('查看更新','Release notes')}${icon('next',14)}</a>
        <h1 id="name" dir="ltr">qing-zip</h1>
        <p class="tagline">${L('轻巧的 Windows 压缩工具','A lighter way to archive.')}</p>
        <p class="lead">${L('打开 ZIP、7z、RAR，先预览，再解压。<br>从打包到校验，文件始终留在本机。','Browse ZIP, 7z and RAR on Windows. Preview files, extract what you need and pack them up again. All on your PC.')}</p>
        <div class="actions">
          <a class="btn main" href="${setup.url}" data-asset="setup">${icon('windows',19)}${L('下载 Windows 版','Get for Windows')}</a>
          <a class="btn glass play-tour" href="#tour">${icon('play',18)}${L('播放导览','Play tour')}</a>
        </div>
        <div class="sub">Windows 10 / 11 · x64<span></span>${L('免费开源','Open source')}<span></span><a href="#download">${L('便携版与校验','Portable & hashes')}${icon('next',13)}</a></div>
      </div>
      <div class="universe" aria-hidden="true">
        <div class="scene">
          <div class="orbit oa"></div><div class="orbit ob"></div>
          <div class="stone"><img src="/crystal.webp" fetchpriority="high" alt="" width="1254" height="1254"></div>
          ${slip('ZIP',1)}${slip('7z',2)}${slip('RAR',3)}
          <i class="flare f1"></i><i class="flare f2"></i>
        </div>
      </div>
    </div>
  </section>`
  const controls=(modal=false)=>`<button class="round prev" aria-label="${L('上一张','Previous')}">${icon('back')}</button>
    <button class="round next" aria-label="${L('下一张','Next')}">${icon('next')}</button>${modal?'':`<button class="round expand" aria-label="${L('放大截图','Enlarge screenshot')}">${icon('expand',18)}</button>`}`
  const gallery=`<section id="tour" aria-label="${L('界面导览','Product tour')}" class="wrap tour">
    <div class="frame">
      <div class="slides">${tour.map(([id,label],i)=>`<a class="slide${i?'':' active'}" href="/${id}.webp" data-index="${i}" aria-label="${L('放大','Enlarge')} · ${label}" ${i?'tabindex="-1" aria-hidden="true"':''}><img src="/${id}.webp" alt="${label} · qing-zip" width="2304" height="1536" ${i?'loading="lazy" fetchpriority="low"':''} draggable="false"><span>${icon('expand')}</span></a>`).join('')}</div>
    </div>
    <div class="controller">
      <div class="selector">${tour.map(([id,label],i)=>`<button class="select" aria-pressed="${!i}">${icon(id,18)}<span>${label}</span><i></i></button>`).join('')}</div>
      <div class="tools"><button class="round toggle" aria-label="${L('播放导览','Play tour')}">${icon('play',18)}${icon('pause',18)}</button>${controls()}</div>
    </div>
    <div class="captions" aria-live="polite">${tour.map(([, ,title,body],i)=>`<div class="caption" ${i?'hidden':''}><h2>${title}</h2><p>${body}</p></div>`).join('')}</div>
    <noscript><p>${tour.map(([id,label])=>`<a href="/${id}.webp">${label}</a>`).join(' · ')}</p></noscript>
  </section>
  <dialog class="viewer" aria-label="${L('截图查看器','Screenshot viewer')}">
    <div class="view-bar"><span class="view-title"></span><div class="tools">${controls(true)}<button class="round zoom" aria-pressed="false" aria-label="${L('原始大小','Actual size')}">${icon('zoom')}</button><button class="round close" aria-label="${L('关闭','Close')}">${icon('x')}</button></div></div>
    <div class="viewport"><img alt=""></div>
  </dialog>`
  return hero+gallery+demo(lang)+`<section class="wrap resources" id="guides">
    <div class="section-title"><h2>${L('使用指南','Guides')}</h2><a class="text-link" href="${home}guides/">${L('全部指南','All guides')}${icon('arrow',17)}</a></div>
    ${guideList(lang)}
  </section>`+faq(L)+downloads(L)
}

export function guideList(lang) {
  const {home}=context(lang)
  return `<div class="guide-list">${guides.map(({slug,[lang]:g},i)=>`<a href="${home}guides/${slug}/"><span>0${i+1}</span><h3>${g.title}</h3>${icon('arrow',21)}</a>`).join('')}</div>`
}

function faq(L){
  const questions=[
    [L('可以打开哪些格式？能创建 RAR 吗？','What formats can I open? Can I create RAR files?'),L('常见的 ZIP、7z、RAR、TAR 和 TAR.ZST 都可以打开。分享文件可创建 ZIP、7z 或 TAR 等格式。RAR 支持浏览和解压，无法新建。','Open ZIP, 7z, RAR, TAR and TAR.ZST archives. Create ZIP, 7z and several TAR formats for sharing. RAR support covers browsing and extraction only.')],
    [L('解压会覆盖同名文件或删除原包吗？','What happens to existing files and the original archive?'),L('开始前可以检查同名文件，选择跳过或自动重命名。「替换已有文件」只在本次任务生效。选择部分文件解压时会保留原包。符合条件的整包解压只有在你选择回收并且全部成功后，才会将原包移入回收站。','Review conflicts and choose skip or auto-rename to preserve existing files. A replace choice applies to one task. Selective extraction keeps the archive. Eligible full extractions can move it to the Recycle Bin only if you opt in and the entire operation succeeds.')],
    [L('文件和密码会上传吗？','Are files or passwords uploaded?'),L('压缩、预览、校验和解压都在本机完成。新用户默认不自动保存密码。选择存进密码本后，记录由当前 Windows 账户保护。','Compression, preview, verification and extraction run locally. Passwords are not saved automatically by default for new users. Saved entries are protected by your Windows account.')],
    [L('安装版和便携版怎么选？','Should I download the installer or the portable ZIP?'),L('日常使用推荐安装版，默认安装在当前用户目录，无需管理员权限。便携版需完整解压，保留同目录的程序文件和 runtime 文件夹，再运行 qing-zip.exe。两者都需要 Microsoft Edge WebView2 运行时。','The installer uses your account folder and needs no administrator privileges by default. For the portable version, extract the whole ZIP, keep the runtime folder and supporting files together, and start qing-zip.exe. Both require Microsoft Edge WebView2.')],
    [L('如何验证下载的安装包？','How do I verify a download?'),L('当前版本未做 Windows 代码签名。请从本页链接的 GitHub Release 下载。在文件所在目录打开 PowerShell，运行以下命令。把文件名换成你下载的文件，与发布页提供的 .sha256 逐位比对。','The current Windows release is unsigned. Download from the GitHub release linked here. Run this in PowerShell in your download directory, substituting your filename. Compare the result with the release’s .sha256 file.')+`<code class="command">Get-FileHash -Algorithm SHA256 -LiteralPath '.\\${setup.name}'</code>`]
  ]
  return `<section class="wrap questions" id="faq"><h2>${L('常见问题','FAQ')}</h2><div>${questions.map(([q,a])=>`<details><summary>${q}${icon('plus')}</summary><p>${a}</p></details>`).join('')}</div></section>`
}

function downloads(L){
  return `<section class="download" id="download"><div class="wrap"><img src="/icon.png" width="90" height="90" alt="" loading="lazy"><h2>${L('下载','Download')} qing-zip</h2>
    <p><span data-version>v${version}</span>　·　Windows 10 (2004+) / 11　·　x64</p>
    <div class="packages">${[setup,portable].map((asset,i)=>`<div class="package" data-package="${i?'portable':'setup'}">
      <a class="btn ${i?'glass':'main'}" href="${asset.url}">${icon(i?'down':'windows',18)}${i?L('便携版','Portable'):L('安装版','Installer')}<small>${i?'ZIP':'EXE'} · ${(asset.size/1048576).toFixed(1)} MiB</small></a>
      <details><summary>SHA-256 ${icon('chev',15)}</summary><code>${asset.sha256}</code><a href="${asset.url}.sha256">${L('下载校验文件','Download hash')} ${icon('down',14)}</a></details></div>`).join('')}</div>
    <p class="notice">${L('此版本未签名，请在运行前核对 SHA-256。','This release is unsigned. Check SHA-256 before running it.')}<br>${L('需要','Requires')} <a href="https://developer.microsoft.com/microsoft-edge/webview2/">WebView2</a>　·　<a href="${repo}/releases">${L('全部版本','All releases')}</a>　·　<a data-notices href="${repo}/blob/v${version}/licenses/THIRD-PARTY-NOTICES.txt">${L('第三方声明','Third-party notices')}</a></p></div>
  </section>`
}
