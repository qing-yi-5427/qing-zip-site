import {context,icon} from './ui.mjs'

// Both travel photographs are local website assets.
export function demo(lang) {
  const {L,home}=context(lang)
  const file=L('雪山日照','Alpenglow')
  const options=[
    [L('自动重命名','Auto-rename'),L('新照片另存一份，原来的照片留在原处。','Save the incoming photo under a new name and keep the original.')],
    [L('跳过','Skip'),L('只保留已有照片。需要时可以单独重试跳过的文件。','Keep the existing photo. Skipped files can be retried separately.')],
    [L('替换','Replace'),L('用包内照片替换已有照片。替换授权只对本次任务有效。','Overwrite the existing photo with the incoming one, for this task only.')]
  ]
  return `<section class="layers" id="demo">
    <div class="wrap deep">
      <div class="stack" aria-hidden="true">
        <div class="pool"></div>
        <div class="layer photo"><img src="/peak.webp" alt="" width="640" height="360" loading="lazy"></div>
        <div class="layer inner"><strong>7z</strong></div>
        <div class="layer outer"><strong>ZIP</strong></div>
      </div>
      <div class="lab-controls">
        <div class="eyebrow">${icon('extract',17)} ${L('深度解压','Deep extraction')}</div>
        <h2>${L('一层又一层，<br>一次解开。','Nested archives.<br>One extraction.')}</h2>
        <p>${L('ZIP 里又套着 7z？确认保存位置，qing-zip 就会逐层解压，保留照片所在的文件夹。遇到不同的密码，可以在任务里接着处理。','A 7z inside a ZIP? Confirm the destination and let qing-zip unpack each layer, keeping the photo folder. If the next layer needs another password, resume from Tasks.')}</p>
        <div class="deep-actions">
          <button class="btn glass unpack" aria-controls="example-path">
            <span>${icon('play',16)} ${L('演示深度解压','Run demo')}</span>
            <span hidden>${icon('refresh',16)} ${L('重置示例','Reset demo')}</span>
          </button>
          <a class="text-link" href="${home}guides/split-and-nested-archives/">${L('查看指南','How it works')} ${icon('arrow',16)}</a>
        </div>
        <div id="example-path" aria-live="polite">
          <span>${L('旅途.zip　›　精选.7z　›　照片 / 雪山日照.webp','Trip.zip　›　Picks.7z　›　Photos / Alpenglow.webp')}</span>
          <span hidden>${L('精选.7z　›　照片 / 雪山日照.webp','Picks.7z　›　Photos / Alpenglow.webp')}</span>
          <span hidden>${icon('check',17)} ${L('旅途 / 照片 / 雪山日照.webp','Trip / Photos / Alpenglow.webp')}</span>
        </div>
      </div>
    </div>
  </section>
  <section class="demo"><div class="wrap lab">
    <div class="lab-controls"><div class="eyebrow">${icon('shield',17)} ${L('同名文件处理','File conflicts')}</div>
    <h2>${L('同名照片，<br>怎么留？','Two photos.<br>One filename.')}</h2>
    <p>${L('目标文件夹里已经有一张「雪山日照」。试着换一种解压方式，看看会留下哪一张。','The folder already contains Alpenglow.webp. Choose how to handle the incoming file and see what stays.')}</p>
    <div class="choices" role="group" aria-label="${L('同名文件','Duplicate names')}">${options.map(([label],i)=>`<button aria-pressed="${!i}" data-mode="${i}">${label}</button>`).join('')}</div>
    <small>${L('仅使用示例图片，不会读取或修改你的文件。','This simulation uses sample images only. Your files stay untouched.')}</small></div>
    <div class="experiment" data-choice="0">
      <div class="demo-photos">
        ${['lake','peak'].map((id,i)=>`<figure class="${id}"><img alt="${i?L('雪峰日落','Mountain at sunset'):L('湖中倒影','Mountain lake')}" src="/${id}.webp" loading="lazy" width="640" height="360"><figcaption><span>${i?L('包内照片','Incoming'):L('已有照片','Existing')}</span>${file}.webp</figcaption></figure>`).join('')}
      </div>
      <div class="outcome" aria-live="polite">
        <strong>${icon('browse',19)} ${L('解压后的文件夹','Destination folder')}</strong>
        ${options.map(([,description],i)=>`<div class="result" ${i?'hidden':''}><div class="filelist">${(i===0?['lake','peak']:i===1?['lake']:['peak']).map((image,j)=>`<span><img src="/${image}.webp" width="40" height="30" alt="" loading="lazy">${file}${j?' (1)':''}.webp</span>`).join('')}</div><p>${description}</p></div>`).join('')}
      </div>
    </div>
  </div></section>`
}
