import {readFile,writeFile,mkdir} from 'node:fs/promises';
const text=await readFile('C:/Users/15617/.codex/attachments/88959885-ae38-4539-b444-7dbe3c80ff6d/已粘贴的文本.txt','utf8');
const section=text.split('# **03｜')[0];
const slug=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const regions={'安省':'Ontario','魁北克':'Québec','BC':'British Columbia','新斯科舍':'Nova Scotia','加拿大':'Canada','BC／秘鲁':'British Columbia'};
const brands=[];
for(const line of section.split('\n')){
 if(!line.startsWith('|')||!/[🟢🔵]/u.test(line))continue;
 const cells=line.split('|').slice(1,-1).map(s=>s.replace(/[🟢🔵*]/gu,'').trim());
 const [name]=cells;if(['ChocoMe','Coppeneur'].includes(name))continue;
 const region=cells.length===3?'Toronto / GTA':(regions[cells[1]]||cells[1]);const intro=cells[cells.length-2];
 let type=section.slice(0,section.indexOf(line)).includes('Bonbon、Truffle')||/Bonbon|甘纳许|Praline|松露|焦糖夹心|夹心/.test(intro)?'Bonbon':'Bean-to-Bar';
 if(['SOMA Chocolatemaker','DWN','État de choc','Allo Simonne'].includes(name))type='Chocolate maker';
 brands.push({id:slug(name),name,region,type,intro,products:[]});
}
const aliases={'Hummingbird Chocolate Maker':'Hummingbird','Kasama Chocolate':'Kasama','DesBarres Chocolate':'DesBarres','Chachalate':'Chachalate Chocolate','Spice Isle Craft Chocolate':'Spice Isle','Black Jaguar Chocolate':'Black Jaguar','Etat de Choc':'État de choc','Cocoaro Craft Chocolate':'Cocoaro','Schoki Chocolate & Nelson’s Chocofellar':'Schoki'};
const decode=s=>s.replace(/<[^>]*>/g,'').replace(/&nbsp;|&#160;/g,' ').replace(/&#8217;|&rsquo;/g,'’').replace(/&#8211;|&ndash;/g,'–').replace(/&amp;/g,'&').replace(/&#8216;/g,'‘').replace(/&#8230;/g,'…').replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(+n)).trim();
for(const [competition,url] of [['ICA · Canada','https://enter.chocolateawards.com/competitions/canadian/canadian-bean-to-bar-and-craft-chocolatier-competition-2026-winners/'],['ICA · World','https://enter.chocolateawards.com/competitions/world-final-competitions/world-final-2026-winners/']]){
 const res=await fetch(url);if(!res.ok)throw Error(res.status);const html=await res.text();
 for(const match of html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)){
  const m=decode(match[1]).match(/^(Gold|Silver|Bronze):\s*(.*?)\s*\(Canada\)\s*[–-]\s*(.*?)\s*\([0-9.]+\)/);if(!m)continue;
  const [,medal,raw,product]=m;const b=brands.find(b=>b.name===(aliases[raw.trim()]||raw.trim()));if(!b)continue;
  const link=match[1].match(/href=["']([^"']+)["']/);if(link)b.website=decode(link[1]);
  const id=b.id+'--'+slug(product);let p=b.products.find(p=>p.id===id);if(!p){p={id,name:product,awards:[]};b.products.push(p)}
  if(!p.awards.some(a=>a.competition===competition&&a.medal===medal.toLowerCase()))p.awards.push({competition,year:2026,medal:medal.toLowerCase(),source:url});
 }
}
const steven=brands.find(b=>b.id==='steven-tran-chocolatier-patissier');
['黑芝麻','黑加仑伯爵茶','椰子柚子','越南咖啡'].forEach((name,i)=>steven.products.push({id:steven.id+'--flavour-'+i,name,awards:[]}));
await mkdir('src/data',{recursive:true});await writeFile('src/data/catalog.json',JSON.stringify(brands,null,2));
console.log(brands.length,'brands',brands.reduce((n,b)=>n+b.products.length,0),'products');
