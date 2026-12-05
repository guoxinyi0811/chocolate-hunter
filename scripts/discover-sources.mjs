import {mkdir,writeFile} from 'node:fs/promises';
await mkdir('.research',{recursive:true});
for(const [key,url] of [['ica','https://enter.chocolateawards.com/competition-winners/'],['exhibitors','https://www.thewinterchocolateshow.com/exhibitors'],['aoc','https://academyofchocolate.org.uk/']]){
 const html=await(await fetch(url)).text();await writeFile('.research/'+key+'.html',html);
 const links=[...html.matchAll(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/g)].map(m=>({url:m[1],text:m[2].replace(/<[^>]*>/g,'').trim()}));
 await writeFile('.research/'+key+'.json',JSON.stringify(links,null,2));
 console.log(key,links.filter(x=>key==='exhibitors'||/winner|result|202[0-6]/i.test(x.url+' '+x.text)));
}
