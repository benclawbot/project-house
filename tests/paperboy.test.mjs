import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {projects} from '../dist/catalog.js';
import {artwork} from '../dist/artwork.js';

test('PaperBoy has a single knowledge-gallery entry with public destinations and credited editorial artwork',async () => {
 const id='paperboy',repo='https://github.com/benclawbot/PaperBoy';
 const matches=projects.filter(p=>p.id===id || p.name==='PaperBoy' || p.repo?.toLowerCase()===repo.toLowerCase());
 assert.equal(matches.length,1);
 const [entry]=matches;
 assert.deepEqual([entry.room,entry.category,entry.repo,entry.site],['research','Productivity, Work & Knowledge',repo,'https://nocturne-news.benclawbot.chatgpt.site/']);
 const ledger=(await readFile(new URL('../docs-artwork.tsv',import.meta.url),'utf8')).trimEnd().split('\n').map(x=>x.split('\t')).filter(x=>x[0]===id);
 assert.equal(ledger.length,1);
 const [,kind,src,w,h,source,hash]=ledger[0];
 assert.equal(source,repo+'/blob/main/docs/images/project-house-research-hero.webp');
 assert.deepEqual(artwork[id],{kind,src,width:+w,height:+h});
 assert.deepEqual([kind,+w,+h],['banner',1200,675]);
 const bytes=await readFile(new URL('../dist/'+src,import.meta.url));
 assert.equal(bytes.toString('ascii',8,12),'WEBP');
 assert.equal(createHash('sha256').update(bytes).digest('hex'),hash);
});
