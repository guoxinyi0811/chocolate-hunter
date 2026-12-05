import {readFile,writeFile,mkdir} from 'node:fs/promises';
await mkdir('.research',{recursive:true});
const links=html=>[...html.matchAll(/href=["']([^"']+)["']/g)].map(m=>m[1]);
let url='https://enter.chocolateawards.com/competition-winners/';const urls=new Set();
while(url){const html=await(await fetch(url)).text();links(html).filter(u=>/winners\/$/.test(u)&&/world-final|canadian|americas/.test(u)&&!/latin-america/.test(u)).forEach(u=>urls.add(u));url=html.match(/data-next-page="([^"]+)"/)?.[1];}
// Canadian 2025 is absent from the main index's filtered stream.
urls.add('https://enter.chocolateawards.com/competitions/canadian/canadian-craft-chocolatier-competition-2025-winners/');
const manifest=[];
for(const url of urls){const year=Number(url.match(/20\d\d/)?.[0]);if(!year||year<2018)continue;const res=await fetch(url);if(!res.ok){console.log('FAIL',res.status,url);continue}const html=await res.text();const file='.research/ica-'+url.split('/').at(-2)+'.html';await writeFile(file,html);manifest.push({url,year,file,kind:'ica',competition:/world-final/.test(url)?'ICA · World':/canadian/.test(url)?'ICA · Canada':'ICA · Americas'});}
const aocHtml=await(await fetch('https://academyofchocolate.org.uk/awards/2026/')).text();
const aocUrls=new Set(links(aocHtml).filter(u=>/\/awards\/20\d\d\//.test(u)));
console.log('AOC links', [...aocUrls]);
for(const url of aocUrls){const year=Number(url.match(/20\d\d/)?.[0]);if(year<2018)continue;const res=await fetch(url);if(!res.ok)continue;const file='.research/aoc-'+year+'.html';await writeFile(file,await res.text());manifest.push({url,year,file,kind:'aoc',competition:'AoC'});}
await writeFile('.research/award-pages.json',JSON.stringify(manifest,null,2));console.log('Downloaded',manifest.length,'official award pages');
console.log(manifest.map(m=>m.year+' '+m.competition));
