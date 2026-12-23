import {newState,dailyEvent,applyChoice,stats,ARTISTS,ROUTES} from "./data.js";
import {MAPS} from "./pixels.js";
const endings={ticket:0,online:0};const titles=new Set();
for(let seed=0;seed<300;seed++){
 const s=newState({artist:ARTISTS[seed%ARTISTS.length].id,customName:"My Star",customTheme:seed%5,route:Object.keys(ROUTES)[seed%3],skin:seed%3});s.seed=seed;
 for(let day=0;day<30;day++){const e=dailyEvent(s);titles.add(e.title);if(!e.choices.length||e.choices.some(c=>!Number.isFinite(c.cost)||c.cost<0))throw Error("bad choice");const opts=e.choices.filter(c=>c.cost<=s.gold);if(!opts.length)throw Error("no free exit");const c=opts[(seed*13+day*17)%opts.length];applyChoice(s,e,c,0);if(s.gold<0||!s.pending.text||!Number.isFinite(s.energy))throw Error("invalid result "+seed+" "+day);s.pending=null;s.day++}
 if(s.log.length!==30||!Number.isFinite(stats(s).speed))throw Error("not complete");endings[s.ticket?"ticket":"online"]++;
}
for(const m of MAPS){
 const blocked=(x,y)=>x<22||x>458||y<24||y>335||m.blocks.some(([bx,by,w,h])=>x+8>bx&&x-8<bx+w&&y+8>by&&y-8<by+h);
 const seen=new Set(),q=[[36,324]];while(q.length){const [x,y]=q.shift(),k=x+","+y;if(seen.has(k)||blocked(x,y))continue;seen.add(k);for(const [dx,dy] of [[6,0],[-6,0],[0,6],[0,-6]])q.push([x+dx,y+dy])}
 for(const [x,y] of [...m.items,[440,34]])if(![...seen].some(k=>{let [xx,yy]=k.split(",").map(Number);return Math.hypot(xx-x,yy-y)<12}))throw Error("unreachable "+m.title+" "+[x,y])
}
console.log("300 complete 30-day paths; "+titles.size+" event titles; all maps reachable",endings)
