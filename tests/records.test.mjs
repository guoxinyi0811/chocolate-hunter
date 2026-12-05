import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {validateRecords,mergeRecords,emptyRecords} from '../src/records.mjs';
const brands=JSON.parse(await readFile(new URL('../src/data/catalog.json',import.meta.url)));
const originalIds=JSON.parse(await readFile(new URL('./original-product-ids.json',import.meta.url)));
test('catalog enrichment preserves all existing tasted record IDs',()=>{
 const records={version:1,tried:originalIds,custom:{}};
 assert.deepEqual(validateRecords(records,brands),records);
});
test('brand images are local files with recorded source URLs',async()=>{
 for(const b of brands)if(b.image){
  assert.match(b.image,/^\.\/brands\/[a-z0-9-]+\.(png|jpg|jpeg|webp|gif|svg|ico)$/);
  assert.ok(['http:','https:'].includes(new URL(b.imageSource).protocol));
  assert.ok((await readFile(new URL('../public/'+b.image.slice(2),import.meta.url))).length>0);
 }
});
test('catalog IDs and award provenance are complete and unique',()=>{
 const brandIds=new Set(), productIds=new Set();
 for(const b of brands){assert.ok(!brandIds.has(b.id));brandIds.add(b.id);assert.ok(b.name&&b.region&&b.intro);for(const p of b.products){assert.ok(!productIds.has(p.id));productIds.add(p.id);for(const a of p.awards){assert.ok(['gold','silver','bronze'].includes(a.medal));assert.ok(a.year>=2000);assert.ok(['enter.chocolateawards.com','academyofchocolate.org.uk'].includes(new URL(a.source).hostname))}}}
 assert.ok(brands.length>=50);assert.ok(productIds.size>=60);
});
test('backup round trip preserves tasted and custom products',()=>{
 const b=brands[0], p=b.products[0];const data={version:1,tried:[p.id,'custom-test'],custom:{[b.id]:[{id:'custom-test',name:'桂花',awards:[]}]}};
 assert.deepEqual(validateRecords(JSON.parse(JSON.stringify(data)),brands),data);
});
test('imports merge without losing existing records or duplicating products',()=>{
 const b=brands[0];const a={version:1,tried:['custom-one'],custom:{[b.id]:[{id:'custom-one',name:'One',awards:[]}]}};
 const merged=mergeRecords(a,a);assert.deepEqual(merged,a);assert.deepEqual(mergeRecords(emptyRecords(),a),a);
});
test('malformed backups and unknown IDs cannot overwrite records',()=>{
 for(const bad of [{version:2,tried:[],custom:{}},{version:1,tried:['missing'],custom:{}},{version:1,tried:[],custom:{missing:[]}},{version:1,tried:[],custom:{[brands[0].id]:[{id:'custom-a',name:'',awards:[]}]}}]) assert.throws(()=>validateRecords(bad,brands));
});
