import {readFile,writeFile} from 'node:fs/promises';
const index=await(await fetch('https://chof.nl/awards/academy-of-chocolate')).text();
const urls=[...new Set([...index.matchAll(/href=["'](https:\/\/academyofchocolate.org.uk\/awards\/20\d\d\/)["']/g)].map(m=>m[1]))];
let manifest=JSON.parse(await readFile('.research/award-pages.json','utf8'));
for(const url of urls){const year=Number(url.match(/20\d\d/)[0]);if(year<2018||manifest.some(x=>x.url===url))continue;const res=await fetch(url,{signal:AbortSignal.timeout(25000)});if(!res.ok)continue;const file='.research/aoc-'+year+'.html';await writeFile(file,await res.text());manifest.push({url,year,file,kind:'aoc',competition:'AoC'});}
await writeFile('.research/award-pages.json',JSON.stringify(manifest,null,2));console.log('AoC years',manifest.filter(m=>m.kind==='aoc').map(m=>m.year));
for(const p of manifest.filter(x=>x.year<2023&&x.kind==='ica')){const h=await readFile(p.file,'utf8');console.log(p.year,p.url,h.match(/<title>(.*?)<\/title>/)?.[1],h.match(/.{0,100}Soma.{0,200}/i)?.[0]);}
