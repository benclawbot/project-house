import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {projects} from '../dist/catalog.js';
import {artwork} from '../dist/artwork.js';
test('Legomania has one playable Games entry and authentic labeled banner',async()=>{
 const [p,...duplicate]=projects.filter(p=>p.id==='legomania'||p.repo==='https://github.com/benclawbot/legomania');
 assert.equal(duplicate.length,0);assert.equal(p.room,'games');assert.equal(p.site,'https://legomania.benclawbot.chatgpt.site/');
 const a=artwork.legomania;assert.deepEqual([a.width,a.height,a.kind],[1920,640,'banner']);
 const data=await readFile(new URL('../dist/'+a.src,import.meta.url));const ledger=await readFile(new URL('../docs-artwork.tsv',import.meta.url),'utf8');
 const expected=ledger.split('\n').find(s=>s.startsWith('legomania\t')).split('\t').at(-1);
 assert.equal(createHash('sha256').update(data).digest('hex'),expected);
});
