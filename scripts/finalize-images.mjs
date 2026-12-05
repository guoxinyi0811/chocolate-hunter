import {readFile,writeFile} from 'node:fs/promises';
const brands=JSON.parse(await readFile('src/data/catalog.json','utf8'));
const replacements={
 'choc-oh-toronto':'https://supportontariomade.ca/ajax/thumb/?sizex=800&file=6849858888fe3.jpg',
 'finnia':'https://supportontariomade.ca/ajax/thumb/?sizex=800&file=import-15941.png',
 'cacao-life':'https://static.wixstatic.com/media/d65a39_6c49369eb36343c28240d67833510262~mv2.png/v1/fill/w_246,h_72,al_c,q_85,usm_0.66_1.00_0.01,enc_avif,quality_auto/Caco%20Life.png',
 'purdys':'https://www.purdys.com/media/logo/stores/1/purdys-chocolatier-logo.png'
};
for(const [id,url] of Object.entries(replacements)){try{const r=await fetch(url,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error(r.status);const content=r.headers.get('content-type');if(!content.startsWith('image/'))throw Error(content);const ext=content.includes('png')?'png':content.includes('webp')?'webp':'jpg';const path='brands/'+id+'.'+ext;await writeFile('public/'+path,Buffer.from(await r.arrayBuffer()));const b=brands.find(b=>b.id===id);b.image='./'+path;b.imageSource=url;console.log('Fixed',id)}catch(e){console.log(id,e.message)}}
await writeFile('src/data/catalog.json',JSON.stringify(brands,null,2));
await writeFile('.research/contact.html',`<html><head><style>body{font:13px Arial;margin:20px}.grid{display:grid;grid-template-columns:repeat(7,1fr);gap:12px}.item{border:1px solid #ddd;padding:8px}.frame{height:76px;display:flex;align-items:center;justify-content:center;background:#ddd}.frame img{max-height:70px;max-width:100%}p{margin:8px 0;overflow-wrap:anywhere}</style></head><body><div class="grid">${brands.map(b=>`<div class="item"><div class="frame"><img src="/${b.image?.slice(2)}"></div><p>${b.id}</p></div>`).join('')}</div></body></html>`);
