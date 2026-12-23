/* Progressive motion, no third-party script and no camera permissions. */
(()=>{
'use strict';
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const $=(s,root=document)=>root.querySelector(s);
const $$=(s,root=document)=>Array.from(root.querySelectorAll(s));
const mail=$('.mail');
if(mail){
 let timer;
 mail.addEventListener('click',()=>{
  if(reduce.matches)return;
  mail.classList.add('opening');clearTimeout(timer);
  timer=setTimeout(()=>mail.classList.remove('opening'),1000);
 });
 // Connect the existing envelope scene to the normal, scrollable home.
 let frame=0;
 function paper(){frame=0;const section=mail.closest('.letter');if(!section)return;
  const t=reduce.matches?0:Math.max(0,Math.min(1,scrollY/Math.max(1,section.offsetHeight)*1.8));
  mail.style.setProperty('--scroll-lift',String(t));
  mail.style.setProperty('--scroll-fold',(t*17)+'deg');
 }
 addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(paper)},{passive:true});
 reduce.addEventListener('change',paper);paper();
}
if(!document.body.classList.contains('one-page')&&'IntersectionObserver' in window){
 // Only the photograph is animated; captions and original project text remain visible.
 const targets=$$('.case .ph img,.specimen-grid img,.specimen-poster img,.bleed__img img,.design-grid img');
 const observer=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
   if(!entry.isIntersecting)return;observer.unobserve(entry.target);
   if(reduce.matches||!entry.target.animate)return;
   entry.target.animate([{clipPath:'inset(0 0 12% 0)',opacity:.55,transform:'translateY(6px)'},{clipPath:'inset(0)',opacity:1,transform:'none'}],{duration:660,easing:'cubic-bezier(.22,.74,.25,1)'});
  });
 },{threshold:.15});
 targets.forEach(el=>observer.observe(el));
}
const disc=$('.deckPlayer .vinyl'), deck=$('.deckPlayer'), next=$('#forward'),prev=$('#rewind'),play=$('#play');
if(disc&&deck&&next&&prev&&play){
 disc.setAttribute('role','button');disc.tabIndex=0;disc.setAttribute('aria-label','转动唱片切换照片，回车播放或暂停');
 const hint=document.createElement('p');hint.className='disc-instruction';hint.textContent='转动唱片切换照片 · 点击封面看原图';
 // Keep hint in the left deck instead of creating a third grid child.
 deck.append(hint);
 let hold=null,angle=0,lastSwitch=0;
 function polar(e){const r=disc.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI}
 function rotate(deg){angle=deg;disc.style.setProperty('--disc-angle',deg+'deg')}
 disc.addEventListener('pointerdown',e=>{
  if(e.button!==0||reduce.matches)return;
  hold={id:e.pointerId,start:polar(e),total:0,angle};disc.setPointerCapture(e.pointerId);disc.classList.add('disc-held');deck.classList.add('disc-drawn');
 });
 disc.addEventListener('pointermove',e=>{
  if(!hold||e.pointerId!==hold.id)return;
  const now=polar(e),d=((now-hold.start+540)%360)-180;hold.start=now;hold.total+=d;rotate(hold.angle+hold.total);
 });
 function release(e){
  if(!hold||e.pointerId!==hold.id)return;
  const d=hold.total;hold=null;disc.classList.remove('disc-held');deck.classList.remove('disc-drawn');
  if(e.type!=='pointercancel'&&Math.abs(d)>21){(d>0?next:prev).click();lastSwitch=performance.now();rotate(Math.round(angle/30)*30)}
 }
 disc.addEventListener('pointerup',release);disc.addEventListener('pointercancel',release);
 disc.addEventListener('click',()=>{if(performance.now()-lastSwitch>450)play.click()});
 disc.addEventListener('keydown',e=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();play.click()}
  // Existing mixtape key handler already handles arrow keys.
 });
 disc.addEventListener('pointerenter',()=>deck.classList.add('disc-drawn'));disc.addEventListener('pointerleave',()=>{if(!hold)deck.classList.remove('disc-drawn')});
}
const asciiToggle=$('#ascii-toggle'),asciiArt=$('#ascii-art');
if(asciiToggle&&asciiArt){
 asciiToggle.addEventListener('click',async()=>{
  if(!asciiArt.hidden){asciiArt.hidden=true;asciiToggle.setAttribute('aria-expanded','false');asciiToggle.textContent='查看 Toto 的字符画';return}
  try {
   if(!asciiArt.textContent){const im=new Image();im.src='assets/img/design/toto-sun.webp';await im.decode();
    const c=document.createElement('canvas');c.width=60;c.height=37;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0,60,37);
    const d=ctx.getImageData(0,0,60,37).data,palette='@%#*+=-:. ';let out='';
    for(let y=0;y<37;y++){for(let x=0;x<60;x++){const z=4*(y*60+x),lum=.2126*d[z]+.7152*d[z+1]+.0722*d[z+2];out+=palette[Math.min(9,Math.round(lum/255*9))]}out+='\n'}asciiArt.textContent=out;
   }
   asciiArt.hidden=false;asciiToggle.setAttribute('aria-expanded','true');asciiToggle.textContent='收起字符画';
  }catch{asciiToggle.textContent='字符画加载失败，点击重试'}
 });
}
const gallery=$('.design-dialog');
if(gallery){
 $$('.design-grid button').forEach(button=>button.addEventListener('click',()=>{
  const source=$('img',button), dest=$('img',gallery);
  dest.src=source.currentSrc||source.src;dest.alt=source.alt;gallery.showModal();
 }));
 $('.design-dismiss',gallery).onclick=()=>gallery.close();
 gallery.addEventListener('click',e=>{if(e.target===gallery){const r=gallery.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)gallery.close()}});
}
})();
