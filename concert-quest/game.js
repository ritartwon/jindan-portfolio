import {ARTISTS,THEMES,ITEMS,CATS,OUTFIT,OWNED,ROUTES,random,artistOf,stats,newState,dailyEvent,applyChoice} from "./data.js";
import {avatar,stage,MAPS,mapBackground,collectible,npc,preview} from "./pixels.js";
const $=s=>document.querySelector(s),app=$("#app"),modal=$("#modal"),KEY="concert-quest-v1",BEST="concert-quest-records-v1",AUDIOKEY="concert-quest-audio";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let s=null,view="home",config={artist:"enhypen",customName:"",customTheme:2,route:"domestic",skin:0,startTop:"top0"},selectedCat="top",shopMode="all",rt=null,rhy=null,paused=false,keys={},pointerKeys=new Set(),canvas=null,last=0,clock=0,lastSave=0,messageTimer=0,hero=0;
let record={best:0,plays:0,stars:0,badges:[]};
try{const x=JSON.parse(localStorage.getItem(KEY)||"null");if(x&&x.version===1&&["prep","route","intermission","rhythm","result"].includes(x.phase)&&Number.isInteger(x.day)&&x.day>=0&&x.day<=30&&ARTISTS.some(a=>a.id===x.artist)&&ROUTES[x.route]&&x.outfit&&Array.isArray(x.owned)&&Array.isArray(x.log))s=x}catch{}
try{record={...record,...JSON.parse(localStorage.getItem(BEST)||"{}")}}catch{}
let audioPrefs={track:"neon",enabled:false,volume:.3};
try{audioPrefs={...audioPrefs,...JSON.parse(localStorage.getItem(AUDIOKEY)||"{}"),enabled:false}}catch{}
let ac=null,musicStep=0,musicNext=0,musicTimer=null,localURL="",localName="";
const localAudio=$("#local-audio");
function audioSave(){try{localStorage.setItem(AUDIOKEY,JSON.stringify(audioPrefs))}catch{}}
function note(freq,when,len=.12,type="sine",vol=.03){
 if(!ac||!audioPrefs.enabled)return;const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(vol*audioPrefs.volume,when+.01);g.gain.exponentialRampToValueAtTime(.0001,when+len);o.connect(g);g.connect(ac.destination);o.start(when);o.stop(when+len+.02)
}
function sfx(type="pick"){if(!audioPrefs.enabled)return;ensureAudio();if(!ac)return;const t=ac.currentTime;note(type==="hit"?145:type==="good"?660:880,t,.11,"square",.13);if(type!=="hit")note(type==="good"?990:1320,t+.07,.14,"sine",.12)}
function ensureAudio(){try{ac ||= new (window.AudioContext||window.webkitAudioContext)();if(ac.state==="suspended")ac.resume()}catch{}}
function musicStart(){
 if(!audioPrefs.enabled||paused)return;ensureAudio();
 if(audioPrefs.track==="local"){if(localURL){localAudio.volume=audioPrefs.volume;localAudio.play().catch(()=>toast("请再次点击BGM播放本地音频"))}return}
 if(!ac)return;musicNext=ac.currentTime+.08;musicStep=0;clearInterval(musicTimer);
 const track=audioPrefs.track;const bpm=track==="walk"?96:track==="spark"?132:112;
 musicTimer=setInterval(()=>{if(!audioPrefs.enabled||paused||audioPrefs.track==="local"||!ac)return;while(musicNext<ac.currentTime+.16){const j=musicStep%16;const chords=track==="walk"?[220,261.63,196,174.61]:track==="spark"?[196,246.94,220,261.63]:[174.61,220,261.63,196];const bass=chords[Math.floor(musicStep/16)%4];if(j%4===0)note(bass/2,musicNext,.28,"triangle",.22);if(j%2===0)note(bass*(j%8===0?2:j%8===4?3:2.5),musicNext,.13,track==="spark"?"square":"sine",.08);if(j===3||j===11)note(bass*4,musicNext,.16,"sine",.07);if(j%4===2)note(110,musicNext,.035,"triangle",.17);musicNext+=60/bpm/4;musicStep++}},70)
}
function musicStop(){clearInterval(musicTimer);musicTimer=null;localAudio.pause()}
function save(){if(s)try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}}
function toast(text){$("#toast").textContent=text;$("#toast").classList.add("show");clearTimeout(messageTimer);messageTimer=setTimeout(()=>$("#toast").classList.remove("show"),3300)}
function demoState(){return {artist:config.artist,customName:config.customName,customTheme:config.customTheme,skin:config.skin,outfit:{...OUTFIT,top:config.startTop}}}
function resetInputs(){keys={};pointerKeys.clear()}
function openModal(html){modal.innerHTML='<div class="modal-box">'+html+'</div>';modal.classList.remove("hidden");$("#close-modal")?.focus()}
function closeModal(){modal.classList.add("hidden");modal.innerHTML="";if(view==="home")drawPreviews()}
function mhead(title){return '<div class="modal-head"><h2>'+title+'</h2><button id="close-modal" aria-label="关闭弹窗">×</button></div>'}
function bgmModal(){
 if(view==="play"&&s&&["route","rhythm"].includes(s.phase)&&!paused)pauseGame();
 const tracks=[["walk","慢慢去见你","原创轻快电子 · 96 BPM"],["neon","候场霓虹","原创像素电子 · 112 BPM"],["spark","开场的那一秒","原创活力节拍 · 132 BPM"],["local","我的本地音乐",localName||"选择设备中的音频文件"]];
 openModal(mhead("选择你的 BGM")+'<p>选一首，准备出发。</p><div class="bgm-choices">'+tracks.map(([id,n,d])=>'<button data-track="'+id+'" class="'+(audioPrefs.track===id?"active":"")+'">'+n+'<small>'+esc(d)+'</small></button>').join("")+'</div><div class="local-file"><label class="field">从手机 / 电脑选择音乐<input id="music-file" type="file" accept="audio/*"></label><p>仅本机播放；刷新后需重选。</p></div><div class="volume-row"><span>音量</span><input id="volume" type="range" min="0" max="100" value="'+Math.round(audioPrefs.volume*100)+'" aria-label="音乐音量"></div><button id="toggle-audio" class="primary wide">'+(audioPrefs.enabled?"关闭音乐":"开启 / 试听音乐")+'</button><p class="modal-note">本地音乐不自动对拍；节奏关卡看画面提示。</p>');
}
function help(){
 if(view==="play"&&s&&["route","rhythm"].includes(s.phase)&&!paused)pauseGame();
 openModal(mhead("怎么玩")+ '<div class="help-text"><p><b>一个月的准备：</b>每天选择一件事，随机事件会串起抢票、找票务、攻略、搭子、交通、住宿和妆发。金币都是游戏积分，别让购物挤占了路费。</p><p><b>像素换装：</b>在「衣柜与商店」购买、试穿上衣、裙裤、鞋子、发型、妆容、原创应援棒与装备。已拥有的物品可以随时切换。</p><p><b>演唱会当天：</b>方向键 / WASD 移动，按住 Shift 或空格冲刺。手机按住屏幕方向按钮，另一只手按「冲刺」。收集全部星星，再走到右上角出口。</p><p><b>终场应援：</b>光点到达判定环中心时，按空格或点击「应援」。每一颗光点只判定一次，连击越高得分越高。</p><p><b>存档：</b>准备进度、换装和最高分保存在此浏览器。关卡失败可重试当前关卡；未拿到门票也能选择自己的线上应援夜。</p><p class="small-note">艺人名称用于选择主题；舞台、角色、应援棒、音乐、票务人物和旅行事件均为原创或虚构，不使用官方标志、真实交易或真实行程要求。</p></div>');
}
function home(){
 document.body.classList.remove("game-active");view="home";canvas=null;const demo=demoState(),a=artistOf(demo);
 app.innerHTML=(s?'<div class="resume-card"><div><p>'+esc(artistOf(s).name)+' · '+ROUTES[s.route].name+'</p><strong>'+(s.phase==="result"?"上一次的演唱会纪念":s.phase==="prep"?"距离开场还有 "+(30-s.day)+" 天":"演唱会当天 · 冒险进行中")+'</strong></div><button class="primary" id="resume">'+(s.phase==="result"?"查看纪念":"继续这一局")+'</button></div>':"")+
 '<section class="home-hero"><div class="hero-copy"><div class="kicker">A MONTH BEFORE THE SHOW</div><h1>演唱会<br><em>大作战。</em></h1><p>从抢票到换装，30 天后，去见喜欢的舞台。</p><div class="hero-tags"><span>像素小人换装</span><span>30 天随机日记</span><span>本机存档</span></div></div><canvas id="hero" class="hero-canvas" width="480" height="360" aria-label="原创像素演唱会场景"></canvas></section>'+
 '<div class="setup-layout"><section class="panel"><div class="section-title"><h2>选好你的那场演唱会</h2><span>NEW GAME</span></div><div class="fields"><label class="full">想看谁的演唱会？<select id="artist">'+ARTISTS.map(x=>'<option value="'+x.id+'" '+(config.artist===x.id?"selected":"")+'>'+esc(x.name)+'</option>').join("")+'</select></label><label class="full '+(config.artist==="custom"?"":"hidden")+'" id="custom-wrap">你想见到的名字<input id="custom-name" type="text" maxlength="32" value="'+esc(config.customName)+'" placeholder="输入艺人或团体名字"></label><label>这次要走多远？<select id="route">'+Object.entries(ROUTES).map(([k,x])=>'<option value="'+k+'" '+(config.route===k?"selected":"")+'>'+x.name+'</option>').join("")+'</select></label><label>背景音乐<select id="track">'+[["neon","候场霓虹 · 原创"],["walk","慢慢去见你 · 原创"],["spark","开场的那一秒 · 原创"],["local","我的本地音乐"]].map(([k,v])=>'<option value="'+k+'" '+(audioPrefs.track===k?"selected":"")+'>'+v+'</option>').join("")+'</select></label></div><p class="route-info" id="route-info">'+({local:"本城出发。",domestic:"安排交通、住宿和搭子。",abroad:"多一份跨国攻略，更多旅途插曲。"}[config.route])+'</p><div id="themes" class="'+(config.artist==="custom"?"":"hidden")+'"><p class="field">自己的舞台主题</p><div class="themes">'+THEMES.map((t,i)=>'<button class="theme-choice '+(i===config.customTheme?"active":"")+'" data-theme="'+i+'" style="--swatch:'+t[0]+'"><i></i>'+t[3]+'</button>').join("")+'</div></div><div class="start-row"><button id="begin" class="primary">开始我的 30 天准备</button><button id="open-bgm">选择 / 试听 BGM</button></div><p class="small-note">随机事件 · 本机自动保存</p></section>'+
 '<aside class="panel"><h2>这次，你是什么样子？</h2><div class="avatar-setup"><canvas id="home-avatar" width="110" height="150" class="avatar-preview" aria-label="可换装的像素小人"></canvas><div class="avatar-control">选择肤色<div class="color-picks">'+["#f4c8ac","#d8a485","#a97158"].map((c,i)=>'<button aria-label="肤色'+(i+1)+'" data-skin="'+i+'" class="'+(i===config.skin?"active":"")+'" style="--swatch:'+c+'"></button>').join("")+'</div>初始上衣<div class="color-picks">'+["top0","top1","top3","top4"].map(id=>{let it=ITEMS.find(x=>x.id===id);return '<button aria-label="'+it.name+'" data-starter="'+id+'" class="'+(id===config.startTop?"active":"")+'" style="--swatch:'+(it.color==="theme"?a.color:it.color)+'"></button>'}).join("")+'</div></div></div><p class="route-info">开局后可换装、做妆甲、挑应援棒。</p><div class="best-line"><span><b>'+record.plays+'</b>次完场</span><span><b>'+record.best+'</b>最高分</span><span><b>'+record.badges.length+'</b>枚纪念</span></div></aside></div>';
 drawPreviews();
}
function drawPreviews(){if($("#home-avatar"))preview($("#home-avatar"),demoState());if($("#hero"))preview($("#hero"),demoState(),"hero",hero)}
function startNew(){
 if(s&&s.phase!=="result"&&!confirm("开启新一局会替换当前未完成的进度。最高分与纪念徽章会保留，确定吗？"))return;
 s=newState(config);s.outfit.top=config.startTop;if(!s.owned.includes(config.startTop))s.owned.push(config.startTop);view="prep";paused=false;save();audioPrefs.enabled=true;audioSave();musicStart();render();scrollTop();
}
function scrollTop(){window.scrollTo({top:0,behavior:"instant"})}
function checklist(){return [["ticket","门票已确认"],["transport","交通已安排"],["hotel","住宿 / 同城返程"],["docs","出行资料"],["network","网络与路线"],["buddy","找到同行搭子"]].map(([key,label])=>'<div class="checkline '+(s[key]?"done":"")+'"><span class="box">'+(s[key]?"■":"□")+'</span>'+label+'</div>').join("")}
function prep(){
 view="prep";document.body.classList.remove("game-active");canvas=null;const a=artistOf(s),st=stats(s),e=dailyEvent(s),d=30-s.day;
 app.innerHTML='<div class="month-bar"><div><p class="kicker">MY CONCERT DIARY</p><h1>开场前 <b>'+d+'</b> 天</h1><span>'+esc(a.name)+' · '+ROUTES[s.route].name+' · 本场 dress code：'+esc(a.code)+'</span></div><button id="back-home">存档 / 首页</button></div><div class="prep-layout"><aside class="prep-side"><div class="character-card"><canvas id="prep-avatar" width="140" height="190" aria-label="当前像素穿搭"></canvas><h2>'+esc(a.name)+'</h2><p class="tour-name">'+a.tour+'</p><div class="look-tags"><span>舒适 '+st.comfort+'</span><span>应援 '+st.hype+'</span><span>'+s.weather+'天</span></div><div class="wallet"><div><b>'+s.gold+'</b><span>游戏积分</span></div><div><b>'+s.energy+'</b><span>出发体力</span></div></div><button id="open-shop" class="primary wide">衣柜与商店</button></div><details class="preparation-list"><summary>准备清单 · 点击查看</summary><div class="checklist-grid">'+checklist()+'</div><p class="small-note">准备度 '+s.plan+' / 100 · 造型 '+s.beauty+' / 100<br>搭子：'+esc(s.buddy||"暂时独自准备")+'</p></details></aside><section class="prep-main"><article class="panel daily-scene"><canvas id="scene-strip" class="scene-strip" width="480" height="150" aria-label="所选艺人的原创像素场景"></canvas><div class="daily-scene-top"><p class="kicker">DAY -'+d+' / '+(s.pending?"写下今天":"随机生活事件")+'</p><h2>'+esc(e.title)+'</h2><div class="daily-place">'+esc(e.place)+'</div></div><details class="scene-story"><summary>'+esc(e.body.slice(0,64))+'<small>展开故事</small></summary><p>'+esc(e.body.slice(64))+'</p></details>'+
 (s.pending?'<div class="daily-result"><p class="kicker">今天，你决定</p><h3>'+esc(s.pending.label)+'</h3><p>'+esc(s.pending.text)+'</p><div class="reward-line">积分余额 '+s.gold+' · 准备度 '+s.plan+' · 体力 '+s.energy+'</div><button class="primary wide" id="next-day">'+(s.day===29?"穿好这一身，迎接演唱会日":"存下今天 · 进入第 "+(d-1)+" 天")+'</button></div>':
 '<div class="daily-options">'+e.choices.map((c,i)=>'<button class="daily-choice" data-choice="'+i+'" '+(s.gold<c.cost?"disabled":"")+'><b>'+String.fromCharCode(65+i)+'</b><div><strong>'+esc(c.label)+'</strong><small>'+(c.cost?c.cost+" 游戏积分":"不花积分")+(('ticketAttempt' in c.effect||c.effect.resale)?' · 结果随机':'')+(s.gold<c.cost?" · 积分不足":"")+'</small></div></button>').join("")+'</div>')+
 (d===18||d===15||d===12?'<div class="tip-box">想换一套？点「衣柜与商店」。</div>':"")+'</article>'+
 '<details class="day-history"><summary>翻阅我的准备日记 · '+s.log.length+' 篇</summary>'+s.log.slice().reverse().map(l=>'<article class="history-item"><b>DAY -'+l.day+' · '+esc(l.title)+'</b><strong>'+esc(l.label)+'</strong><p>'+esc(l.text)+'</p></article>').join("")+'</details></section></div>';
 preview($("#prep-avatar"),s);const c=$("#scene-strip"),cx=c.getContext("2d");cx.save();cx.scale(1,.55);stage(cx,s,hero);cx.restore();
}
function shop(){
 if(s.phase!=="prep")return;
 const a=artistOf(s),st=stats(s);
 openModal(mhead("我的像素衣柜")+'<div class="shop-layout"><aside class="shop-avatar"><canvas id="shop-avatar" width="130" height="190" aria-label="试穿效果"></canvas><strong>'+s.gold+'</strong><p>游戏积分</p><p>舒适 '+st.comfort+'<br>应援 '+st.hype+'</p><p>已拥有的物品可免费换装</p></aside><div><div class="shop-tabs">'+Object.entries(CATS).map(([k,v])=>'<button data-cat="'+k+'" class="'+(selectedCat===k?"active":"")+'">'+v+'</button>').join("")+'</div><div class="shop-tabs"><button data-shopmode="all" class="'+(shopMode==="all"?"active":"")+'">全部商品</button><button data-shopmode="owned" class="'+(shopMode==="owned"?"active":"")+'">只看已拥有</button></div><div class="shop-items">'+ITEMS.filter(i=>i.cat===selectedCat&&(shopMode!=="owned"||s.owned.includes(i.id))).map(i=>{const owned=s.owned.includes(i.id),equipped=s.outfit[i.cat]===i.id;return '<article class="shop-item '+(equipped?"equipped":"")+'"><div class="swatch" style="--swatch:'+(i.color==="theme"?a.color:i.color)+'">'+(i.cat==="stick"?"✦":i.cat==="hair"?"▤":i.cat==="makeup"?"· ✧ ·":"")+'</div><strong>'+i.name+'</strong>'+(i.cat==='gear'?'<p>'+i.desc+'</p>':'')+'<p>舒适 +'+i.comfort+' · 应援 +'+i.hype+'</p><button data-buy="'+i.id+'" '+(equipped||(!owned&&s.gold<i.price)?"disabled":"")+' class="'+(owned?"secondary":"")+'">'+(equipped?"正在穿戴":owned?"换上这一件":i.price+" 积分 · 购买并穿上")+'</button></article>'}).join("")+'</div></div></div>');preview($("#shop-avatar"),s)
}
function buy(id){const i=ITEMS.find(x=>x.id===id);if(!i||s.phase!=="prep")return;if(!s.owned.includes(id)){if(s.gold<i.price)return;s.gold-=i.price;s.spent+=i.price;s.owned.push(id)}s.outfit[i.cat]=id;save();sfx();shop();const pc=$("#prep-avatar");if(pc)preview(pc,s);document.querySelector(".wallet b")?.replaceChildren(document.createTextNode(String(s.gold)))}
function journeyIntro(){
 const a=artistOf(s),st=stats(s);
 const missing=[!s.transport?"交通尚未预订":"",!s.hotel?"住宿尚未预订":"",!s.docs?"出行资料未完成":"",!s.network?"网络攻略未完成":""].filter(Boolean);
 app.innerHTML='<div class="game-frame"><canvas id="intro-stage" width="480" height="360" class="game-screen" aria-label="即将开始的像素演唱会"></canvas><div class="overlay-game"><div class="overlay-card"><p class="kicker">'+(s.ticket?"SHOW DAY / 出发日":"MY ROOM / 线上应援")+'</p><h2>'+(s.ticket?(s.level===0?"今天，终于出发了":s.level<3?"下一段路，继续出发":"灯海，就在眼前"):"给自己留一场灯海")+'</h2><p>'+(s.ticket?(s.level<3?MAPS[s.level].tip:"穿着这一个月准备好的衣服，跟着画面里的光点挥动应援棒。"): "这一局没拿到合适的门票，你选择在自己的房间打开音乐。喜欢仍然有一个温柔的出口。")+'</p><p class="small-note">'+(s.level===0&&s.ticket?(missing.length?"尚未完成："+missing.join("、")+"，当天时间略紧。":"路线资料已经整理好，出发时有更多缓冲。"):"穿着这身造型出发。")+'</p><button id="start-stage" class="primary">'+(s.ticket&&s.level<3?"开始这一段冒险":"开始终场应援")+'</button><button id="back-home" class="quiet">存档回到首页</button></div></div></div>';
 preview($("#intro-stage"),s,"hero",hero);document.body.classList.add("game-active");canvas=null;
}
function render(){resetInputs();paused=false;closeModal();if(view==="home")return home();if(!s)return home();if(s.phase==="prep")prep();else if(s.phase==="intermission")journeyIntro();else if(s.phase==="route")renderRoute();else if(s.phase==="rhythm")renderRhythm();else if(s.phase==="result")result()}
function baseControls(rhythm=false){return rhythm?'<div class="rhythm-control"><div class="rhythm-copy">光点靠近左侧判定环时<br>按空格 / 点击按钮<br>画面提示是节拍依据</div><button id="rhythm-tap" class="rhythm-button">✦ 应援 ✦</button></div>':'<div class="dpad"><button data-dir="up" aria-label="向上">▲</button><button data-dir="left" aria-label="向左">◀</button><button data-dir="down" aria-label="向下">▼</button><button data-dir="right" aria-label="向右">▶</button></div><div class="control-hint">方向键 / WASD 移动<br>空格 / Shift 冲刺<div class="stamina-bar"><i id="stamina" style="width:100%"></i></div></div><button class="sprint" data-dir="sprint">冲刺</button>'}
function renderRoute(){
 view="play";document.body.classList.add("game-active");const m=MAPS[s.level];if(!m){s.phase="rhythm";save();return renderRhythm()}
 const st=stats(s),penalty=(!s.transport?12:0)+(!s.hotel?7:0)+(!s.docs?10:0)+(!s.network?5:0);
 const snap=s.routeSnapshot;rt=snap&&snap.level===s.level?{...snap,inv:1.2,t:0,shake:0,pop:"",popT:0}:{level:s.level,x:36,y:322,time:100+s.plan*.28-penalty,hearts:3+(s.energy>=90?1:0),got:[],stamina:100,shield:st.shield,scoreStart:s.score,inv:1.2,t:0,shake:0,pop:"",popT:0};
 app.innerHTML='<div class="game-frame"><div class="game-hud"><div><p class="stage-label">'+m.sub+'</p><h2>'+m.title+'</h2></div><div class="hud-data"><span id="heart" class="heart"></span><span id="time" class="clock"></span></div><button id="pause">暂停</button></div><div class="mission"><span>收集 <b id="got">0 / 6</b> 星星，再去右上角出口</span><span id="points">'+s.score+' 分</span></div><canvas id="playfield" class="game-screen" width="480" height="360" tabindex="0" aria-label="像素赶路关卡，使用方向按钮或键盘移动"></canvas><div class="game-controls">'+baseControls()+'</div><div id="game-overlay" class="hidden"></div></div>';
 canvas=$("#playfield");updateHUD();snapshot();last=performance.now();
}
function snapshot(){if(rt&&s?.phase==="route")s.routeSnapshot={level:rt.level,x:rt.x,y:rt.y,time:rt.time,hearts:rt.hearts,got:[...rt.got],stamina:rt.stamina,shield:rt.shield,scoreStart:rt.scoreStart};save()}
function updateHUD(){if(!rt)return;$("#heart").textContent="♥".repeat(Math.max(0,rt.hearts));$("#time").textContent=Math.ceil(rt.time)+"s";$("#got").textContent=rt.got.length+" / 6";$("#points").textContent=s.score+" 分";$("#stamina").style.width=rt.stamina+"%"}
function blocked(x,y){const rad=7;if(x<22||x>458||y<24||y>335)return true;return MAPS[s.level].blocks.some(([bx,by,w,h])=>x+rad>bx&&x-rad<bx+w&&y+rad>by&&y-rad<by+h)}
function crowdPos(c,t,i){const [x1,y1,x2,y2,speed]=c,dist=Math.hypot(x2-x1,y2-y1),q=((t*speed+i*40)%(dist*2))/dist,f=q<1?q:2-q;return [x1+(x2-x1)*f,y1+(y2-y1)*f]}
function routeTick(dt){
 if(!rt||!canvas||paused||s.phase!=="route")return;const a=artistOf(s),st=stats(s),ctx=canvas.getContext("2d");rt.t+=dt;rt.time=Math.max(0,rt.time-dt);rt.inv=Math.max(0,rt.inv-dt);rt.popT=Math.max(0,rt.popT-dt);rt.shake=Math.max(0,rt.shake-dt);
 let dx=Number(keys.ArrowRight||keys.d||keys.D||pointerKeys.has("right"))-Number(keys.ArrowLeft||keys.a||keys.A||pointerKeys.has("left")),dy=Number(keys.ArrowDown||keys.s||keys.S||pointerKeys.has("down"))-Number(keys.ArrowUp||keys.w||keys.W||pointerKeys.has("up"));
 const moving=dx||dy,boost=moving&&(keys[" "]||keys.Shift||pointerKeys.has("sprint"))&&rt.stamina>5;
 if(moving){const len=Math.hypot(dx,dy);dx/=len;dy/=len;const speed=st.speed*(boost?1.58:1);const nx=rt.x+dx*speed*dt,ny=rt.y+dy*speed*dt;if(!blocked(nx,rt.y))rt.x=nx;if(!blocked(rt.x,ny))rt.y=ny;rt.face=dx===0?rt.face:dx>0?1:-1}
 rt.stamina=Math.max(0,Math.min(100,rt.stamina+(boost?-30:19)*dt));
 for(let i=0;i<6;i++){if(rt.got.includes(i))continue;const [x,y]=MAPS[s.level].items[i];if(Math.hypot(rt.x-x,rt.y-y)<16){rt.got.push(i);s.score+=70;rt.pop="+70";rt.popT=.8;sfx();snapshot()}}
 const crowds=MAPS[s.level].crowds.map((c,i)=>crowdPos(c,rt.t,i));
 if(!rt.inv)for(const [x,y] of crowds){if(Math.hypot(rt.x-x,rt.y-y)<17){if(rt.shield){rt.shield=false;rt.pop="装备保护";rt.popT=1}else{rt.hearts--;rt.pop="慢一点，再出发";rt.popT=1;sfx("hit")}rt.inv=2;rt.shake=.22;break}}
 ctx.save();if(rt.shake)ctx.translate(Math.sin(rt.t*90)*3,0);mapBackground(ctx,s,s.level,rt.t);
 for(let i=0;i<6;i++)if(!rt.got.includes(i))collectible(ctx,...MAPS[s.level].items[i],a.color,rt.t);
 crowds.forEach(([x,y],i)=>npc(ctx,x,y,i,rt.t));if(rt.inv<.1||Math.floor(rt.inv*10)%2===0)avatar(ctx,s,rt.x,rt.y,1.15,moving?rt.t:0,rt.face||1);
 if(rt.got.length===6){ctx.strokeStyle=a.color;ctx.lineWidth=2;ctx.strokeRect(419,17,42,28);ctx.fillStyle=a.color;ctx.textAlign="center";ctx.font="bold 10px monospace";ctx.fillText("GO!",440,56)}
 if(rt.popT>0){ctx.font="bold 12px sans-serif";ctx.textAlign="center";ctx.fillStyle="#8b6599";ctx.fillText(rt.pop,Math.max(55,Math.min(425,rt.x)),rt.y-31)}
 ctx.restore();updateHUD();
 if(rt.hearts<=0||rt.time<=0){pauseGame(true);return}
 if(rt.got.length===6&&Math.hypot(rt.x-440,rt.y-34)<24){s.score+=Math.round(rt.time)*3+100;s.level++;s.phase="intermission";s.routeSnapshot=null;rt=null;sfx("good");save();render();scrollTop();return}
 if(clock-lastSave>3){lastSave=clock;snapshot()}
}
function pauseGame(failed=false){
 if(!s||!["route","rhythm"].includes(s.phase))return;paused=true;resetInputs();musicStop();if(rt)snapshot();
 const overlay=$("#game-overlay");if(!overlay)return;overlay.className="overlay-game";
 overlay.innerHTML='<div class="overlay-card"><p class="kicker">'+(failed?"TAKE A BREATH":"PAUSED / 进度已保存")+'</p><h2>'+(failed?"休息一下，再试一次":"暂停一下也没关系")+'</h2><p>'+(failed?"重试当前关卡，准备日记会保留。":"进度已保存。")+'</p><button id="'+(failed?"retry":"unpause")+'" class="primary">'+(failed?"重试当前关卡":"继续游戏")+'</button><button id="back-home" class="quiet">存档回到首页</button></div>'
}
function resumeGame(){paused=false;$("#game-overlay")?.classList.add("hidden");last=performance.now();musicStart();canvas?.focus()}
function renderRhythm(){
 view="play";document.body.classList.add("game-active");rt=null;
 const prior=s.rhythm;const base=prior?.baseScore??s.score;
 rhy={time:0,notes:Array.from({length:28},(_,i)=>({at:3+i*.65+(i%4===3?.1:0),judged:false})),combo:0,max:0,perfect:0,good:0,miss:0,feedback:"准备好你的应援棒",feedT:2,baseScore:base};
 s.score=base;s.rhythm={baseScore:base};save();
 app.innerHTML='<div class="game-frame rhythm"><div class="game-hud"><div><p class="stage-label">FINALE / '+(s.ticket?"LIVE STAGE":"ONLINE NIGHT")+'</p><h2>'+esc(artistOf(s).name)+' · 终场应援</h2></div><div class="hud-data"><span class="clock" id="combo">0 COMBO</span></div><button id="pause">暂停</button></div><div class="mission"><span>光点到达判定环，按一下应援！</span><b id="beat-progress">0 / 28</b></div><canvas id="playfield" class="game-screen" width="480" height="360" tabindex="0" aria-label="节奏应援关卡，光点到判定圈时按空格或应援按钮"></canvas><div class="game-controls">'+baseControls(true)+'</div><div id="game-overlay" class="hidden"></div></div>';
 canvas=$("#playfield");last=performance.now();
}
function rhythmTap(){if(!rhy||paused||s?.phase!=="rhythm")return;const n=rhy.notes.filter(n=>!n.judged).sort((a,b)=>Math.abs(a.at-rhy.time)-Math.abs(b.at-rhy.time))[0];if(!n||Math.abs(n.at-rhy.time)>.27){rhy.combo=0;rhy.feedback="看准光点，慢一点";rhy.feedT=.45;return}
 n.judged=true;const diff=Math.abs(n.at-rhy.time),perfect=diff<.14;rhy.combo++;rhy.max=Math.max(rhy.max,rhy.combo);if(perfect)rhy.perfect++;else rhy.good++;const st=stats(s);s.score+=(perfect?130:80)+Math.min(20,rhy.combo)*3+Math.min(30,st.hype);rhy.feedback=perfect?"PERFECT!":"GOOD!";rhy.feedT=.5;sfx(perfect?"good":"pick")
}
function rhythmTick(dt){
 if(!rhy||!canvas||paused||s.phase!=="rhythm")return;rhy.time+=dt;rhy.feedT=Math.max(0,rhy.feedT-dt);const ctx=canvas.getContext("2d"),a=artistOf(s);
 for(const n of rhy.notes)if(!n.judged&&rhy.time>n.at+.28){n.judged=true;rhy.combo=0;rhy.miss++;rhy.feedback="错过一个，再来";rhy.feedT=.4}
 stage(ctx,s,rhy.time,!s.ticket);avatar(ctx,s,240,271,2.2,0,1);
 ctx.fillStyle="#f7effbee";ctx.fillRect(24,288,432,57);ctx.strokeStyle="#bda4d3";ctx.lineWidth=2;ctx.strokeRect(24,288,432,57);ctx.strokeStyle=a.color;ctx.lineWidth=3;ctx.beginPath();ctx.arc(88,316,17,0,Math.PI*2);ctx.stroke();ctx.fillStyle=a.color+"22";ctx.beginPath();ctx.arc(88,316,13,0,Math.PI*2);ctx.fill();
 for(const n of rhy.notes){if(n.judged)continue;const x=88+(n.at-rhy.time)*153;if(x<30||x>449)continue;collectible(ctx,x,316,a.color,rhy.time)}
 ctx.textAlign="center";ctx.fillStyle="#8b5da3";ctx.font="bold 22px monospace";if(rhy.feedT>0)ctx.fillText(rhy.feedback,240,54);if(rhy.time<2.5){ctx.font="bold 38px monospace";ctx.fillText(String(Math.max(1,3-Math.floor(rhy.time))),240,99)}
 $("#combo").textContent=rhy.combo+" COMBO";$("#beat-progress").textContent=rhy.notes.filter(n=>n.judged).length+" / 28";
 if(rhy.time>rhy.notes[rhy.notes.length-1].at+1.5){s.rhythmResult={perfect:rhy.perfect,good:rhy.good,miss:rhy.miss,max:rhy.max};s.score+=s.plan*3+s.beauty*4+s.hype*2+stats(s).hype*12+(s.buddy?s.buddyTrust*3:0);s.phase="result";s.routeSnapshot=null;s.rhythm=null;
 const badges=[];if(s.ticket)badges.push("灯海抵达者");else badges.push("房间里的星海");if(s.beauty>=45)badges.push("像素造型师");if(s.plan>=85)badges.push("攻略小能手");if(s.buddyTrust>=25)badges.push("同频同行");if(rhy.perfect>=20)badges.push("节拍捕手");if(s.route==="abroad"&&s.ticket)badges.push("跨海的心动");if(s.gold>=500)badges.push("预算守护者");s.badges=badges;s.finalScore=Math.round(s.score);record.best=Math.max(record.best,s.finalScore);record.plays++;record.stars+=rhy.perfect;record.badges=[...new Set([...record.badges,...badges])];try{localStorage.setItem(BEST,JSON.stringify(record))}catch{}save();rhy=null;render();scrollTop()}
}
function result(){
 view="result";document.body.classList.remove("game-active");canvas=null;const a=artistOf(s),r=s.rhythmResult||{perfect:0,good:0,miss:0,max:0};
 app.innerHTML='<div class="result-layout"><article class="panel result-art"><canvas id="result-art" width="480" height="360" aria-label="穿着最终造型的像素演唱会纪念"></canvas><h2>'+esc(a.name)+'</h2><p>'+a.tour+' · '+(s.ticket?"我真的走到了灯海里":"我的房间，也有一场灯海")+'</p></article><section class="panel result-info"><p class="kicker">MY CONCERT MEMORY</p><h1>这一个月，<br>终于成为一张纪念。</h1><div class="score-big">'+s.finalScore+'<small>本次总分</small></div><div class="result-stats"><div><b>'+r.perfect+'</b><span>完美应援</span></div><div><b>'+r.max+'</b><span>最高连击</span></div><div><b>'+s.gold+'</b><span>剩余积分</span></div></div><div class="badges">'+(s.badges||[]).map(b=>'<span>✦ '+b+'</span>').join("")+'</div><p class="log-preview">你为这场 '+esc(a.name)+' 的'+ROUTES[s.route].name+'，写下了 <strong>'+s.log.length+' 篇准备日记</strong>。'+(s.buddy?"一路上也认识了 <strong>"+esc(s.buddy)+"</strong>。":"你按自己的节奏走过了这段准备。")+'<br>从'+esc(s.log[0]?.title||"最初的期待")+'，到穿着「'+ITEMS.find(i=>i.id===s.outfit.top)?.name+'」挥动「'+ITEMS.find(i=>i.id===s.outfit.stick)?.name+'」，每一步都留下了你自己的选择。</p><div class="result-actions"><button id="save-poster" class="primary">保存像素纪念卡</button><button id="back-home">再选一场演唱会</button></div><button id="result-diary" class="quiet wide">翻阅这一个月的日记</button><p class="small-note">最高分 '+record.best+' · 完场 '+record.plays+' 次 · 收集 '+record.badges.length+' 枚纪念。进度保存在此浏览器。</p></section></div>';
 preview($("#result-art"),s,"hero",hero)
}
function poster(){
 const c=document.createElement("canvas");c.width=960;c.height=1200;const x=c.getContext("2d");x.imageSmoothingEnabled=false;x.fillStyle="#fff6f1";x.fillRect(0,0,960,1200);x.save();x.scale(2,2);stage(x,s,2,!s.ticket);avatar(x,s,240,274,3,0);x.restore();const a=artistOf(s);x.textAlign="center";x.fillStyle=a.color;x.font="bold 30px monospace";x.fillText("CONCERT QUEST / MY MEMORY",480,804);x.fillStyle="#7d558c";x.font="bold 44px sans-serif";x.fillText(a.name.length>20?a.name.slice(0,20):a.name,480,880);x.font="bold 83px monospace";x.fillStyle=a.color;x.fillText(String(s.finalScore),480,998);x.font="25px sans-serif";x.fillStyle="#ad87aa";x.fillText("30天准备 · "+ROUTES[s.route].name+" · "+(s.rhythmResult?.max||0)+"连击",480,1065);x.font="22px sans-serif";x.fillText("开场倒计时 · 原创像素纪念",480,1130);const link=document.createElement("a");link.download="演唱会大作战-像素纪念.png";link.href=c.toDataURL("image/png");link.click();toast("纪念卡已生成；手机如未下载，可换浏览器再试")
}
function diary(){openModal(mhead("这一个月的准备日记")+'<div>'+s.log.map(l=>'<article class="history-item"><b>DAY -'+l.day+' · '+esc(l.title)+'</b><strong>'+esc(l.label)+'</strong><p>'+esc(l.text)+'</p></article>').join("")+'</div>')}
document.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b||b.disabled)return;const id=b.id;
 if(id==="close-modal"){closeModal();if(view==="prep")prep();return}if(id==="sound"||id==="open-bgm")return bgmModal();if(id==="help")return help();
 if(b.dataset.track){audioPrefs.track=b.dataset.track;audioPrefs.enabled=true;audioSave();musicStop();if(!paused)musicStart();bgmModal();return}
 if(id==="toggle-audio"){audioPrefs.enabled=!audioPrefs.enabled;audioSave();musicStop();if(audioPrefs.enabled){if(paused){const old=paused;paused=false;musicStart();paused=old}else musicStart()}bgmModal();return}
 if(b.dataset.skin){config.skin=+b.dataset.skin;home();return}
 if(b.dataset.starter){config.startTop=b.dataset.starter;home();return}
 if(b.dataset.theme){config.customTheme=+b.dataset.theme;home();return}
 if(id==="begin")return startNew();
 if(id==="resume"){view=s.phase;paused=false;musicStart();render();scrollTop();return}
 if(id==="back-home"){if(s?.phase==="route")snapshot();if(s?.phase==="rhythm"){s.score=rhy?.baseScore??s.score;save()}rt=null;rhy=null;paused=false;musicStop();save();home();scrollTop();return}
 if(id==="open-shop")return shop();if(b.dataset.cat){selectedCat=b.dataset.cat;shop();return}
 if(b.dataset.shopmode){shopMode=b.dataset.shopmode;shop();return}
 if(b.dataset.buy)return buy(b.dataset.buy);
 if(b.dataset.choice!==undefined&&s?.phase==="prep"&&!s.pending){const ev=dailyEvent(s),idx=+b.dataset.choice,c=ev.choices[idx];if(!c||s.gold<c.cost)return;applyChoice(s,ev,c,idx);save();sfx();prep();return}
 if(id==="next-day"&&s?.pending){s.day++;s.pending=null;if(s.day>=30){s.phase="intermission";s.level=s.ticket?0:3}s.routeSnapshot=null;save();render();scrollTop();return}
 if(id==="start-stage"){s.phase=s.ticket&&s.level<3?"route":"rhythm";save();render();musicStart();scrollTop();return}
 if(id==="pause")return pauseGame();if(id==="unpause")return resumeGame();
 if(id==="retry"){s.score=rt?.scoreStart??s.score;s.routeSnapshot=null;rt=null;paused=false;save();render();musicStart();return}
 if(id==="rhythm-tap")return rhythmTap();if(id==="save-poster")return poster();if(id==="result-diary")return diary()
});
document.addEventListener("change",e=>{
 const el=e.target;
 if(el.id==="artist"){config.artist=el.value;home()}
 if(el.id==="route"){config.route=el.value;$("#route-info").textContent=({local:"本城出发。",domestic:"安排交通、住宿和搭子。",abroad:"多一份跨国攻略，更多旅途插曲。"}[config.route])}
 if(el.id==="track"){audioPrefs.track=el.value;audioSave();if(el.value==="local")bgmModal();else{musicStop();if(audioPrefs.enabled)musicStart()}}
 if(el.id==="music-file"){const file=el.files?.[0];if(!file)return;if(file.size>150*1024*1024){toast("请选择小于150MB的音频文件");return}if(localURL)URL.revokeObjectURL(localURL);localURL=URL.createObjectURL(file);localName=file.name;localAudio.src=localURL;audioPrefs.track="local";audioPrefs.enabled=true;audioSave();musicStop();localAudio.volume=audioPrefs.volume;localAudio.play().catch(()=>toast("音频暂时无法播放，请换一种格式"));bgmModal()}
});
document.addEventListener("input",e=>{if(e.target.id==="custom-name"){config.customName=e.target.value;drawPreviews()}if(e.target.id==="volume"){audioPrefs.volume=+e.target.value/100;localAudio.volume=audioPrefs.volume;audioSave()}});
document.addEventListener("pointerdown",e=>{
 const b=e.target.closest("[data-dir]");if(!b||s?.phase!=="route"||paused)return;e.preventDefault();b.setPointerCapture(e.pointerId);pointerKeys.add(b.dataset.dir);
});
for(const name of ["pointerup","pointercancel","lostpointercapture"])document.addEventListener(name,e=>{const b=e.target.closest("[data-dir]");if(b)pointerKeys.delete(b.dataset.dir)});
document.addEventListener("keydown",e=>{
 if(["INPUT","SELECT","TEXTAREA"].includes(document.activeElement.tagName))return;
 if(e.key==="Escape"){if(!modal.classList.contains("hidden")){closeModal();return}if(s&&["route","rhythm"].includes(s.phase)&&view==="play"){if(paused)resumeGame();else pauseGame()}return}
 if(view==="play"&&["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," ","Shift","w","a","s","d","W","A","S","D"].includes(e.key)){e.preventDefault();if(e.repeat&&e.key===" ")return;if(e.key===" "&&s.phase==="rhythm"){rhythmTap();return}keys[e.key]=true}
});
document.addEventListener("keyup",e=>{delete keys[e.key]});
document.addEventListener("visibilitychange",()=>{if(document.hidden){resetInputs();if(view==="play"&&!paused)pauseGame();musicStop()}});
window.addEventListener("blur",()=>{resetInputs();if(view==="play"&&!paused)pauseGame()});
window.addEventListener("pagehide",()=>{if(s?.phase==="route")snapshot();save();musicStop()});
function frame(now){const dt=Math.min(.045,Math.max(0,(now-last)/1000));last=now;clock+=dt;hero+=dt;if(view==="home"){if($("#hero"))preview($("#hero"),demoState(),"hero",hero)}else if(view==="play"){if(s.phase==="route")routeTick(dt);else if(s.phase==="rhythm")rhythmTick(dt)}requestAnimationFrame(frame)}
home();requestAnimationFrame(t=>{last=t;requestAnimationFrame(frame)});
