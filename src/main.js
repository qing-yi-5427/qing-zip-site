'use strict'
const $=(selector,scope=document)=>scope.querySelector(selector)
const $$=(selector,scope=document)=>[...scope.querySelectorAll(selector)]
const header=$('header'), menu=$('.menu'), en=document.documentElement.lang==='en'
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const onScroll=()=>header.classList.toggle('scrolled',scrollY>18)
onScroll()
addEventListener('scroll',onScroll,{passive:true})
function openMenu(open){
  menu.setAttribute('aria-expanded',open)
  header.classList.toggle('open',open)
}
menu.onclick=e=>{
  const open=!header.classList.contains('open')
  openMenu(open)
  if(open&&e.detail===0)$('nav a').focus()
}
document.addEventListener('click',e=>{if(!menu.contains(e.target))openMenu(false)})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&header.classList.contains('open')){openMenu(false);menu.focus()}
})
header.addEventListener('focusout',e=>{if(e.relatedTarget&&!header.contains(e.relatedTarget))openMenu(false)})
matchMedia('(max-width:800px)').addEventListener('change',()=>openMenu(false))

if($('#tour')) initTour()
function initTour(){
  const tour=$('#tour'), slides=$$('.slide'), labels=$$('.select'), captions=$$('.caption')
  const viewer=$('.viewer'), viewport=$('.viewport'), full=$('img',viewport),zoom=$('.zoom')
  const toggle=$('.toggle')
  let index=0,interval,swiped=false
  function setZoom(on){
    zoom.setAttribute('aria-pressed',on)
    viewport.classList.toggle('actual',on)
    if(on){
      viewport.scrollLeft=(full.offsetWidth-viewport.offsetWidth)/2
      viewport.scrollTop=(full.offsetHeight-viewport.offsetHeight)/2
    }
  }
  function show(next){
    index=(next+slides.length)%slides.length
    slides.forEach((s,i)=>{
      const active=i===index
      s.classList.toggle('active',active)
      s.setAttribute('aria-hidden',!active)
      s.tabIndex=active?0:-1
      labels[i].setAttribute('aria-pressed',active)
      captions[i].hidden=!active
    })
    if(viewer.open){
      setZoom(false)
      full.src=slides[index].href
      full.alt=$('img',slides[index]).alt
      $('.view-title').textContent=(index+1)+' / '+slides.length+'　'+labels[index].textContent
    }
  }
  function stop(){
    clearInterval(interval)
    interval=null
    tour.classList.remove('playing')
    toggle.setAttribute('aria-label',en?'Play tour':'播放导览')
  }
  function play(restart){
    stop()
    tour.classList.add('present')
    if(restart||index===slides.length-1)show(0)
    tour.classList.add('playing')
    toggle.setAttribute('aria-label',en?'Pause tour':'暂停导览')
    interval=setInterval(()=>{
      if(index===slides.length-1)stop()
      else show(index+1)
    },5000)
  }
  function select(next){stop();show(next)}
  function expand(){
    stop()
    viewer.showModal()
    show(index)
    $('.close').focus()
  }
  const launch=$('.play-tour')
  launch.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey)return
    e.preventDefault()
    if(location.hash!=='#tour')history.pushState(null,'','#tour')
    play(true)
    tour.scrollIntoView({block:'start'})
    toggle.focus({preventScroll:true})
  })
  toggle.onclick=()=>interval?stop():play(false)
  labels.forEach((el,i)=>el.onclick=()=>select(i))
  for(const b of $$('.next'))b.onclick=()=>select(index+1)
  for(const b of $$('.prev'))b.onclick=()=>select(index-1)
  for(const s of slides)s.onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey)return
    e.preventDefault()
    if(!swiped)expand()
  }
  $('.expand').onclick=expand
  $('.close').onclick=()=>viewer.close()
  zoom.onclick=()=>setZoom(!viewport.classList.contains('actual'))
  full.onclick=()=>{if(!swiped)zoom.click()}
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||(!viewer.open&&!tour.contains(document.activeElement)))return
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault()
      const focusOnSlide=document.activeElement.matches('.slide')
      select(index+(e.key==='ArrowLeft'?-1:1))
      if(focusOnSlide)slides[index].focus({preventScroll:true})
    }
  })
  for(const region of [$('.slides'),viewport]){
    let start
    region.addEventListener('touchstart',e=>{
      swiped=false
      start=e.touches.length===1&&!region.classList.contains('actual')?e.touches[0]:null
    },{passive:true})
    region.addEventListener('touchend',e=>{
      if(!start||e.touches.length)return
      const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY
      if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.3){
        swiped=true
        select(index+(dx<0?1:-1))
        setTimeout(()=>{swiped=false},350)
      }
      start=null
    },{passive:true})
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
  const observer=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting){
      if(interval)stop()
      if(entry.boundingClientRect.top>0)tour.classList.remove('present')
    }
  })
  observer.observe(tour)
  const options=$$('[data-mode]'), results=$$('.result')
  const stack=$('.stack'),unpack=$('.unpack'),paths=$$('#example-path span')
  function showResult(control,output){
    const bottom=output.getBoundingClientRect().bottom
    const top=control.getBoundingClientRect().top-header.offsetHeight-20
    // Keep both the controls and their output in sight on a small screen.
    if(bottom>innerHeight-12&&top>0)scrollBy({top:Math.min(top,bottom-innerHeight+22)})
  }
  let timer
  function depth(level){
    stack.classList.toggle('opened',level!==0)
    stack.classList.toggle('done',level===2)
    paths.forEach((p,i)=>p.hidden=level!==i)
    $$('span',unpack).forEach((span,i)=>span.hidden=i===0?level!==0:level===0)
  }
  unpack.onclick=()=>{
    clearTimeout(timer)
    if(stack.classList.contains('opened'))depth(0)
    else if(reduced.matches)depth(2)
    else{
      depth(1)
      timer=setTimeout(()=>depth(2),1150)
    }
    showResult(unpack,stack)
  }
  options.forEach((button,mode)=>button.onclick=()=>{
    $('.experiment').dataset.choice=mode
    options.forEach((el,i)=>{
      el.setAttribute('aria-pressed',mode===i)
      results[i].hidden=mode!==i
    })
    showResult($('.choices'),$('.outcome'))
  })
}
