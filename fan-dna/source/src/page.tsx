"use client";
import {useEffect,useMemo,useRef,useState} from "react";
import {artists,analyze,dimensions,initialState,personalities,questions,regions,tagNames,type Code,type Region,type State} from "./data";
import {fanRadar,reports,spriteNames,spriteOrder} from "./reports";
const STORAGE="fan-dna-rita-v1";
const A=["A","B","C","D"];
const REGION_EN:Record<Region,string>={"韩娱":"K-POP / K-DRAMA","华语":"C-POP / C-DRAMA","日娱":"J-POP / J-DRAMA","泰娱":"T-POP / T-DRAMA","欧美":"GLOBAL POP"};
function valid(s:any):s is State{return !!s&&Array.isArray(s.answers)&&s.answers.length<=20&&s.answers.every((x:any)=>Number.isInteger(x)&&x>=0&&x<=3)&&["home","quiz","result"].includes(s.stage)&&Number.isInteger(s.step)&&s.step>=0&&s.step<=19&&["不限","男性","女性"].includes(s.gender)&&Array.isArray(s.types)&&["不限","热门","宝藏"].includes(s.popularity)&&(s.stage!=="result"||s.answers.length===20)}
function RecordArt({label="FAN DNA",center="♥",small=false}:{label?:string,center?:string,small?:boolean}){return <div className={small?"record small":"record"} aria-hidden="true"><div className="record-label"><span>{label}</span><strong>{center}</strong><i/></div></div>}
function Sprite({code,className=""}:{code:Code,className?:string}){
 const i=spriteOrder.indexOf(code);
 return <div className={"sprite "+className} role="img" aria-label={spriteNames[code]} style={{backgroundPosition:`${(i%4)*100/3}% ${Math.floor(i/4)*100}%`}}/>;
}
function RadarPlot({axes,color}:{axes:ReturnType<typeof fanRadar>,color:string}){
 const cx=190,cy=158,R=94;
 const point=(i:number,r:number)=>[cx+Math.sin(i*Math.PI/3)*r,cy-Math.cos(i*Math.PI/3)*r];
 const polygon=(r:number)=>axes.map((_,i)=>point(i,r).join(",")).join(" ");
 const values=axes.map((a,i)=>point(i,R*a.value/100).join(",")).join(" ");
 return <svg className="fan-radar" viewBox="0 0 380 318" role="img" aria-label={axes.map(a=>a.name+" "+a.value+"分").join("，")}>
  {[.25,.5,.75,1].map(r=><polygon key={r} points={polygon(R*r)} fill={r===1?"#faf0e4":"none"} fillOpacity={r===1?.45:0} stroke="#dec2b8" strokeWidth={r===1?1.5:1}/>)}
  {axes.map((a,i)=>{const [x,y]=point(i,R);return <line key={a.name} x1={cx} y1={cy} x2={x} y2={y} stroke="#ddc2b8" strokeDasharray="3 3"/>})}
  <polygon points={values} stroke={color} strokeWidth={2.4} strokeLinejoin="round" fill={color} fillOpacity={.26}/>
  {axes.map((a,i)=>{const [x,y]=point(i,R*a.value/100);return <circle key={a.name} cx={x} cy={y} r={3.8} fill={color} stroke="#fff9ed" strokeWidth={1.2}><title>{a.name}：{a.value}/100</title></circle>})}
  {axes.map((a,i)=>{const [x,y]=point(i,129);return <g key={a.name}><text x={x} y={y-3} textAnchor="middle" fontSize="14" fontWeight="700" fill="#503b38">{a.name}</text><text x={x} y={y+15} textAnchor="middle" fontSize="13" fontWeight="700" fill={color}>{a.value}</text></g>})}
 </svg>;
}

