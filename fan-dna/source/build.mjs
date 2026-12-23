import {build} from "esbuild";
import {mkdir,copyFile,writeFile} from "node:fs/promises";
await mkdir("public/journey",{recursive:true});
await build({entryPoints:["src/main.tsx"],bundle:true,external:["/jindan-portfolio/*"],minify:true,format:"esm",jsx:"automatic",outdir:"public/assets",define:{"process.env.NODE_ENV":'"production"'}});
const html='<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>FAN DNA · 追星基因研究所</title><meta name="description" content="追星DNA人格测试、原创精灵、全球艺人推荐与八年平行追星人生"/><link rel="icon" href="/jindan-portfolio/fan-dna/favicon.svg"/><link rel="stylesheet" href="/jindan-portfolio/fan-dna/assets/main.css"/></head><body><div id="root"></div><script type="module" src="/jindan-portfolio/fan-dna/assets/main.js"></script></body></html>';
await writeFile("public/index.html",html);await writeFile("public/journey/index.html",html);
