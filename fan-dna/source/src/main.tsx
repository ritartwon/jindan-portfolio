import React,{useRef,useState} from "react";
import {createRoot} from "react-dom/client";
import Quiz from "./page";
import Journey from "./journey/page";
import {validJournal} from "./journey/story";
import "./globals.css";
const quizKey="fan-dna-rita-v1",journeyKey="fan-dna-journey-v1";
function validQuiz(s:any){return s&&Array.isArray(s.answers)&&s.answers.length<=20&&s.answers.every((x:any)=>Number.isInteger(x)&&x>=0&&x<4)&&["home","quiz","result"].includes(s.stage)&&Number.isInteger(s.step)&&s.step>=0&&s.step<20&&["不限","男性","女性"].includes(s.gender)&&Array.isArray(s.types)&&s.types.every((x:any)=>["偶像","歌手","演员","乐队"].includes(x))&&["不限","热门","宝藏"].includes(s.popularity)&&(s.stage!=="result"||s.answers.length===20)}
function SaveTools(){
 const input=useRef<HTMLInputElement>(null),[message,setMessage]=useState("");
 function exportSave(){try{const payload={format:"fan-dna-save",version:1,quiz:JSON.parse(localStorage.getItem(quizKey)||"null"),journey:JSON.parse(localStorage.getItem(journeyKey)||"null")};const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="FAN-DNA-存档.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);setMessage("已导出。将文件发送到另一台设备，在本网站导入即可续玩。")}catch{setMessage("浏览器暂时无法读取存档。")}}
 async function importSave(e:React.ChangeEvent<HTMLInputElement>){const file=e.target.files?.[0];if(!file)return;try{if(file.size>100000)throw Error();const data=JSON.parse(await file.text());if(data.format!=="fan-dna-save"||data.version!==1||(data.quiz!==null&&!validQuiz(data.quiz))||(data.journey!==null&&!validJournal(data.journey.state)))throw Error();if(!confirm("导入会替换当前浏览器中的测试进度和人生档案，建议先导出备份。继续吗？"))return;if(data.quiz!==null)localStorage.setItem(quizKey,JSON.stringify(data.quiz));if(data.journey!==null)localStorage.setItem(journeyKey,JSON.stringify({...data.journey,dirty:false,base:0}));location.reload()}catch{setMessage("无法导入：请选择本站导出的有效存档文件。")}finally{e.target.value=""}}
 return <aside className="portable-save"><div><b>存档与设备切换</b><p>进度保存在此浏览器。电脑与手机之间请导出、传送并导入存档。</p>{message&&<p role="status">{message}</p>}</div><button onClick={exportSave}>导出存档</button><button onClick={()=>input.current?.click()}>导入存档</button><input ref={input} type="file" accept=".json,application/json" hidden onChange={importSave}/></aside>
}
const isJourney=location.pathname.includes("/journey");
createRoot(document.getElementById("root")!).render(<><SaveTools/>{isJourney?<Journey/>:<Quiz/>}</>);