export default function Page(){
 const [state,setState]=useState<State>(initialState);
 const [ready,setReady]=useState(false);
 const [sync,setSync]=useState("正在连接");
 const [region,setRegion]=useState<Region>("韩娱");
 const [opened,setOpened]=useState(-1);
 const [toast,setToast]=useState("");
 const [revealed,setRevealed]=useState(false);
 const [showInfo,setShowInfo]=useState(false);
 const [selected,setSelected]=useState<number|null>(null);
 const base=useRef(0), latest=useRef<State>(initialState), pending=useRef(0), queue=useRef<Promise<void>>(Promise.resolve()), alive=useRef(true);
 const res=useMemo(()=>analyze(state),[state]);
 const [showReset,setShowReset]=useState(false);
 const [spriteDetail,setSpriteDetail]=useState<Code|null>(null);
 const [poster,setPoster]=useState<string|null>(null);
 const [makingPoster,setMakingPoster]=useState(false);
 const axes=useMemo(()=>fanRadar(state),[state]);
 const dominantAxes=[...axes].sort((a,b)=>b.value-a.value);
 const report=reports[res.selected.code];
 const closeTypes=res.rank.filter(x=>x.score===res.rank[0].score);
 const runnerUp=res.rank[1];
 function spriteGallery(){return <section className="sprite-gallery"><div className="gallery-header"><div><p className="eyebrow">THE FAN FAIRIES</p><h2>八位心动精灵图鉴</h2></div><p>点击精灵，认识它的专属灵感。</p></div><div className="sprite-collection">{personalities.map(p=><button key={p.code} className={"sprite-tile "+(state.stage==="result"&&res.selected.code===p.code?"my-sprite":"")} style={{"--sprite-tint":p.color} as React.CSSProperties} onClick={()=>setSpriteDetail(p.code)}><Sprite code={p.code}/><div className="sprite-tile-info"><b>{p.code}</b><span>{spriteNames[p.code]}</span>{state.stage==="result"&&res.selected.code===p.code&&<small>我的精灵</small>}</div></button>)}</div></section>}
 function showToast(t:string){setToast(t);setTimeout(()=>setToast(""),3200)}
 function apply(s:State){latest.current=s;setState(s);setSelected(null);try{localStorage.setItem(STORAGE,JSON.stringify(s))}catch{}}
 async function pull(initial=false){setSync("本机已保存")}
 function persist(s:State){setSync("本机已保存")}
 function commit(s:State){apply(s);persist(s)}
 useEffect(()=>{
  alive.current=true;
  try{const cached=JSON.parse(localStorage.getItem(STORAGE)||"null");if(valid(cached))apply(cached)}catch{}
  pull(true).finally(()=>{if(alive.current)setReady(true)});
  const refresh=()=>{if(document.visibilityState==="visible")pull()};
  const timer=setInterval(refresh,12000);window.addEventListener("focus",refresh);document.addEventListener("visibilitychange",refresh);
  return ()=>{alive.current=false;clearInterval(timer);window.removeEventListener("focus",refresh);document.removeEventListener("visibilitychange",refresh)}
 },[]);
 function begin(){if(!ready)return;commit({...state,stage:"quiz",step:Math.min(state.answers.length,19)});window.scrollTo({top:0})}
 function next(){if(selected===null)return;const answers=state.answers.slice(0,state.step);answers.push(selected);const done=answers.length===questions.length;commit({...state,answers,step:done?19:state.step+1,stage:done?"result":"quiz"});setSelected(null);if(done){setRevealed(false);setRegion("韩娱");window.scrollTo({top:0,behavior:"smooth"})}}
 function back(){if(state.step===0){commit({...state,stage:"home"});return;}const step=state.step-1;setSelected(state.answers[step]??null);const s={...state,step};latest.current=s;setState(s);persist(s)}
 function reset(){setShowReset(false);setRevealed(false);setOpened(-1);setRegion("韩娱");commit({...initialState,gender:state.gender,types:state.types,popularity:state.popularity});window.scrollTo({top:0,behavior:"smooth"})}
 function copyText(){const t= "FAN DNA | 我的追星人格："+res.selected.code+" · "+res.selected.name+"\n"+regions.map(r=>r+" TOP 15："+res.rankings[r].map(a=>a.name).join("、")).join("\n")+"\n"+location.origin+location.pathname; if(navigator.clipboard?.writeText)navigator.clipboard.writeText(t).then(()=>showToast("已复制结果")).catch(()=>showToast("复制失败，请尝试下载卡片"));else showToast("当前浏览器不支持复制，请下载小卡")}
 async function download(){
  if(makingPoster)return;setMakingPoster(true);
  const c=document.createElement("canvas");c.width=1080;c.height=1440;const ctx=c.getContext("2d");if(!ctx){setMakingPoster(false);showToast("当前浏览器不支持小卡生成");return;}
  ctx.fillStyle="#f7efdc";ctx.fillRect(0,0,1080,1440);
  ctx.fillStyle="#dfb4a6";for(let y=40;y<1440;y+=50)for(let x=40;x<1080;x+=50){ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fill()}
  ctx.fillStyle="#fff9ed";ctx.fillRect(48,48,984,1344);
  const color=res.selected.color;ctx.fillStyle=color;ctx.fillRect(48,48,984,18);
  ctx.fillStyle=color;ctx.font="italic bold 72px Georgia";ctx.fillText("FAN DNA",100,168);
  ctx.font="32px sans-serif";ctx.fillText("追星基因研究所 · MY FAN PROFILE",105,222);
  ctx.textAlign="center";
  const image=new Image(); image.src="/jindan-portfolio/fan-dna/fan-sprites.webp";
  try{
   await image.decode();const i=spriteOrder.indexOf(res.selected.code),sw=image.naturalWidth/4,sh=image.naturalHeight/2;
   ctx.drawImage(image,(i%4)*sw,Math.floor(i/4)*sh,sw,sh,390,244,300,400);
  }catch{ctx.fillStyle=color;ctx.beginPath();ctx.arc(540,435,145,0,Math.PI*2);ctx.fill();ctx.fillStyle="#f7edda";ctx.font="bold 55px Georgia";ctx.fillText(res.selected.code,540,452);}
  ctx.fillStyle=color;ctx.font="bold 25px Georgia";ctx.fillText(spriteNames[res.selected.code],540,652);
  ctx.font="bold 52px sans-serif";ctx.fillText(res.selected.code+" · "+res.selected.name,540,714);
  ctx.font="28px sans-serif";ctx.fillText(res.selected.quote,540,767);ctx.fillText(res.selected.tags.join("  ·  "),540,810);
  ctx.textAlign="left";ctx.font="bold 37px sans-serif";ctx.fillText("我的全球心动榜 TOP 1",105,886);
  regions.forEach((r,i)=>{const a=res.rankings[r][0];const y=950+i*72;ctx.font="27px sans-serif";ctx.fillStyle="#805d59";ctx.fillText(r,110,y);ctx.font="bold 31px sans-serif";ctx.fillStyle="#503b38";ctx.fillText(a.name,270,y);ctx.textAlign="right";ctx.fillText(String(a.index),962,y);ctx.textAlign="left"});
  ctx.font="23px sans-serif";ctx.fillStyle="#805d59";ctx.fillText("基于公开作品兴趣标签的娱乐推荐 · 非心理测评",105,1344);
  try{setPoster(c.toDataURL("image/png"));showToast("小卡已生成")}catch{showToast("小卡生成失败，请重试")}finally{setMakingPoster(false)}
 }
 const q=questions[state.step];const completed=state.answers.length;
 return <main className="site">
  <header className="topbar">
   <a className="wordmark" href="/jindan-portfolio/fan-dna/" onClick={e=>{e.preventDefault();if(state.stage==="home")return;commit({...state,stage:"home"})}}><span className="mark">♡</span><span>FAN<span className="accent">DNA.</span><small>追星基因研究所</small></span></a>
   <div className="header-right"><a className="journey-nav-link" href="/jindan-portfolio/fan-dna/journey/">平行人生</a><button className="sync" onClick={()=>{if(sync.includes("本机"))persist(latest.current);else pull()}} title="进度保存在当前浏览器；跨设备请使用存档导出与导入"><span className={sync==="已云端同步"?"sync-dot good":"sync-dot"}/><span>{sync}</span></button><button className="icon-btn" aria-label="项目说明" onClick={()=>setShowInfo(true)}>?</button></div>
  </header>
  {state.stage==="home"&&<section className="home-screen">
    <a className="journey-banner" href="/jindan-portfolio/fan-dna/journey/"><div className="journey-banner-photo"/><div className="journey-banner-content"><p className="eyebrow">FAN DNA · 平行世界</p><h2>如果你重新开始追星，会有怎样的人生？</h2><p>8 年 32 个故事节点 · 8 种专属结局 · 不同选择，故事会真正改变</p></div><span className="journey-banner-action">翻开人生手帐 →</span></a>
    <div className="hero">
     <div className="hero-text">
      <div className="eyebrow"><span className="star">✳</span> THE HEARTBEAT CLUB</div>
      <h1>FAN <em>DNA</em><span>.</span></h1>
      <h2>你的下一位<br className="mobile-break"/> 心动艺人是谁？</h2>
      <p>每一种热爱都有它的频率。回答 20 个关于音乐、舞台和追星习惯的问题，揭晓你的专属人格与全球心动榜。</p>
      <div className="hero-stats"><div><b>20</b><span>趣味问题</span></div><div><b>8</b><span>追星人格</span></div><div><b>75</b><span>心动艺人</span></div></div>
     </div>
     <div className="hero-art" aria-hidden="true">
      <div className="art-back"><div className="album-kicker">find your frequency.</div><div className="album-title">Heart<br/><i>beats</i></div><div className="album-bottom">ORIGINAL FAN TYPE TEST <span>♥</span></div></div>
      <div className="record-wrap"><RecordArt/></div>
      <div className="mini-ticket"><span>ADMIT ONE</span><b>♡</b><span>YOUR FAN DNA</span></div>
      <div className="spark s1">✦</div><div className="spark s2">✧</div><div className="spark s3">✳</div>
     </div>
    </div>
    <div className="setup">
     <div className="setup-head"><div><p className="eyebrow">BEFORE WE START</p><h2>设置你的心动偏好</h2></div><p>偏好会影响艺人榜单，不影响人格测试。</p></div>
     <div className="pref-row"><span className="pref-label">性别偏好</span><div className="chips">{(["不限","男性","女性"] as const).map(g=><button key={g} disabled={!ready} className={state.gender===g?"chip active":"chip"} onClick={()=>commit({...state,gender:g})}>{g}</button>)}</div></div>
     <div className="pref-row"><span className="pref-label">艺人类型 <small>多选</small></span><div className="chips">{["偶像","歌手","演员","乐队"].map(t=><button key={t} disabled={!ready} className={state.types.includes(t)?"chip active":"chip"} onClick={()=>commit({...state,types:state.types.includes(t)?state.types.filter(x=>x!==t):[...state.types,t]})}>{t}</button>)}<button disabled={!ready} className={!state.types.length?"chip active":"chip"} onClick={()=>commit({...state,types:[]})}>不限</button></div></div>
     <div className="pref-row"><span className="pref-label">探索偏好</span><div className="chips">{(["不限","热门","宝藏"] as const).map(t=><button key={t} disabled={!ready} className={state.popularity===t?"chip active":"chip"} onClick={()=>commit({...state,popularity:t})}>{t==="热门"?"热门艺人":t==="宝藏"?"宝藏艺人":"不限"}</button>)}</div></div>
     <div className="start-area"><button className="primary" disabled={!ready} onClick={()=>completed===20?commit({...state,stage:"result"}):begin()}>{!ready?"正在读取进度…":completed===20?"查看我的追星报告":completed?"继续测试 · "+completed+"/20":"开始我的心动测试"} <span>♡</span></button>{completed>0&&<button className="clear" onClick={()=>setShowReset(true)}>重新测试</button>}</div>
    </div>
    {spriteGallery()}
  </section>}
  {state.stage==="quiz"&&<section className="quiz-screen">
   <div className="quiz-meta"><span className="eyebrow">{dimensions[Math.floor(state.step/4)]}</span><strong>{String(state.step+1).padStart(2,"0")} <i>/ 20</i></strong></div>
   <div className="progress"><div style={{width:(state.step+1)/20*100+"%"}}/></div>
   <div className="quiz-layout">
    <aside className="quiz-aside"><div className="quiz-disc"><RecordArt label="FAN DNA" center={String(state.step+1).padStart(2,"0")}/></div><div className="eyebrow">SIDE {String.fromCharCode(65+Math.floor(state.step/4))}</div><h3>{dimensions[Math.floor(state.step/4)]}</h3><p>选出最贴近你真实想法的答案。没有正确答案，只有你的频率。</p><div className="mini-dots">{questions.map((_,i)=><i key={i} className={i===state.step?"current":i<state.answers.length?"done":""}/>)}</div></aside>
    <div className="question-card" key={state.step}>
      <div className="eyebrow question-number">QUESTION {String(state.step+1).padStart(2,"0")}</div>
      <h2>{q.title}</h2>
      <div className="options">{q.options.map((opt,i)=><button key={i} aria-pressed={selected===i} className={"option "+(selected===i?"selected":"")} onClick={()=>setSelected(i)}><span className="opt-letter">{A[i]}</span><span>{opt.text}</span><span className="opt-check">{selected===i?"♥":"♡"}</span></button>)}</div>
      <div className="quiz-controls"><button className="secondary" onClick={back}>{state.step===0?"返回偏好":"上一题"}</button><button className="primary" disabled={selected===null} onClick={next}>{state.step===19?"揭晓我的 DNA":"下一题"} <span>♡</span></button></div>
    </div>
   </div>
  </section>}
  {state.stage==="result"&&<section className="result-screen" style={{"--result":res.selected.color} as React.CSSProperties}>
   <div className="result-heading"><div className="eyebrow">YOUR PERSONAL FAN RECORD</div><h1>Find your <em>frequency.</em></h1><p>恭喜，你的专属追星 DNA 已解锁！</p></div>
   <div className="result-grid">
    <article className="personality-card">
     <div className="personality-design fairy-design">
      <div className="fairy-edition"><span>FAN DNA<br/>PERSONAL EDITION</span><div className="fairy-code">{res.selected.code}<small>FAN FAIRY</small></div><span>♡</span></div>
      <Sprite code={res.selected.code} className="hero-sprite"/>
      <span className="fairy-side">YOUR LITTLE HEARTBEAT</span>
     </div>
     <div className="personality-body"><div className="eyebrow">{spriteNames[res.selected.code]} · {res.selected.code}</div><h2>{res.selected.name}</h2><p className="quote">“{res.selected.quote}”</p><p>{report.world}</p><div className="tags">{res.selected.tags.map(t=><span key={t}>{t}</span>)}</div><div className="mate"><span>推荐追星搭子</span><b>{res.selected.mates}</b></div></div>
    </article>
    <article className="taste-card radar-card">
      <div className="eyebrow">YOUR FAN SPECTRUM</div><h2>六维追星 DNA</h2>
      <RadarPlot axes={axes} color={res.selected.color}/>
      <div className="radar-highlight"><span>最鲜明的追星倾向</span><strong>{dominantAxes[0].name} · {dominantAxes[1].name}</strong><p>{dominantAxes[0].desc}{dominantAxes[1].desc}</p></div>
      <div className="taste-list"><span>你常选择的内容标签</span><div className="tags">{res.topTaste.map(t=><span key={t}>{tagNames[t]}</span>)}</div></div>
      <details className="deep-details"><summary>查看六维定义与人格得分</summary><div className="axis-definitions">{axes.map(a=><div key={a.name}><strong>{a.name} · {a.value}/100</strong><p>{a.desc}</p></div>)}</div><div className="skill-bars">{res.rank.map(({p,score})=><div className="skill-row" key={p.code}><span>{p.name}</span><div className="bar"><div style={{width:score/20*100+"%",background:p.color}}/></div><strong>{score}/20</strong></div>)}</div><p className="method-note">六维分数由20题的选项标签和人格权重按可取得范围归一化，仅表示本次答题倾向，不是能力测评。</p></details>
    </article>
   </div>
   <section className="deep-report">
    <div className="report-head"><div><div className="eyebrow">YOUR FAN DOSSIER</div><h2>你的心动人格报告</h2></div><div className="report-stamp">{res.selected.code}<small>FAN PROFILE</small></div></div>
    <div className="report-overview"><h3>你如何理解热爱</h3><p>{report.core}</p><div className="personal-insight"><b>本次答案的个性化侧写</b><p>你最明显的答题倾向是「{dominantAxes[0].name}」({dominantAxes[0].value}/100) 与「{dominantAxes[1].name}」({dominantAxes[1].value}/100)。你最常选择的内容关键词是{res.topTaste.map(t=>"「"+tagNames[t]+"」").join("、")}。{closeTypes.length>1?"本次有 "+closeTypes.length+" 种人格并列最高，说明你不必被单一类型定义；除 "+res.selected.name+" 外，你也与 "+closeTypes.slice(1).map(x=>x.p.name).join("、")+" 有相近的答题倾向。":runnerUp.score>0?"你的第二倾向是 "+runnerUp.p.name+"，说明你可能也会享受这个类型代表的追星方式。":""}</p></div></div>
    <div className="report-sections">{[{title:"心动开关",subtitle:"什么样的内容更容易吸引你",body:report.trigger},{title:"你的追星方式",subtitle:"日常习惯与参与偏好",body:report.pattern},{title:"你的闪光点",subtitle:"可以发展成什么样的能力",body:report.strength},{title:"给自己的温柔提醒",subtitle:"让热爱长久而自在",body:report.boundary},{title:"你的艺人探索指南",subtitle:"如何从兴趣走向作品",body:report.match},{title:"同频搭子的相处方式",subtitle:"适合怎样一起追星",body:report.mate}].map((item,i)=><article key={item.title} className="report-section"><div className="report-icon" aria-hidden="true">{["♡","♪","✦","☾","✳","∞"][i]}</div><div><h3>{item.title}</h3><span>{item.subtitle}</span><p>{item.body}</p></div></article>)}</div>
   </section>
   <div className="reveal-card"><div><div className="eyebrow">YOUR TOP MATCH</div><h2>命定心动艺人</h2><p>在本次推荐的全球艺人中，谁最贴近你的偏好？</p></div><button className={"flip-card "+(revealed?"revealed":"")} onClick={()=>setRevealed(!revealed)}><span className="flip-kicker">{revealed?res.global[0].region:"TAP TO REVEAL"}</span><strong>{revealed?res.global[0].name:"♡"}</strong><small>{revealed?"心动指数 "+res.global[0].index+" / 100":"点击翻开心动小卡"}</small></button></div>
   <section className="ranking"><div className="ranking-heading"><div><div className="eyebrow">THE HEARTBEAT CHART</div><h2>全球心动艺人榜</h2></div><p>5 个地区 · 每区 TOP 15</p></div>
    <div className="region-tabs" role="tablist">{regions.map(r=><button key={r} role="tab" aria-selected={region===r} className={region===r?"region-tab active":"region-tab"} onClick={()=>{setRegion(r);setOpened(-1)}}>{r}</button>)}</div>
    <div className="ranking-list"><div className="chart-label"><span>{REGION_EN[region]}</span><span>兴趣匹配指数 /100</span></div>
      {res.rankings[region].map((a,i)=><div key={a.name} className={"artist "+(i===0?"top-artist":"")}><button aria-expanded={opened===i} className="artist-button" onClick={()=>setOpened(opened===i?-1:i)}><span className="rank">{String(i+1).padStart(2,"0")}</span><span className="artist-art" aria-hidden="true"><span>♪</span></span><span className="artist-info"><strong>{a.name}</strong><span>{a.type} · {a.tags.slice(0,3).map(t=>tagNames[t]).join(" / ")}</span></span><span className="artist-score">{a.index}<small>/100</small></span><span className="chevron">{opened===i?"−":"+"}</span></button>{opened===i&&<div className="artist-detail"><p><b>推荐理由：</b>{a.matchTags.length?"你的答案中选择了「"+a.matchTags.map(t=>tagNames[t]).join("」「")+"」，与该艺人的编辑分类存在交集。":"你的艺人偏好设置与该艺人的分类较接近。"}</p><p><b>作品入门：</b>{a.work}</p><p>根据公开作品风格的编辑标签推荐，不代表艺人的私下性格。</p></div>}</div>)}
    </div>
    {res.global.filter(a=>a.hidden).length===0?null:<div className="hidden-gem"><span>✳ 宝藏探索</span><strong>{res.global.find(a=>a.hidden)?.name}</strong><small>可以从推荐作品开始认识 TA。</small></div>}
   </section>
   {spriteGallery()}
   <div className="result-actions"><button className="primary" onClick={download} disabled={makingPoster}>{makingPoster?"正在生成…":"保存我的人格小卡"} <span>♡</span></button><button className="secondary" onClick={copyText}>复制完整榜单</button><button className="clear" onClick={()=>setShowReset(true)}>再测一次</button></div>
   <p className="disclaimer">结果为娱乐性兴趣推荐；八种追星人格不属于科学心理测量，艺人指数不是人际关系或相互喜欢的预测。偏好是软筛选，以保证每个地区均有十五位推荐。</p>
  </section>}
  <footer><span>FAN DNA © 2026 · DESIGN BY RITA</span><button onClick={()=>setShowInfo(true)}>关于测试</button><span>MAKE YOUR HEART BEAT ♡</span></footer>
  {toast&&<div className="toast" role="status">{toast}</div>}
  {showInfo&&<div className="modal-backdrop" onClick={()=>setShowInfo(false)}><div className="modal" onClick={e=>e.stopPropagation()} role="dialog" aria-modal="true"><h2>关于 FAN DNA</h2><p>此测试以 20 道情景题统计 8 种追星人格，并依据内容标签、艺人类型、性别与探索偏好对 {artists.length} 位艺人及组合进行兴趣匹配。每区取前十五；六维雷达图由全部作答标签与人格权重计算，结果可重复计算。</p><p>此 GitHub Pages 版在当前浏览器保存进度。需要更换设备时，请先导出存档，再在另一台设备打开同一网站并导入存档。</p><p>名单不是全量明星数据库，也不是心理测评或艺人真实人格判断。类别和宝藏标签是作品兴趣的编辑分类，并非实时热度榜；资料不保证艺人当前活动状态。</p><button className="primary" onClick={()=>setShowInfo(false)}>了解了</button></div></div>}
  {poster&&<div className="modal-backdrop" onClick={()=>setPoster(null)}><div className="modal poster-modal" onClick={e=>e.stopPropagation()} role="dialog" aria-modal="true" aria-label="人格小卡预览"><div className="poster-top"><h2>你的人格小卡</h2><button className="icon-btn" aria-label="关闭小卡" onClick={()=>setPoster(null)}>×</button></div><img src={poster} alt={spriteNames[res.selected.code]+" 人格分享小卡"} className="poster-img"/><p>手机端可长按预览图片保存，也可以下载 PNG。</p><a className="primary save-poster" href={poster} download={"FAN-DNA-"+res.selected.code+".png"}>下载 PNG 小卡 <span>♡</span></a></div></div>}
  {spriteDetail&&<div className="modal-backdrop" onClick={()=>setSpriteDetail(null)}><div className="modal sprite-modal" onClick={e=>e.stopPropagation()} role="dialog" aria-modal="true" aria-label={spriteNames[spriteDetail]}><Sprite code={spriteDetail}/><div className="eyebrow">{spriteDetail}</div><h2>{spriteNames[spriteDetail]}</h2><p className="quote">{personalities.find(p=>p.code===spriteDetail)?.name}</p><p>{reports[spriteDetail].world}</p><p>{personalities.find(p=>p.code===spriteDetail)?.desc}</p><button className="primary" onClick={()=>setSpriteDetail(null)}>返回图鉴</button></div></div>}
  {showReset&&<div className="modal-backdrop" onClick={()=>setShowReset(false)}><div className="modal" onClick={e=>e.stopPropagation()} role="dialog" aria-modal="true"><h2>重新开始？</h2><p>当前答题进度和结果将被清除，；其他设备上的进度不会改变。偏好设置会保留。</p><div className="quiz-controls"><button className="secondary" onClick={()=>setShowReset(false)}>保留进度</button><button className="primary" onClick={reset}>重新测试</button></div></div></div>}
 </main>
}
