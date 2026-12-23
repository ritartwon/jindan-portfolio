import {ITEMS,artistOf,stats} from "./data.js";
const P=(ctx,color,x,y,w,h)=>{ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
export function avatar(ctx,s,x,y,scale=1,walk=0,face=1){
 const a=artistOf(s),item=cat=>ITEMS.find(i=>i.id===s.outfit[cat]),skin=["#f4c8ac","#d8a485","#a97158"][s.skin||0];
 const top=item("top"),bottom=item("bottom"),hair=item("hair"),shoe=item("shoes"),stick=item("stick"),gear=item("gear"),makeup=item("makeup");
 const color=i=>i?.color==="theme"?a.color:i?.color;
 ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(scale,scale);ctx.imageSmoothingEnabled=false;
 P(ctx,"#9b85b044",-7,13,16,3);
 const w=walk>.2?Math.sin(walk*12):0,ly=Math.round(w*1.5),ry=-ly;
 P(ctx,skin,-5,7+ly,4,6);P(ctx,skin,2,7+ry,4,6);
 P(ctx,color(bottom),-6,4,5,bottom?.skirt?5:7);P(ctx,color(bottom),1,4,6,bottom?.skirt?5:7);
 if(bottom?.skirt){P(ctx,color(bottom),-8,3,17,5);P(ctx,"#4d345a55",-6,4,2,4);P(ctx,"#f4d7e533",3,4,2,4)}
 P(ctx,color(shoe),-6,12+ly,6,3);P(ctx,color(shoe),1,12+ry,7,3);
 P(ctx,"#201d32",-6,15+ly,6,1);P(ctx,"#201d32",1,15+ry,7,1);
 P(ctx,color(top),-7,-5,15,10);P(ctx,color(top),-9,-4,3,7);P(ctx,color(top),7,-4,3,7);
 if(top.id==="top2"){P(ctx,"#fff3df",-1,-3,2,7);P(ctx,"#fff3df",-4,-2,3,2);P(ctx,"#fff3df",1,-2,3,2)}
 if(top.id==="top4"){P(ctx,"#f4ecff",-2,-1,5,4);P(ctx,color(top),0,0,1,2)}
 P(ctx,skin,-9,3,3,4);P(ctx,skin,7,2,3,4);
 P(ctx,color(hair),-7,-18,14,15);
 if(hair.style===0){P(ctx,color(hair),-8,-9,3,10);P(ctx,color(hair),5,-9,3,10)}
 if(hair.style===1){P(ctx,color(hair),5,-20,5,5);P(ctx,color(hair),8,-16,4,10);P(ctx,a.color,6,-18,3,2)}
 if(hair.style===2){P(ctx,color(hair),-10,-20,6,6);P(ctx,color(hair),4,-20,6,6);P(ctx,a.color,-9,-20,3,2);P(ctx,a.color,6,-20,3,2)}
 P(ctx,skin,-5,-14,10,10);P(ctx,skin,-3,-4,5,2);
 P(ctx,color(hair),-6,-18,12,5);P(ctx,color(hair),-7,-15,3,4);P(ctx,color(hair),3,-15,4,3);
 P(ctx,"#372640",-3+face,-11,1,2);P(ctx,"#372640",2+face,-11,1,2);P(ctx,"#c27d79",0,-7,2,1);
 if(makeup.style){P(ctx,color(makeup),-4,-9,2,1);P(ctx,color(makeup),3,-9,2,1);P(ctx,color(makeup),-9,5,3,1);P(ctx,color(makeup),7,4,3,1)}
 if(makeup.style===2){P(ctx,"#f6e9ff",-5,-12,1,1);P(ctx,"#f6e9ff",4,-12,1,1)}
 P(ctx,color(gear),-8,0,5,6);P(ctx,"#eee3fc66",-7,1,3,2);P(ctx,color(gear),-6,-5,1,6);
 const sx=12,sy=-8;P(ctx,"#ede6fc",sx,sy+2,2,10);P(ctx,"#706b9b",sx,sy+9,2,2);
 const lc=color(stick);P(ctx,lc,sx-3,sy-6,8,8);
 if(stick.shape===0){P(ctx,lc,sx-1,sy-9,4,13);P(ctx,"#f8ffff",sx,sy-8,1,7)}
 if(stick.shape===1){P(ctx,"#dcd8ef",sx-5,sy-3,12,2);P(ctx,lc,sx-2,sy-8,6,10);P(ctx,"#fff",sx-2,sy-7,2,2)}
 if(stick.shape===2){P(ctx,lc,sx-5,sy-8,4,4);P(ctx,lc,sx+1,sy-8,4,4);P(ctx,lc,sx-3,sy-5,6,5);P(ctx,lc,sx-1,sy,2,2);P(ctx,"#fff",sx-3,sy-7,2,2)}
 if(stick.shape===3){P(ctx,lc,sx,sy-10,2,14);P(ctx,lc,sx-5,sy-6,12,3);P(ctx,lc,sx-3,sy-8,8,7);P(ctx,"#fff6da",sx,sy-6,2,3)}
 if(stick.shape===4){P(ctx,"#e8fff7",sx-4,sy-8,10,10);P(ctx,lc,sx-2,sy-6,6,6)}
 ctx.restore();
}
function star(ctx,x,y,color,r=2){P(ctx,color,x-r,y,r*2+1,1);P(ctx,color,x,y-r,1,r*2+1)}
export function stage(ctx,s,t=0,online=false){
 const a=artistOf(s),C=a.color,S=a.second;
 P(ctx,"#d6ddf6",0,0,480,360);P(ctx,"#c4c6e9",0,0,480,245);
 for(let i=0;i<50;i++){const x=(i*79+13)%480,y=(i*41+9)%210;P(ctx,i%3?S:C,x,y,1+(i%3===0),1)}
 for(let i=0;i<7;i++){const x=50+i*65,off=Math.sin(t*.8+i)*32;ctx.fillStyle=(i%2?C:S)+"14";ctx.beginPath();ctx.moveTo(x,38);ctx.lineTo(x-60+off,260);ctx.lineTo(x+60+off,260);ctx.closePath();ctx.fill()}
 P(ctx,"#b4a5d4",26,55,428,8);P(ctx,C,31,57,418,2);P(ctx,"#b8b6d6",26,55,9,161);P(ctx,"#b8b6d6",445,55,9,161);
 for(let x=35;x<450;x+=18)P(ctx,"#d7c6f744",x,59,6,6);
 if(a.stage==="moon"||a.stage==="galaxy"){
  ctx.fillStyle=S;ctx.beginPath();ctx.arc(240,123,51,0,Math.PI*2);ctx.fill();ctx.fillStyle="#c4c6e9";ctx.beginPath();ctx.arc(257,109,47,0,Math.PI*2);ctx.fill();
  if(a.stage==="galaxy")for(let i=0;i<9;i++)star(ctx,80+i*42,92+Math.sin(i*2)*35,C,3)
 }else if(a.stage==="diamond"){
  ctx.strokeStyle=C;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(240,71);ctx.lineTo(307,119);ctx.lineTo(240,169);ctx.lineTo(173,119);ctx.closePath();ctx.stroke();ctx.strokeStyle=S;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(240,87);ctx.lineTo(283,119);ctx.lineTo(240,154);ctx.lineTo(197,119);ctx.closePath();ctx.stroke()
 }else if(a.stage==="city"){
  for(let i=0;i<12;i++){const h=24+(i*29)%65;P(ctx,"#9d9fc9",58+i*31,160-h,25,h);for(let y=0;y<h-5;y+=12)for(let x=0;x<17;x+=9)P(ctx,(i+y)%3?C:S,62+i*31+x,165-h+y,3,5)}
 }else if(a.stage==="garden"){
  for(let i=0;i<9;i++){const x=80+i*40,y=110+Math.sin(i*1.5)*27;P(ctx,"#8dbda6",x,y,3,58);P(ctx,S,x-6,y-4,16,10);P(ctx,S,x-3,y-7,10,16);P(ctx,C,x,y-1,4,4)}
 }else if(a.stage==="piano"){
  P(ctx,"#8e87b9",174,104,134,63);P(ctx,S,174,143,134,17);for(let i=0;i<14;i++){P(ctx,"#fff7f8",177+i*9,144,7,12);if(i%7!==2&&i%7!==6)P(ctx,"#867ba6",182+i*9,144,4,7)}P(ctx,C,174,105,134,3);
 }else{
  for(let i=0;i<4;i++){ctx.strokeStyle=i%2?C:S;ctx.lineWidth=3;ctx.strokeRect(156+i*17,74+i*11,168-i*34,105-i*18)}
 }
 P(ctx,"#f8effa",44,178,392,49);P(ctx,C,44,178,392,3);
 ctx.fillStyle="#6f608a";ctx.textAlign="center";ctx.font="bold 17px monospace";ctx.fillText(a.name.length>23?a.name.slice(0,22):a.name,240,200);ctx.fillStyle=C;ctx.font="9px monospace";ctx.fillText(online?"MY ROOM / LIVE NIGHT":a.tour+" / PIXEL EDITION",240,217);
 P(ctx,"#c3b7df",34,232,412,15);P(ctx,C,34,233,412,3);
 for(let row=0;row<4;row++){for(let i=0;i<25;i++){const x=i*21+(row%2?8:0),y=265+row*26,off=Math.sin(t*3+i*.7+row)*4;P(ctx,"#ada3c9",x,y,11,17);P(ctx,"#bda7bf",x+2,y-6,7,7);P(ctx,"#c6b1da",x,y+5,12,11);P(ctx,i%2?C:S,x+13,y-12+off,2,11);P(ctx,i%2?C:S,x+11,y-16+off,6,5)}}
}
export const MAPS=[
 {title:"赶上出发的那班车",sub:"STAGE 01 / TRANSIT",tip:"收集6个行程碎片，再到右上角的出口。避开来回走动的人群。",blocks:[[74,58,95,38],[235,57,40,88],[331,92,93,36],[81,211,127,37],[314,221,66,57]],items:[[42,50],[199,93],[303,182],[100,289],[433,278],[432,57]],crowds:[[75,169,235,169,38],[250,300,440,300,32],[295,43,295,146,25]]},
 {title:"应援广场集合",sub:"STAGE 02 / MEET UP",tip:"穿过摊位，收集6颗应援星。别和来往的小人撞在一起。",blocks:[[78,65,96,49],[302,62,108,44],[203,168,80,46],[60,250,87,36],[334,242,80,45]],items:[[43,46],[223,82],[430,174],[122,194],[211,286],[438,54]],crowds:[[57,147,193,147,32],[292,177,434,177,42],[265,256,265,324,29]]},
 {title:"找到你的入场通道",sub:"STAGE 03 / LIGHT SEA",tip:"最后6颗星星！从人流中走到右上角发光的入场通道。",blocks:[[71,65,110,39],[253,63,43,90],[338,132,83,35],[72,222,96,56],[237,238,85,40]],items:[[43,52],[211,111],[322,194],[190,295],[431,277],[432,63]],crowds:[[58,177,229,177,43],[193,209,193,325,31],[327,303,438,303,42]]}
];
export function mapBackground(ctx,s,level,t){
 const a=artistOf(s),m=MAPS[level];P(ctx,level===1?"#f0e4f2":"#e5edf8",0,0,480,360);
 for(let y=0;y<360;y+=24)for(let x=0;x<480;x+=24){P(ctx,(x+y)%48===0?"#ffffff04":"#00000008",x,y,24,24);P(ctx,"#ffffff08",x,y,1,1)}
 P(ctx,"#bcc0d9",0,0,480,16);P(ctx,"#bcc0d9",0,0,15,360);P(ctx,"#bcc0d9",465,0,15,360);P(ctx,"#bcc0d9",0,345,480,15);
 for(const [x,y,w,h] of m.blocks){
  P(ctx,"#0b0c2255",x+5,y+7,w,h);
  if(level===0){P(ctx,"#acc1dd",x,y,w,h);P(ctx,"#d2e6ef",x+3,y+3,w-6,7);for(let i=10;i<w-7;i+=17)P(ctx,"#f5faff",x+i,y+15,10,12);P(ctx,a.color,x+4,y+h-6,w-8,2)}
  if(level===1){P(ctx,"#d4b2cb",x,y,w,h);P(ctx,a.second,x-3,y-7,w+6,16);for(let i=0;i<w;i+=14)P(ctx,a.color,x+i,y-7,7,16);P(ctx,"#e5c4d0",x+5,y+20,w-10,5);P(ctx,"#fff0c9",x+11,y+14,8,8)}
  if(level===2){P(ctx,"#b4b5d1",x,y,w,h);P(ctx,"#dad0e8",x,y,w,6);for(let i=9;i<w-5;i+=18){P(ctx,a.color,x+i,y+12,10,5);P(ctx,"#ede4f6",x+i,y+20,10,4)}}
 }
 ctx.strokeStyle=a.color+"55";ctx.lineWidth=1;ctx.setLineDash([5,8]);ctx.beginPath();ctx.moveTo(35,325);ctx.lineTo(40,184);ctx.lineTo(435,184);ctx.lineTo(440,45);ctx.stroke();ctx.setLineDash([]);
 P(ctx,"#d4e4dd",419,17,42,28);P(ctx,a.color,419,17,42,3);ctx.fillStyle="#6e7c89";ctx.font="bold 9px monospace";ctx.textAlign="center";ctx.fillText("EXIT",440,35);
 if(s.weather==="雨")for(let i=0;i<30;i++){const x=(i*53+t*27)%480,y=(i*37+t*160)%360;P(ctx,"#96c1ee44",x,y,1,5)}
}
export function collectible(ctx,x,y,color,t){const yy=y+Math.sin(t*3+x)*2;P(ctx,"#ffffff88",x-10,yy-10,20,20);star(ctx,x,yy,"#9c75b5",7);star(ctx,x,yy,color,5);P(ctx,"#fff",x,yy-2,2,3)}
export function npc(ctx,x,y,i,t){const colors=["#cd8bae","#8badcc","#b4b988","#a092c5"];P(ctx,"#05091d44",x-7,y+6,15,4);P(ctx,"#a88ead",x-5,y-12,11,10);P(ctx,"#d9b19a",x-3,y-9,7,7);P(ctx,colors[i%4],x-6,y-1,13,10);P(ctx,"#9297b9",x-4,y+8,3,5+Math.sin(t*6)*1);P(ctx,"#9297b9",x+2,y+8,3,5-Math.sin(t*6)*1)}
export function preview(canvas,s,kind="avatar",t=0){const ctx=canvas.getContext("2d");ctx.imageSmoothingEnabled=false;if(kind==="hero"){stage(ctx,s,t);avatar(ctx,s,242,282,3,0);return}if(kind==="strip"){stage(ctx,s,t);return}P(ctx,"#f2edf9",0,0,canvas.width,canvas.height);for(let i=0;i<14;i++)star(ctx,(i*23+5)%canvas.width,(i*39+8)%canvas.height,artistOf(s).second+"55",1);P(ctx,artistOf(s).color+"22",12,canvas.height-25,canvas.width-24,10);avatar(ctx,s,canvas.width/2-2,canvas.height*.65,3.2,0)}
