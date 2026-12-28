import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {projects} from '../dist/catalog.js';
import {artwork} from '../dist/artwork.js';
const id='caruggi-downhill',repo='https://github.com/benclawbot/'+id,site='https://'+id+'.benclawbot.chatgpt.site/';
test('the six-course World Tour has one game-room entry, permanent link and both public destinations',async()=>{
 const [item,...rest]=projects.filter(p=>p.id===id);assert.ok(item);assert.equal(rest.length,0);
 assert.deepEqual([item.name,item.room,item.category,item.repo,item.site],['Caruggi Downhill','games','Games, Simulations & Engineering Experiments',repo,site]);
 assert.match(item.description,/V7 Eroded Mountains/);assert.match(item.description,/six first-person descents/);assert.match(item.description,/Alpine Ridge/);assert.match(item.description,/Cedar Basin/);assert.match(item.description,/Gravity DH or Enduro/);assert.match(item.description,/2\.2 km/);assert.match(item.description,/279 m/);assert.match(item.description,/14 sectors/);
 const readme=await readFile(new URL('../README.md',import.meta.url),'utf8');
 assert.ok(readme.includes('#/games/'+id));assert.ok(readme.includes(repo));assert.ok(readme.includes(site));
});
test('the game cover is landscape, stored locally and matches a credited project-owned source',async()=>{
 const rows=(await readFile(new URL('../docs-artwork.tsv',import.meta.url),'utf8')).trimEnd().split('\n').map(s=>s.split('\t')).filter(r=>r[0]===id);
 assert.equal(rows.length,1);const [,kind,src,w,h,source,sha256]=rows[0];
 assert.deepEqual(artwork[id],{src,width:+w,height:+h,kind});assert.ok(['banner','editorial'].includes(kind));assert.ok(src.startsWith('./assets/covers/'));
 assert.ok(+w>=1200&&Math.abs(+w/+h-16/9)<.012);assert.ok(source.startsWith(repo+'/blob/'));
 const bytes=await readFile(new URL('../dist/'+src,import.meta.url));assert.equal(bytes.toString('ascii',8,12),'WEBP');
 assert.equal(createHash('sha256').update(bytes).digest('hex'),sha256);assert.equal(sha256,'1208a10dc5c457dd20dfd3cb802a2365a3a3c9241c10594254401dea9dd1e454');assert.deepEqual([+w,+h],[1920,1080]);
});
