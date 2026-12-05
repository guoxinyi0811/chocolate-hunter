import {readFile,writeFile} from 'node:fs/promises';
const brands=JSON.parse(await readFile('src/data/catalog.json','utf8'));
const manifest=JSON.parse(await readFile('.research/award-pages.json','utf8'));
export const decode=s=>s.replace(/<[^>]*>/g,' ').replace(/&nbsp;|&#160;/g,' ').replace(/&#8217;|&rsquo;/g,'’').replace(/&#8211;|&ndash;/g,'–').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#8216;/g,'‘').replace(/&#8230;/g,'…').replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(+n)).replace(/\s+/g,' ').trim();
const norm=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const slug=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const aliases={'hummingbirdchocolatemaker':'hummingbird','hummingbirdchocolate':'hummingbird','kasamachocolate':'kasama','desbarreschocolate':'desbarres','chachalate':'chachalate-chocolate','spiceislecraftchocolate':'spice-isle','blackjaguarchocolate':'black-jaguar','cocoarocraftchocolate':'cocoaro','schokichocolatenelsonschocofellar':'schoki','somachocolate':'soma-chocolatemaker','soma':'soma-chocolatemaker','sirenechocolate':'sirene','evertidechocolatemaker':'evertide','finniachocolate':'finnia','dwnchocolate':'dwn','jacekchocolatecouture':'jacek','wildsweetsbydominiqueandcindydubychocolatiers':'wild-sweets','wildsweetsbydominiqueandcindyduby':'wild-sweets','wildsweetsbydominiquecindyduby':'wild-sweets','chocolatierconstancepopp':'constance-popp','thechocolatelabcalgary':'the-chocolate-lab','livinglotuschocolate':'living-lotus','centreandmainchocolateco':'centre-main','chocolatdicitte':'chocolat-dicitte','chocodelea':'choco-de-lea','schokichocolate':'schoki','beta5chocolates':'beta5','camiloschocolate':'camilo-s','chaleurbchocolat':'chaleur-b','theorganichousechocolate':'the-organic-house'};
Object.assign(aliases,{qantuchocolate:'qantu',qantucacaoetchocolat:'qantu',desbarreschocolateltd:'desbarres',thechocolatelabinc:'the-chocolate-lab',camiloschocolateinc:'camilo-s',avanaachocolat:'avanaa'});
const matchBrand=name=>brands.find(b=>norm(b.name)===norm(name)||b.id===aliases[norm(name)]);
const unknown=new Map(),audit=[];let added=0;
function add(brandName,product,medal,page,category,website){const b=matchBrand(brandName);if(!b){unknown.set(brandName,(unknown.get(brandName)||0)+1);return}product=product.replace(/\s*\(\*+\)\s*$/,'').trim();if(!product)return;
 const id=b.id+'--'+slug(product);let p=b.products.find(p=>norm(p.name)===norm(product)||p.id===id);if(!p){p={id,name:product,awards:[]};b.products.push(p)}
 if(website&&!b.website&&/^https?:/.test(website))b.website=website;
 if(!p.awards.some(a=>a.competition===page.competition&&a.year===page.year&&a.medal===medal)){p.awards.push({competition:page.competition,year:page.year,medal,source:page.url});added++}
 audit.push({brandId:b.id,productId:p.id,source:page.url,year:page.year,medal,category,sourceProduct:product});
}
for(const page of manifest){const html=await readFile(page.file,'utf8');if(page.kind==='ica'){
 if(/<title>Home -/.test(html))continue;
 for(const m of html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)){
 const text=decode(m[1]);const row=text.match(/^(Gold|Silver|Bronze)\s*:\s*(.*?)\s*\(Canada\)\s*[–-]\s*(.*?)(?:\s*\(\s*[0-9.]+\s*\))?(?:\s*\(\*+\))?$/);if(!row)continue;
 const [,medal,name,product]=row;add(name,product,medal.toLowerCase(),page,'',m[1].match(/href=["']([^"']+)["']/)?.[1]);
 }}else{
 for(const row of html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)){const cells=[...row[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(m=>decode(m[1]));if(cells.length!==5||/brand experience|packaging|student/i.test(cells[0]))continue;const medal=cells[2].toLowerCase();if(!['gold','silver','bronze'].includes(medal))continue;add(cells[3],cells[4],medal,page,cells[0]+' / '+cells[1]);}
 }}
for(const b of brands)for(const p of b.products)p.awards.sort((a,b)=>b.year-a.year||a.competition.localeCompare(b.competition));
await writeFile('src/data/catalog.json',JSON.stringify(brands,null,2));
await writeFile('.research/award-audit.json',JSON.stringify(audit,null,2));
await writeFile('.research/unmatched-brands.json',JSON.stringify([...unknown].sort((a,b)=>b[1]-a[1]),null,2));
console.log({added,products:brands.reduce((n,b)=>n+b.products.length,0),awards:brands.reduce((n,b)=>n+b.products.reduce((n,p)=>n+p.awards.length,0),0)});
console.log('Canadian unmatched', [...unknown].filter(([s])=>/soma|siren|wild|choc|qantu|humming|barre|simonn|cacao|finnia|palette|mellis|lab|monde|beta|purdys/i.test(s)).slice(0,100));
