import {readFile,writeFile,mkdir} from 'node:fs/promises';
const brands=JSON.parse(await readFile('src/data/catalog.json','utf8'));
const websites=JSON.parse(await readFile('scripts/brand-websites.json','utf8'));
await mkdir('public/brands',{recursive:true});await mkdir('.research/brands',{recursive:true});
const decode=s=>s.replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"');
const attrs=s=>Object.fromEntries([...s.matchAll(/([\w:-]+)\s*=\s*["']([^"']*)["']/g)].map(m=>[m[1],decode(m[2])]));
const report=[];
async function process(b){try{
 if(b.image){report.push({id:b.id,status:'preserved reviewed image'});return}
 if(b.id==='wild-sweets'){report.push({id:b.id,error:'official domain now displays a different brand'});return}
 const website=(websites[b.id]||b.website)?.replace(/^http:/,'https:');if(!website){report.push({id:b.id,error:'missing website'});return}
 const response=await fetch(website,{signal:AbortSignal.timeout(22000)});if(!response.ok)throw Error('HTTP '+response.status);const html=await response.text();
 await writeFile('.research/brands/'+b.id+'.html',html);b.website=response.url;
 const imgs=[...html.matchAll(/<img\b[^>]*>/gi)].map(m=>attrs(m[0]));
 const candidates=imgs.filter(i=>/logo/i.test([i.src,i.alt,i.class,i.itemprop,i['data-src']].join(' '))).filter(i=>!/organic|haccp|certification|square.ico/i.test([i.src,i.alt].join(' '))).map(i=>({url:i.src||i['data-src'],kind:'logo'}));
 if(b.id==='chaleur-b')candidates.sort((a,b)=>Number(/ChaleurB/.test(b.url))-Number(/ChaleurB/.test(a.url)));
 const meta=[...html.matchAll(/<meta\b[^>]*>/gi)].map(m=>attrs(m[0]));const og=meta.find(m=>m.property==='og:image'||m.name==='og:image');if(og)candidates.push({url:og.content,kind:'photo'});
 const icons=[...html.matchAll(/<link\b[^>]*>/gi)].map(m=>attrs(m[0])).filter(m=>/icon/.test(m.rel||''));for(const i of icons)candidates.push({url:i.href,kind:'logo'});
 await writeFile('.research/brands/'+b.id+'.json',JSON.stringify({title:html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1],website:b.website,candidates},null,2));
 for(const c of candidates){if(!c.url||/data:|placeholder|shopify-pay|paypal|visa|mastercard|square.ico/i.test(c.url))continue;try{
 const url=new URL(c.url,b.website);const r=await fetch(url,{signal:AbortSignal.timeout(20000)});const type=r.headers.get('content-type')||'';if(!r.ok||!type.startsWith('image/'))continue;
 const buffer=Buffer.from(await r.arrayBuffer());if(buffer.length>5000000||buffer.length<100)continue;if(type.includes('svg')&&/<script|<foreignObject|onload\s*=/i.test(buffer.toString()))continue;const ext=type.includes('svg')?'svg':type.includes('png')?'png':type.includes('webp')?'webp':type.includes('gif')?'gif':type.includes('icon')?'ico':'jpg';
 const path='brands/'+b.id+'.'+ext;await writeFile('public/'+path,buffer);b.image='./'+path;b.imageSource=url.href;report.push({id:b.id,path,source:url.href,kind:c.kind,bytes:buffer.length});return;
 }catch{}}
 report.push({id:b.id,error:'no downloadable raster image'});
 }catch(e){report.push({id:b.id,error:e.message})}}
for(let i=0;i<brands.length;i+=5){await Promise.all(brands.slice(i,i+5).map(process));console.log('Images processed',Math.min(i+5,brands.length));}
await writeFile('src/data/catalog.json',JSON.stringify(brands,null,2));await writeFile('.research/images-report.json',JSON.stringify(report,null,2));console.log(report.filter(x=>x.error));console.log('Downloaded',report.filter(x=>!x.error).length);
