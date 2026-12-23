/* Portfolio edition. Shared image viewer plus independent modules per page. */
(()=>{
'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s)), $$n=n=>String(n).padStart(2,'0');
const data = {
"concert-mobile":"assets/img/games/concert-mobile-home.jpg",
"concert-wardrobe":"assets/img/games/concert-mobile-wardrobe.jpg",
"fandna-result":"assets/img/games/fan-mobile-result.jpg",
"fandna-chart":"assets/img/games/fan-mobile-radar.jpg",
  "design-toto": "assets/img/design/toto-sun.webp",
  "design-artist": "assets/img/design/jungwon.webp",
  "design-fruit": "assets/img/design/cherry.webp",
  "photo9": "assets/img/birthday/fan-09.jpg",
  "photo6": "assets/img/birthday/fan-06.jpg",
  "board": "assets/img/board/board-1.jpg",
  "fans": "assets/img/fan/fan-p3.jpg",
  "fan": "assets/img/fan/fan-p1.jpg",
  "photo5": "assets/img/birthday/fan-05.jpg",
  "campus": "assets/img/campus/class-1200.webp",
  "field2": "assets/img/research/field-4.jpg",
  "med": "assets/img/medicine/box.jpg",
  "live": "assets/img/life/concert.jpg",
  "booth": "assets/img/campus/booth.jpg",
  "door": "assets/img/birthday/record-4.jpg",
  "print2": "assets/img/birthday/record-7.jpg",
  "mia": "assets/img/perfect-specimen/poster.jpg",
  "journey": "assets/img/journey/shop.jpg",
  "event": "assets/img/birthday/record-2-900.webp",
  "entry": "assets/img/birthday/entrance.jpg",
  "photo1": "assets/img/birthday/fan-01.jpg",
  "food": "assets/img/life/food.jpg",
  "game": "assets/img/game-poster.jpg",
  "home": "assets/img/journey/home.jpg",
  "cast": "assets/img/perfect-specimen/character.jpg",
  "pet": "assets/img/life/pet.jpg",
  "photo2": "assets/img/birthday/fan-02.jpg",
  "photo4": "assets/img/birthday/fan-04.jpg",
  "story": "assets/img/perfect-specimen/storyboard.jpg",
  "travel": "assets/img/life/travel.jpg",
  "screen": "assets/img/birthday/screen-big-1.jpg",
  "still": "assets/img/perfect-specimen/film-still.jpg",
  "tv": "assets/img/life/natural-high.webp",
  "onsite": "assets/img/birthday/onsite.jpg",
  "place": "assets/img/perfect-specimen/setting.jpg",
  "field": "assets/img/research/field-2.jpg",
  "screen2": "assets/img/birthday/screen-big-2.jpg",
  "photo3": "assets/img/birthday/fan-03.jpg",
  "acts": "assets/img/perfect-specimen/three-act.jpg",
  "photo7": "assets/img/birthday/fan-07.jpg",
  "graphic": "assets/img/board/board-2.jpg",
  "photo8": "assets/img/birthday/fan-08.jpg",
  "concept": "assets/img/perfect-specimen/concept.jpg",
  "openbox": "assets/img/medicine/box-open.jpg",
  "material": "assets/img/birthday/record-3.jpg"
};
const uri = key => data[key];
  const img=(key,alt='')=>'<img data-key="'+key+'" alt="'+alt+'" draggable="false" loading="lazy" decoding="async">';
function hydrate(root){root.querySelectorAll('img[data-key]').forEach(el=>el.src=uri(el.dataset.key))}
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
function animate(el,from,to,ms=450){if(!reduced.matches)el.animate([from,to],{duration:ms,easing:'cubic-bezier(.22,.72,.24,1)'})}
function fade(el){animate(el,{opacity:.3,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'})}
const svg=path=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';
const ico={next:svg('m9 5 7 7-7 7'),previous:svg('m15 5-7 7 7 7'),close:svg('M6 6l12 12M18 6 6 18'),list:svg('M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12'),folder:svg('M2 19V5a1 1 0 011-1h7l3 3h8a1 1 0 011 1v11a1 1 0 01-1 1H3a1 1 0 01-1-1zM2 10h20'),play:svg('M6 4l13 8-13 8z'),pause:svg('M6 4h3v16H6zM15 4h3v16h-3z'),rewind:svg('M19 4 7 12l12 8zM5 4h1v16H5z'),forward:svg('M5 4l12 8-12 8zM18 4h1v16h-1z')};
function fill(el){el.style.setProperty('--pct',((+el.value- +el.min)/Math.max(1,+el.max- +el.min))*100+'%')}

const viewer=$('#viewer'),detail=$('#detail');
$$('dialog').forEach(d=>{
 const x=d.querySelector('.dismiss');x.innerHTML=ico.close;x.onclick=()=>d.close();
 d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()});
 let down;d.addEventListener('touchstart',e=>{if(d!==viewer&&d.scrollTop<=0&&e.touches[0].clientY<d.getBoundingClientRect().top+75)down=e.touches[0].clientY;else down=null},{passive:true});
 d.addEventListener('touchend',e=>{if(down!=null&&e.changedTouches[0].clientY-down>80)d.close()})
});
let pictures=[],idx=0,picLabel='',picTitles=null;
const vpic=$('#vpic'),vCount=$('#vtools small');
$('#vtools button:first-child').innerHTML=ico.previous;$('#vtools button:last-child').innerHTML=ico.next;
$('#vtools button:first-child').onclick=()=>switchImage(idx-1);$('#vtools button:last-child').onclick=()=>switchImage(idx+1);
function showImages(pics,start,label,titles=null){
 pictures=pics;picLabel=label;picTitles=titles;$('#vtools').hidden=pics.length===1;
 if(!viewer.open)viewer.showModal();switchImage(start)
}
function zoomPic(z){
 vpic.classList.toggle('zoom',z);$('#zoom').textContent=z?'适合屏幕':'放大细节';
 if(z){vpic.scrollLeft=(vpic.scrollWidth-vpic.clientWidth)/2;vpic.scrollTop=0}else vpic.scrollTo(0,0)
}
function switchImage(k){
 idx=(k+pictures.length)%pictures.length;let src=uri(pictures[idx]);
 const title=picTitles?picTitles[idx]:picLabel;
 $('#vhead span').textContent=title;
 vCount.textContent=$$n(idx+1)+' / '+$$n(pictures.length);vpic.querySelector('img').src=src;vpic.querySelector('img').alt=title;zoomPic(false);fade(vpic.querySelector('img'))
}
let swipeTime=-999;
$('#zoom').onclick=()=>zoomPic(!vpic.classList.contains('zoom'));
vpic.onclick=()=>{if(performance.now()-swipeTime>300)$('#zoom').click()};
function swipe(el,fun){
 let start;el.addEventListener('touchstart',e=>{start=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
 el.addEventListener('touchend',e=>{if(!start)return;const dx=e.changedTouches[0].clientX-start[0],dy=e.changedTouches[0].clientY-start[1];start=null;if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.4&&!el.classList.contains('zoom')){swipeTime=performance.now();fun(-Math.sign(dx))}},{passive:true})
}
swipe(vpic,d=>switchImage(idx+d));

document.addEventListener('keydown',e=>{
 if(!viewer.open||!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();switchImage(idx+(e.key==='ArrowRight'?1:-1))
});
viewer.addEventListener('close',()=>{$('#vpic img').removeAttribute('src')});

if($('#folders')){
const projects=[
['视觉设计',5,'Studio',['design-toto','design-artist','design-fruit'],'small-design','IP 角色设定、创意海报、系列视觉与 AI 辅助设计','以家里的黑色泰迪俏俏为原型，我设计了 Toto 的形象、三视图和动作，也尝试把同一套视觉概念延展到系列海报。','收录 Toto 的角色设定与 3 张 IP 海报，以及艺人、校园节日和水果系列海报。'],
['演唱会大作战',6,'Pixel game',['concert-mobile','concert-wardrobe'],'game-concert','原创玩法策划、像素视觉与 Vibe Coding','我把演唱会前的抢票、找票务、旅行攻略和换装准备，设计成一个月的随机生活事件。玩家带着自己搭配的像素小人，完成赶路收集与终场节奏挑战。','支持手机触控与电脑键盘，可选择艺人主题、原创或本地 BGM，并保存本机进度。'],
['FAN DNA · 追星基因研究所',6,'Interactive',['fandna-result','fandna-chart'],'game-fandna','兴趣标签设计、分支叙事、界面策划与 Vibe Coding','我从粉丝的音乐偏好和追星习惯出发，设计了人格测试、精灵角色与全球艺人推荐，并加入可以反复体验的平行追星人生。','20 道情景题、六维分析、8 位原创精灵，以及 8 年 32 个节点的互动故事。'],

['艺人主题活动',1,'Events',['event','door','entry'],'work-birthday','总主办 · 主题策划、物料统筹、预算与供应商对接','我连续两年在武汉办艺人主题活动。第一年，艺人分享的散步片段给了我灵感，活动就叫「冬日漫步」。第二年把场地换到森林公园旁，重新定了「二十三隅」的主题。','两年建了 3 个活动群，累计 500 人。活动当天咖啡店销售额超过 6,800 元。'],
['校园招生宣传',1,'Campus',['booth','campus'],'work-campus','入班宣讲、展位答疑、校园参观接待','我先后做了班级宣讲、全年级展位答疑和校园参观接待。班里用 PPT 讲专业，到了展位，就从同学最想问的问题聊起。','累计覆盖 800 多名学生，现场接待咨询 300 余人次。'],
['AI 视频制作',2,'Film',['mia','cast','still'],'small-ai','剧本、角色设计、分镜与 AI 画面制作','我把家里的黑色泰迪俏俏写进了《完美标本》，给主角米娅设计了两条尾巴。另一支科创宣传片由我写脚本和台词，先试读旁白，再安排每个镜头的长度。','《完美标本》设计了 8 个角色。科创宣传片时长 1 分 54 秒。'],
['最后一程',3,'Design',['journey','home'],'work-journey','宠物告别网站 · 用户定位、品牌与界面设计','我把宠物家属最先需要知道的信息放在前面。先弄清价格，再预约服务，最后可以回到纪念档案。我负责命名、页面文案语气和 Figma 界面，队友负责网站与数据库。','两人完成了 10 页中英双语桌面网站，可在本地演示。'],
['智能药盒',3,'Research',['med','openbox'],'work-medicine','问卷设计、需求整理、核心功能与展板','我根据问卷和访谈记录，把使用者分成服药的老人和负责设置提醒的子女。老人要知道该开哪一格，家人则需要了解药盒有没有打开。','团队收集了 180 多份有效问卷，访谈 20 余人，完成了药盒实物。'],
['粉丝网站',2,'Fan site',['fan','fans'],'small-fan','信息架构与 Figma 界面设计','第一次认识组合的人可以从成员卡片看起。想找歌的人可以按发行年份查专辑，想看舞台则能直接找到个人直拍。','整理出 6 栏导航，完成从低保真线框到高保真页面的设计。'],
['外卖员调研',3,'Fieldwork',['field','field2'],'work-research','问卷、访谈、资料整理与汇报','我们走访了 3 个外卖站点，记录骑手在哪儿等单，再把访谈里提到的问题和问卷结果放在一起看。我负责整理其中的资料和课堂汇报。','共发出 68 份问卷，有效 49 份，访谈了 5 位一线骑手。'],
['黄清直贡',4,'Tabletop',['board','graphic'],'small-board','桌游规则、胜负条件、卡面和说明书','桌游围绕三个阵营护送贡品入京展开。试玩时发现前期等待太久，我把抽牌改成换牌，后来又去掉了一条多余的计分规则。','经过两轮规则调整，单局时长从 40 分钟缩短到 25 分钟。'],
['LeapFate',4,'Game',['game'],'play-2d','Unity 横版解谜游戏','玩家操控紫色小兔收集糖果。第一关的糖果标出起跳点和落脚处，第二关就要考虑平台之间的高度差。','约 47 秒的实机录屏展示了前两关。'],
];
function openCase(id){
 const [name,category,slug,images,path,role,story,end]=projects[id];
 const box=$('#detail .insetPane');
 box.innerHTML='<button class="caseShot" aria-label="放大项目图">'+img(images[0],name)+'</button><div class="casecontent"><div class="tagline">'+$$n(id+1)+'　/　'+slug.toUpperCase()+'</div><h2 id="caseName">'+name+'</h2><div class="hintline">'+role+'</div><p>'+story+'</p><p class="result">'+end+'</p><div class="flex"><a class="action" href="'+path+'.html">完整项目 ↗</a>'+(['work-birthday','small-ai'].includes(path)?'<a href="'+path+'.html#'+(path==='work-birthday'?'album':'film')+'" class="under">'+(path==='work-birthday'?'翻现场相册':'看角色原型')+'</a>':'')+'</div></div>';
 hydrate(box);box.querySelector('.caseShot').onclick=()=>showImages(images,0,name);
 detail.showModal();detail.scrollTop=0;
}
let ids=projects.map((p,i)=>i),choice=0,cat=0,listing=false,hoverWait,hovered,lock=0;
const rack=$('#rack'),scrub=$('#scrub');
function resetHover(){clearTimeout(hoverWait);hovered=null}
function pick(i){
 resetHover();choice=(i+ids.length)%ids.length;position();alignScroll()
}
function position(){
 for(const [k,el] of [...rack.children].entries()){
 let d=k-choice,n=ids.length;if(n>2){if(d>n/2)d-=n;if(d< -n/2)d+=n}
 const a=Math.abs(d),f=Math.sign(d),hide=a>2;
 el.classList.toggle('active',!a);el.setAttribute('aria-current',String(!a));
 el.style.setProperty('--x',f*(a===1?1.27:a===2?2.3:a*1.05));
 el.style.setProperty('--tilt',(a?f*(a*3+1):0)+'deg');el.style.setProperty('--scale',a===0?1:a===1?.83:.72);
 el.style.setProperty('--opacity',hide?0:a===2?.68:a===1?.91:1);el.style.setProperty('--y',a?7*a+'%':'3%');el.style.zIndex=8-a;
 el.style.pointerEvents=hide?'none':'auto';el.setAttribute('aria-hidden',String(hide));el.tabIndex=a?-1:0;
 if(el.dataset.d&&Math.abs(+el.dataset.d-d)>2&&Math.sign(+el.dataset.d)!==f) {
   el.style.transition='none';el.getBoundingClientRect();el.style.transition='';if(!hide)animate(el,{opacity:0},{opacity:1},460);
 }
 el.dataset.d=d;
 }
 $('#num').textContent=$$n(choice+1);$('#count').textContent=$$n(ids.length);scrub.max=ids.length;scrub.value=choice+1;scrub.setAttribute('aria-valuetext',projects[ids[choice]][0]);fill(scrub)
}
function build(){
 ids=projects.map((p,i)=>i).filter(i=>cat===0||projects[i][1]===cat);choice=Math.max(0,Math.min(choice,ids.length-1));
 rack.innerHTML='';$('#rows').innerHTML='';
 ids.forEach((id,k)=>{
 const [name,group,kind,pics]=projects[id],btn=document.createElement('button');
 btn.className='file '+['','lemon','brown'][(id===0?9:id-1)%3];btn.setAttribute('aria-label','查看'+name);
 const order=pics.length>2?[pics[1],pics[2],pics[0]]:pics.length===2?[pics[1],pics[0]]:pics;
 btn.innerHTML='<span class="tabback"></span>'+order.map((p,j)=>'<span class="snap s'+(j+3-order.length)+'">'+img(p)+'</span>').join('')+'<span class="lip"><b>'+$$n(id+1)+'</b><i>'+kind+'</i><span class="folder-label">'+name+'</span></span>';
 rack.append(btn);
 btn.addEventListener('click',e=>{if((performance.now()<lock && k!==choice)||performance.now()-swipeTime<240)return;if(k!==choice&&e.detail){pick(k);return}pick(k);openCase(id)});
 let row=document.createElement('button');row.className="entryRow";row.innerHTML='<em>'+$$n(id+1)+'</em>'+img(pics[0])+'<b>'+name+'</b><span>'+projects[id][5]+'</span><i>+</i>';row.onclick=()=>{pick(k);openCase(id)};$('#rows').append(row)
 });
 hydrate(rack);hydrate($('#rows'));position();
}
function mode(){
 $('#shelf').hidden=listing;$('#rows').hidden=!listing;
 const label=listing?'文件夹':'清单';$('#layout').innerHTML=(listing?ico.folder:ico.list)+'<span>'+label+'</span>';$('#layout').title='切换到'+label;$('#layout').setAttribute('aria-label','切换到'+label);
}
function switchView(fn){
 const head=$('#folders .folio-title');
 const y=head.getBoundingClientRect().top;
 resetHover();fn();sizeShelf();
 if(shelfSection && y>=66 && y<innerHeight){
  const dy=head.getBoundingClientRect().top-y;
  if(step && choice)window.scrollBy({top:shelfSection.getBoundingClientRect().top+step*choice,behavior:'instant'});
  else if(Math.abs(dy)>1)window.scrollBy({top:dy,behavior:'instant'});
 }
 fade(listing?$('#rows'):$('#shelf'));
}
$('#layout').onclick=()=>switchView(()=>{listing=!listing;mode()});
$$('[data-cat]').forEach(b=>b.onclick=()=>switchView(()=>{choice=0;cat=+b.dataset.cat;$$('[data-cat]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));build()}));
$('#earlier').innerHTML=ico.previous;$('#later').innerHTML=ico.next;$('#earlier').onclick=()=>pick(choice-1);$('#later').onclick=()=>pick(choice+1);scrub.oninput=()=>pick(+scrub.value-1);
let pointing=null,wheelTime=-1e4,lastPos=[],total=0;
rack.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;resetHover();pointing={x:e.clientX,y:e.clientY,t:e.pointerId,shift:0}
});
rack.addEventListener('pointermove',e=>{
 if(pointing){
 const dx=e.clientX-pointing.x,dy=e.clientY-pointing.y;if(!pointing.shift&&Math.abs(dx)<10)return;
 if(!pointing.shift&&Math.abs(dy)>Math.abs(dx)){pointing=null;return}
 if(!pointing.shift){rack.setPointerCapture(e.pointerId);rack.classList.add('grabbing')}
 pointing.shift=dx||.01;rack.style.setProperty('--drag',Math.sign(dx)*Math.min(Math.abs(dx)*.8,280)+'px');return
 }
 if(e.pointerType!=='mouse'||reduced.matches||performance.now()<lock||detail.open)return;
 if(e.clientX===lastPos[0]&&e.clientY===lastPos[1])return;
 lastPos=[e.clientX,e.clientY];let btn=e.target.closest('.file');
 if(!btn||btn.classList.contains('active'))return resetHover();
 if(hovered===btn)return;resetHover();hovered=btn;let to=[...rack.children].indexOf(btn);
 hoverWait=setTimeout(()=>{pick(to);lock=performance.now()+280},165)
});
function stopDrag(e){
 if(!pointing)return;const dx=pointing.shift;pointing=null;rack.classList.remove('grabbing');rack.style.setProperty('--drag','0px');
 if(dx){swipeTime=performance.now();lock=performance.now()+255;if(Math.abs(dx)>45&&e.type!=='pointercancel')pick(choice-Math.sign(dx))}
}
rack.addEventListener('pointerleave',resetHover);window.addEventListener('pointerup',stopDrag);window.addEventListener('pointercancel',stopDrag);
rack.addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey)return;
 const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
 if(document.documentElement.scrollHeight>window.innerHeight+4&&Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;
 e.preventDefault();resetHover();const now=performance.now();
 if(now-wheelTime<480)return;
 total+=d*(e.deltaMode===1?16:1);if(Math.abs(total)<24)return;
 pick(choice+Math.sign(total));total=0;wheelTime=now;lock=now+350
},{passive:false});
mode();build();

// A short desktop scroll sequence. Drag and keyboard still work without sticky positioning.
const shelfSection=$('#selected'),shelfBox=$('#folders');
let step=0,lastTop=0,scrollFrame=0;
function sizeShelf(){
 if(!shelfSection)return;
 const canPin=matchMedia('(min-width: 901px) and (min-height: 685px) and (hover:hover)').matches && !reduced.matches && !listing && !cat;
 step=canPin?Math.round(Math.min(185,innerHeight*.185)):0;
 shelfSection.style.setProperty('--travel',step*(ids.length-1)+'px');
 shelfSection.classList.toggle('stick',!!step);
 lastTop=shelfSection.getBoundingClientRect().top;
}
function alignScroll(){
 if(!step)return;
 const top=shelfSection.getBoundingClientRect().top, height=step*(ids.length-1);
 if(top>95 || top< -height-4)return;
 lastTop= -step*choice;
 window.scrollBy({top:top-lastTop,behavior:'instant'});
}
function readScroll(){
 scrollFrame=0;
 if(!step||detail.open||viewer.open)return;
 const top=shelfSection.getBoundingClientRect().top;
 if(top===lastTop)return;
 lastTop=top;
 if(top>step || top< -step*ids.length)return;
 const k=Math.max(0,Math.min(ids.length-1,Math.round(-top/step)));
 if(k===choice)return;
 resetHover();lock=performance.now()+240;choice=k;position()
}
window.addEventListener('scroll',()=>{if(step&&!scrollFrame)scrollFrame=requestAnimationFrame(readScroll)},{passive:true});
window.addEventListener('resize',sizeShelf);
reduced.addEventListener('change',sizeShelf);
function goHash(){
 const alias=['all','events','media','product','play','design','games'];
 const value=location.hash.slice(1);
 const category=alias.indexOf(value.replace(/^projects-/,''));
 const idx=projects.findIndex(p=>value==='project-'+p[4]);
 if(category>=0){
  $('[data-cat="'+category+'"]').click();
  (shelfSection||shelfBox).scrollIntoView({behavior:'instant'});
 }else if(idx>=0){
  if(cat||listing){listing=false;cat=0;mode();$('[data-cat="0"]').click()}
  choice=idx;position();sizeShelf();
  if(step)window.scrollBy({top:shelfSection.getBoundingClientRect().top+choice*step,behavior:'instant'});
  else (shelfSection||shelfBox).scrollIntoView({behavior:'instant'});
 }else if(value==='selected'&&step){
  choice=0;position();
 }
}
window.addEventListener('hashchange',goHash);
window.addEventListener('pageshow',e=>{if(e.persisted)detail.close()});
document.addEventListener('click',e=>{
 const anchor=e.target.closest('a');
 if(anchor&&anchor.hash===location.hash&&anchor.pathname===location.pathname&&anchor.hash.startsWith('#projects-'))goHash()
});
rack.addEventListener('keydown',e=>{
 if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
 e.preventDefault();pick(choice+(e.key==='ArrowRight'?1:-1));$('#rack .file.active').focus({preventScroll:true})
});
sizeShelf();goHash();

}

if($('#album')){
const album=[
 ['活动入口',['door','material'],'第一年是「冬日漫步」。第二年场地换到森林公园旁，我把主题改成「二十三隅」，从入口立牌到小卡都重新定了视觉方向。'],
 ['应援物料',['event','print2'],'两届共做了 50 多种物料。我把预算优先留给集章折页、票根，还有大家能带走的小卡和贴纸。'],
 ['商场大屏',['screen','screen2'],'我和武汉的商场确认大屏活动的规则和上线时间，再到群里组织大家点赞、记录进度。后来武汉和南京的粉丝也互相帮忙。'],
 ['咖啡店现场',['entry','onsite'],'我把下午的流程排成了领取物料、切蛋糕、游戏和合影。游戏里有混音猜歌，也有看剪影猜小卡。'],
 ['粉丝返图',['photo8','photo2','photo3','photo4','photo5','photo6','photo7','photo1','photo9'],'这 9 张是粉丝自己发出的照片。能看到她们在门口拍的立牌、现场的布置，还有大家把小卡和礼物摆在一起拍的合照。']
];
let panelNo=1;
function expand(n,initial=false){
 panelNo=(n+album.length)%album.length;
 $$('.panel').forEach((b,i)=>{b.classList.toggle('active',i===panelNo);b.setAttribute('aria-expanded',String(i===panelNo))});
 const [name,pics,story]=album[panelNo];
 $('#storyline').textContent=story;$('#miniatures').innerHTML=pics.slice(0,5).map((k,i)=>'<button class="miniature" aria-label="查看'+name+'第'+(i+1)+'张">'+img(k)+'</button>').join('')+(pics.length>5?'<button class="more" aria-label="更多粉丝返图">+'+(pics.length-5)+'</button>':'');
 hydrate($('#miniatures'));$$('#miniatures button').forEach((b,i)=>b.onclick=()=>showImages(pics,i,name));if(!initial)fade($('.album-info'))
}
let panelTimer;
album.forEach(([label,pics],i)=>{
 const button=document.createElement('button');button.className='panel';button.innerHTML=img(pics[0])+'<span class="pn"><em>'+$$n(i+1)+'</em><span>'+label+'</span></span><span class="closer">查看原图</span>';
 button.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||reduced.matches||panelNo===i||!e.movementX&&!e.movementY)return;clearTimeout(panelTimer);panelTimer=setTimeout(()=>expand(i),88)});
 button.addEventListener('pointerleave',()=>clearTimeout(panelTimer));
 button.onclick=()=>{clearTimeout(panelTimer);if(performance.now()-swipeTime<300)return;if(panelNo===i)showImages(pics,0,label);else expand(i)};
 $('#panels').append(button)
});
hydrate($('#panels'));expand(1,true);swipe($('#panels'),d=>expand(panelNo+d));$('#feedback').onclick=()=>showImages(album[4][1],0,'粉丝返图');

$('#album').hidden=false;
$('#event-cover').hidden=true;
$('#panels').addEventListener('keydown',e=>{
 if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
 e.preventDefault();expand(panelNo+(e.key==='ArrowRight'?1:-1));$('.panel.active').focus({preventScroll:true})
});
}

if($('#film')){
hydrate($('#split'));
const cut=$('#cut');
function moveSplit(){
 $('#split').style.setProperty('--cut',cut.value+'%');cut.setAttribute('aria-valuetext','原型照片占 '+cut.value+'%');
 $('#flip').textContent=+cut.value<35?'看俏俏':+cut.value>65?'并排对照':'看米娅';
}
let slideFrame;
cut.oninput=()=>{cancelAnimationFrame(slideFrame);moveSplit()};
$('#flip').onclick=()=>{
 cancelAnimationFrame(slideFrame);const a=+cut.value,b=a<35?100:a>65?50:0,t=performance.now();
 function run(now){const f=reduced.matches?1:Math.min(1,(now-t)/580);cut.value=a+(b-a)*(1-Math.pow(1-f,3));moveSplit();if(f<1)slideFrame=requestAnimationFrame(run)}
 slideFrame=requestAnimationFrame(run)
};

moveSplit();
const sketches=$$('.specimen-grid figure');
const titles=sketches.map(f=>f.querySelector('figcaption').textContent.trim());
const keys=['concept','acts','cast','place','story'];
sketches.forEach((f,i)=>{
 const button=document.createElement('button');
 button.setAttribute('aria-label','放大查看'+titles[i]);
 const pic=f.querySelector('img'),a=f.querySelector('a');
 button.append(pic);if(a)a.remove();f.prepend(button);button.onclick=()=>showImages(keys,i,'创作手记',titles)
});
}

if($('#mixtape')){
const mixtape=[
 ['第一次在韩国看演唱会','Live in Korea','live','第一次在韩国看演唱会，看的是闵玧其。后来我也在武汉办了两场艺人主题活动。','我在武汉办的两场活动',1],
 ['俏俏睡前的小习惯','Good night','pet','俏俏睡前喜欢在地上打滚儿。《完美标本》里的黑色泰迪米娅，原型就是它。','看看俏俏和米娅',2],
 ['一个人去旅行','On the road','travel','一个人出门的时候，我喜欢走进当地的小巷子，听听大家聊天，看看街边小店在卖什么。','看旅行照片',null],
 ['最近在看的综艺','On repeat','tv','要我给朋友推荐综艺，我会选《哈哈哈哈哈》和《现在就出发》。','看完整照片',null],
 ['餐桌上的记录','At the table','food','到一个新地方，我会先去尝尝当地的家常菜。喜欢的味道，回来还会想知道是怎么做的。','看餐桌照片',null]
];
let songNo=0,running=false,elapsed=0,when=0,frame;
const player=$('#mixtape'),progress=$('#elapsed'),cover=$('#cover'),play=$('#play');
$('#rewind').innerHTML=ico.rewind;$('#forward').innerHTML=ico.forward;
function readTime(){progress.value=elapsed/8;fill(progress);$('#clock').textContent='0:0'+Math.floor(elapsed/1000)}
function tick(t){
 if(!running)return;
 elapsed+=Math.max(0,t-when);when=t;
 if(elapsed>=8000)setSong(songNo+1);readTime();frame=requestAnimationFrame(tick)
}
function playing(en){
 cancelAnimationFrame(frame);running=en;player.classList.toggle('spinning',en);play.innerHTML=en?ico.pause:ico.play;play.setAttribute('aria-label',en?'暂停照片轮播':'播放照片轮播');if(en){when=performance.now();frame=requestAnimationFrame(tick)}
}
function photo(){if(performance.now()-swipeTime<300)return;playing(false);showImages(mixtape.map(r=>r[2]),songNo,'生活',mixtape.map(r=>r[0]))}
function setSong(i,initial=false){
 songNo=(i+mixtape.length)%mixtape.length;const [name,stamp,key,desc,link,to]=mixtape[songNo];cover.src=uri(key);cover.alt=name;$('#trackName').textContent=stamp;
 $$('.song').forEach((b,k)=>{b.classList.toggle('active',k===songNo);b.setAttribute('aria-pressed',String(k===songNo));b.firstElementChild.innerHTML=k===songNo?'<i><u></u><u></u><u></u><u></u></i>':$$n(k+1)});

 const area=$('.trackInfo');
 area.querySelector('.original').replaceChildren(...Array.from(entries[songNo].children).filter(el=>el.tagName!=='H2').map(el=>el.cloneNode(true)));
 elapsed=0;when=performance.now();readTime();if(!initial){fade($('.trackInfo'));animate(cover,{opacity:.14,clipPath:'inset(0 0 0 80%)'},{opacity:1,clipPath:'inset(0 0 0 0)'},550)}
}
$('#tunes').innerHTML=mixtape.map(r=>'<button class="song"><em></em><b>'+r[0]+'</b>'+img(r[2])+'</button>').join('');hydrate($('#tunes'));
$$('.song').forEach((b,i)=>b.onclick=()=>setSong(i));
$('#sleeve').onclick=photo;$('#bigphoto').onclick=photo;swipe($('#sleeve'),d=>setSong(songNo+d));$('#forward').onclick=()=>setSong(songNo+1);$('#rewind').onclick=()=>setSong(songNo-1);
play.onclick=()=>playing(!running);progress.oninput=()=>{elapsed=8*+progress.value;readTime()};document.addEventListener('visibilitychange',()=>{if(document.hidden)playing(false)});

const archive=$('[data-archive]'), posts=$$('[data-archive] .life-item__text'), entries=[1,4,0,2,3].map(i=>posts[i]);
$('.trackInfo').innerHTML='<div class="original"></div>';
$('#mixtape').addEventListener('keydown',e=>{
 if(e.target.matches('input')||!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();setSong(songNo+(e.key==='ArrowRight'?1:-1));
 if(e.target.closest('#tunes'))$('.song.active').focus({preventScroll:true});
});
playing(false);setSong(0,true);archive.hidden=true;player.hidden=false;
new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)playing(false)}).observe(player);
}
const mail=$('.mail');
if(mail){
 mail.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||reduced.matches)return;
 const box=mail.getBoundingClientRect();
 mail.style.setProperty('--ry',(e.clientX-box.left-box.width/2)*.027+'deg');
 mail.style.setProperty('--rx',-(e.clientY-box.top-box.height/2)*.025+'deg')
 });
 mail.addEventListener('pointerleave',()=>{mail.style.removeProperty('--ry');mail.style.removeProperty('--rx')});
}
const wechat=$('#contact .contact-list li:first-child b');
if(wechat&&navigator.clipboard){
 const copy=document.createElement('button'); copy.className='copy-id';
 copy.textContent='复制';copy.setAttribute('aria-label','复制微信号');copy.setAttribute('aria-live','polite');
 let timer;
 copy.onclick=async()=>{
 try{await navigator.clipboard.writeText(wechat.textContent.trim());copy.textContent='已复制'}
 catch{const range=document.createRange();range.selectNodeContents(wechat);const sel=getSelection();sel.removeAllRanges();sel.addRange(range);copy.textContent='请手动复制'}
 clearTimeout(timer);timer=setTimeout(()=>copy.textContent='复制',2200);
 };
 wechat.after(copy);
}
})();
