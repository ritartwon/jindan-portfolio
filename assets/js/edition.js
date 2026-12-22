(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 导航：滚动状态 + 手机菜单 */
  var nav = $("#nav");
  function onNav() {
    if (nav) nav.classList.toggle("is-scrolled", window.pageYOffset > 6);
  }
  var toggle = $("#navToggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("menu-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$(".nav__links a").forEach(function (a) {
      a.addEventListener("click", function () {
        document.body.classList.remove("menu-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }
  /* ---------------------------------------------------------------- 灯箱 */
  var lb = null, lbImgs = [], lbIndex = 0;
  function canZoom(img) {
    if (!img || img.closest(".folio-ui, .specimen-grid, [data-archive]") || img.closest("button") || img.closest("a") || img.classList.contains("stk") || img.classList.contains("pcard__chip")) return false;
    if (img.classList.contains("pcard__media-img")) return false;
    var fig = img.closest("figure, .ph, .pcard__media");
    return !!fig;
  }
  function captionOf(img) {
    var fig = img.closest("figure");
    var cap = fig && fig.querySelector("figcaption");
    return cap ? cap.textContent.trim() : (img.getAttribute("alt") || "");
  }
  function buildLightbox() {
    if (lb) return lb;
    lb = document.createElement("div");
    lb.className = "lb";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.innerHTML = '<button class="lb__close" aria-label="关闭">×</button>' +
                   '<button class="lb__nav lb__nav--prev" aria-label="上一张">‹</button>' +
                   '<figure class="lb__fig"><img alt=""><figcaption></figcaption></figure>' +
                   '<button class="lb__nav lb__nav--next" aria-label="下一张">›</button>';
    document.body.appendChild(lb);
    lb.setAttribute('aria-label','项目图片');
    swipe(lb,stepLightbox);
    $('.lb__fig img',lb).onclick=()=>$('.lb__fig',lb).classList.toggle('expanded');
    lb.addEventListener("click", function (e) {
      if (e.target === lb || e.target.classList.contains("lb__close")) closeLightbox();
      else if (e.target.classList.contains("lb__nav--prev")) stepLightbox(-1);
      else if (e.target.classList.contains("lb__nav--next")) stepLightbox(1);
    });
    return lb;
  }
  function openLightbox(img) {
    lbImgs = $$("main img").filter(canZoom);
    lbIndex = lbImgs.indexOf(img);
    if (lbIndex < 0) return;
    buildLightbox();
    lb.origin=img;
    renderLightbox();
    lb.classList.add("is-on");
    document.body.classList.add("lb-open");
    $('.lb__close',lb).focus({preventScroll:true});
  }
  function renderLightbox() {
    var img = lbImgs[lbIndex];
    if (!img) return;
    var big = lb.querySelector(".lb__fig img");
    const frame=big.parentElement;
    frame.classList.toggle('expanded',!!img.closest('.longfig'));
    frame.scrollTop=0;
    big.src = img.currentSrc || img.src;
    if(!reduce) big.animate([{opacity:0,transform:"translateY(8px)"},{opacity:1,transform:"none"}],{duration:320});
    big.alt = img.getAttribute("alt") || "";
    lb.querySelector(".lb__fig figcaption").textContent = (lbIndex+1)+' / '+lbImgs.length+'　 '+captionOf(img);
    lb.querySelector(".lb__nav--prev").style.visibility = lbImgs.length > 1 ? "visible" : "hidden";
    lb.querySelector(".lb__nav--next").style.visibility = lbImgs.length > 1 ? "visible" : "hidden";
  }
  function stepLightbox(d) {
    if (!lbImgs.length) return;
    lbIndex = (lbIndex + d + lbImgs.length) % lbImgs.length;
    renderLightbox();
  }
  function closeLightbox() {
    if (!lb) return;
    lb.classList.remove("is-on");
    document.body.classList.remove("lb-open");
    lb.origin?.focus({preventScroll:true});
  }
  document.addEventListener("click", function (e) {
    var img = e.target.closest && e.target.closest("main img");
    if (img && canZoom(img)) { e.preventDefault(); openLightbox(img); }
  });
  document.addEventListener("keydown", function (e) {
    if (!lb || !lb.classList.contains("is-on")) return;
    if(e.key==='Tab'){
      const choices=$$('button',lb).filter(b=>b.style.visibility!=='hidden');
      e.preventDefault();
      choices[(choices.indexOf(document.activeElement)+(e.shiftKey?-1:1)+choices.length)%choices.length].focus();
      return;
    }
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowLeft") stepLightbox(-1);
    else if (e.key === "ArrowRight") stepLightbox(1);
  });

  /* ------------------------------------------------------- 现场返图轮播 */
  var gals = $$("[data-gal]");
  gals.forEach(function (gal) {
    var track = $(".gal__track", gal);
    var prev = $(".gal__btn--prev", gal);
    var next = $(".gal__btn--next", gal);
    if (!track) return;
    function step() {
      var item = track.querySelector(".gal__item");
      return item ? item.getBoundingClientRect().width + 14 : 200;
    }
    function sync() {
      var max = track.scrollWidth - track.clientWidth - 2;
      if (prev) prev.disabled = track.scrollLeft <= 2;
      if (next) next.disabled = track.scrollLeft >= max;
    }
    if (prev) prev.addEventListener("click", function () { track.scrollBy({ left: -step() * 2, behavior: reduce ? "auto" : "smooth" }); });
    if (next) next.addEventListener("click", function () { track.scrollBy({ left: step() * 2, behavior: reduce ? "auto" : "smooth" }); });
    track.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);

    /* 桌面拖拽 */
    var down = false, startX = 0, startLeft = 0, moved = 0;
    track.addEventListener("mousedown", function (e) {
      down = true; moved = 0;
      startX = e.pageX; startLeft = track.scrollLeft;
      track.classList.add("is-drag");
    });
    window.addEventListener("mouseup", function () { down = false; track.classList.remove("is-drag"); });
    track.addEventListener("mousemove", function (e) {
      if (!down) return;
      e.preventDefault();
      var dx = e.pageX - startX;
      moved = Math.abs(dx);
      track.scrollLeft = startLeft - dx;
    });
    track.addEventListener("click", function (e) {
      if (moved > 6) { e.preventDefault(); e.stopPropagation(); }
    }, true);
    sync();
  });


const easing='cubic-bezier(.2,.75,.25,1)';
function swipe(node,move){
 let start;
 node.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
 node.addEventListener('touchend',e=>{
  if(!start)return;
  const t=e.changedTouches[0],dx=t.clientX-start.clientX,dy=t.clientY-start.clientY;
  if(Math.abs(dx)>52&&Math.abs(dx)>Math.abs(dy)*1.7) move(dx<0?1:-1);
  start=null;
 },{passive:true});
}
$$('main img').filter(canZoom).forEach(img=>{
 img.tabIndex=0;
 img.setAttribute('role','button');
 img.setAttribute('aria-label','放大查看 '+captionOf(img));
 img.addEventListener('keydown',e=>{
  if(['Enter',' '].includes(e.key)){e.preventDefault();openLightbox(img)}
 })
})
const portrait=$('.portrait');
if(portrait){
 let active=0,paused=true,over=false,visible=true,tick,elapsed=0,stamp;
 const frames=$$('.slides a'),control=$('.playback'),bar=$('.timer b'),time=7600;
 const label=$('.slidebar span');control.textContent='▶';control.setAttribute('aria-label','播放轮播');
 label.setAttribute('aria-live','off');
 const update=()=>{
  cancelAnimationFrame(tick);
  control.textContent=paused?'▶':'Ⅱ';
  control.setAttribute('aria-label',paused?'播放轮播':'暂停轮播');
  bar.style.transform='scaleX('+(elapsed/time)+')';
  if(paused||over||!visible||document.hidden||portrait.matches(':focus-within')&&$('.slides').contains(document.activeElement))return;
  stamp=performance.now();
  tick=requestAnimationFrame(count)
 };
 function count(now){
  elapsed+=Math.max(0,now-stamp);stamp=now;
  if(elapsed>=time){change(1);return}
  bar.style.transform='scaleX('+elapsed/time+')';
  tick=requestAnimationFrame(count);
 }
 function change(direction){
  const last=frames[active];
  active=(active+direction+frames.length)%frames.length;
  const next=frames[active];
  for(const f of frames){
   f.getAnimations().forEach(a=>a.cancel());
   f.hidden=f!==next&&f!==last;f.inert=f!==next;
   f.style.zIndex=f===next?'2':'1';
  }
  next.hidden=false;
  if(!reduce){
   const motion=next.animate([{clipPath:direction>0?'inset(0 0 0 100%)':'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:800,easing});
   motion.onfinish=()=>{if(next===frames[active])last.hidden=true};
   last.animate([{transform:'none'},{transform:'translateX('+(-direction*7)+'%)'}],{duration:800,easing});
   label.animate([{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:460,easing})
  }else last.hidden=true;
  label.textContent=String(active+1).padStart(2,'0')+'　/　'+String(frames.length).padStart(2,'0')+'　　 个人照片';
  elapsed=0;update()
 }
 control.onclick=()=>{paused=!paused;update()};
 $$('.slidebar button:not(.playback)').forEach((b,i)=>b.onclick=()=>change(i?1:-1));
 const deck=$('.slides');
 swipe(deck,change);
 deck.onmouseenter=()=>{if(matchMedia('(hover:hover)').matches){over=true;update()}};
 deck.onmouseleave=()=>{over=false;update()};
 deck.onfocusin=update;deck.onfocusout=()=>requestAnimationFrame(update);
 portrait.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   const link=deck.contains(document.activeElement);change(e.key==='ArrowRight'?1:-1);
   if(link)frames[active].focus({preventScroll:true})
  }
 };
 document.addEventListener('visibilitychange',update);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(portrait);
 update()
}
function rise(el,delay=0){
 if(!reduce)el.animate([{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'none'}],{duration:650,delay,easing,fill:'backwards'})
}
const tabs=$$('.filters a');
if(tabs.length){
 const filter=()=>{
  const hash=tabs.some(a=>a.hash===location.hash)?location.hash:'#all';
  tabs.forEach(a=>{if(a.hash===hash)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
  $$('[data-catalog-group]').forEach(group=>{group.hidden=hash!=='#all'&&hash!=='#'+group.dataset.catalogGroup});
  let n=0;
  $$('.project').forEach(a=>{
   a.hidden=hash!=='#all'&&'#'+a.dataset.category!==hash;
   if(!a.hidden)rise(a,Math.min(n++,4)*65)
  });
 };
 filter();window.addEventListener('hashchange',filter)
}
if(!reduce){
 const reveal=new IntersectionObserver(entries=>{
  entries.forEach(e=>{
   if(!e.isIntersecting)return;
   reveal.unobserve(e.target);rise(e.target,e.target.matches('.project:nth-child(even)')?90:0);
  })
 },{threshold:0});
 $$('.selected .project,.duo,.life-item,.nums,.lead-block,.longset-head,.profile-list li,.site-entry,.case-follow,.mt__result').forEach(el=>reveal.observe(el));
 $$('details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)rise(d.lastElementChild)}))
}
if($('.case-follow')){
 const line=document.createElement('div');line.className='reading';line.ariaHidden='true';nav.append(line);
 const paint=()=>line.style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)))+')';
 addEventListener('scroll',paint,{passive:true});new ResizeObserver(paint).observe(document.body);paint();
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('menu-open'))toggle.click()});
})();
;(()=>{
 const song=document.querySelector('#rose');
 if(song){
  const buttons=document.querySelectorAll('.sound,.phones'),label=document.querySelector('.sound span');
  song.volume=.42;
  function sync(){
   const on=!song.paused;
   document.querySelector('.portrait').classList.toggle('playing',on);
   buttons.forEach(b=>{b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',on?'暂停背景音乐':'播放背景音乐')})
   label.textContent=on?'暂停音乐':'开启音乐'
  }
  song.onplaying=sync;song.onpause=sync;
  buttons.forEach(btn=>btn.onclick=()=>{if(song.paused)song.play().catch(()=>{sync();label.textContent='重试播放'});else song.pause()});
  window.addEventListener('pagehide',()=>song.pause());
 }
 const list=document.querySelector('.life-list:not([data-archive])');if(!list)return;
 const posts=Array.from(list.querySelectorAll('.life-item'));
 const album=document.createElement('div');
 album.className='album';
 album.innerHTML='<div class="phone"><div class="phonehead"><i>Rita</i><b></b><span>♡</span></div><div class="photo"></div><div class="thumbs" aria-label="切换生活照片"></div></div><div class="notes"><div class="album-nav"><span aria-live="polite"></span><button aria-label="上一篇">←</button><button aria-label="下一篇">→</button></div></div>';
 const screen=album.querySelector('.photo'),texts=album.querySelector('.notes'),thumbs=album.querySelector('.thumbs');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let current=0;
 function select(n){
  current=(n+posts.length)%posts.length;
  posts.forEach((p,i)=>{
   const show=i===current;
   screen.children[i].hidden=texts.children[i+1].hidden=!show;
   thumbs.children[i].setAttribute('aria-pressed',String(show))
  });
  album.querySelector('.album-nav span').textContent='0'+(current+1)+'　/　05　　CAMERA ROLL';
  if(!reduce){
   screen.children[current].animate([{opacity:.5,transform:'scale(1.05)'},{opacity:1,transform:'none'}],{duration:450,easing:'ease-out'});
   texts.children[current+1].animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:360})
  }
 }
 posts.forEach((p,i)=>{
  const fig=p.querySelector('figure'),pic=fig.querySelector('img'),b=document.createElement('button');
  b.setAttribute('aria-label',pic.alt);b.onclick=()=>select(i);
  const thumb=new Image();thumb.src=pic.src;thumb.alt='';b.append(thumb);thumbs.append(b);
  screen.append(fig);texts.append(p.querySelector('.life-item__text'))
 });
 list.replaceWith(album);
 album.querySelectorAll('.album-nav button').forEach((b,i)=>b.onclick=()=>select(current+(i?1:-1)));
 let initial=null,justSwiped=false;
 screen.addEventListener('touchstart',e=>{initial=e.touches[0];justSwiped=false},{passive:true});
 screen.addEventListener('touchend',e=>{
  if(!initial)return;
  const t=e.changedTouches[0],dx=t.clientX-initial.clientX;
  if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(t.clientY-initial.clientY)*1.4){justSwiped=true;select(current+(dx<0?1:-1))}
  initial=null
 },{passive:true});
 screen.addEventListener('click',e=>{if(justSwiped&&e.detail){e.stopPropagation();justSwiped=false}},true);
 album.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){select(current+(e.key==='ArrowRight'?1:-1));thumbs.children[current].focus({preventScroll:true})}};
 select(0)
})();

;(() => {
 const page = document.querySelector('.one-page');
 if (!page) return;
 const menu = page.querySelector('#navToggle');
 const links = [...page.querySelectorAll('#links a')];
 const scenes = links.slice(1).map(link => document.querySelector(link.hash));
 const progress = page.querySelector('.page-progress');
 const opening = page.querySelector('.letter');
 const nav = page.querySelector('#nav');
 const home = page.querySelector('#home');
 const motion = matchMedia('(prefers-reduced-motion: reduce)');
 const ease = value => {
  const t = Math.min(1,Math.max(0,value));
  return t*t*(3-2*t);
 };
 let previous = -1;
 function blendCover() {
  if (!opening || !home) return;
  const height = Math.max(1,opening.offsetHeight);
  const t = motion.matches ? 1 : Math.min(1,Math.max(0,scrollY / height));
  if (previous === t) return;
  previous = t;
  const unfold = ease(t / .55);
  const reveal = ease((t-.15)/.58);
  const title = ease((t-.08)/.52);
  opening.style.setProperty('--rise', (-unfold*3.5)+'svh');
  opening.style.setProperty('--veil',motion.matches?1:1-.65*title);
  opening.style.setProperty('--lift', (title*6)+'svh');
  opening.style.setProperty('--ink-alpha',1-title);
  opening.style.setProperty('--hint-alpha',1-ease(t/.19));
  home.style.setProperty('--enter-offset', (1-reveal)*32+'px');
  home.style.setProperty('--enter-alpha', .2+.8*reveal);
  nav.style.setProperty('--nav-alpha',ease((t-.62)/.36));
 }
 motion.addEventListener('change',()=>{previous=-1;updateSection()});
 let frame = 0;

 function updateSection() {
  blendCover();
  let active = '#home';
  for (const scene of scenes) {
   if (scene.getBoundingClientRect().top <= innerHeight * .36) active = '#' + scene.id;
  }
  for (const link of links) {
   if (link.hash === active) link.setAttribute('aria-current', 'location');
   else link.removeAttribute('aria-current');
  }
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  progress.style.transform = 'scaleX(' + Math.min(1, Math.max(0, scrollY / maxScroll)) + ')';
  frame = 0;
 }

 links.forEach(link => link.addEventListener('click', () => {
  if (menu.getAttribute('aria-expanded') === 'true') menu.click();
 }));
 addEventListener('scroll', () => {
  if (!frame) frame = requestAnimationFrame(updateSection);
 }, { passive: true });
 addEventListener('resize', updateSection);
 updateSection();
})();
