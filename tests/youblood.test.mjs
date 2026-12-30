import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {projects} from '../dist/catalog.js'
import {artwork} from '../dist/artwork.js'
test('YouBlood links to its public player and fork from a unique Creative entry',async()=>{
 const entries=projects.filter(x=>x.id==='youblood'||x.name==='YouBlood'||x.repo==='https://github.com/benclawbot/YouBlood')
 assert.equal(entries.length,1)
 const [entry]=entries
 assert.equal(entry.room,'creative')
 assert.equal(entry.site,'https://youblood.benclawbot.chatgpt.site/')
 assert.equal(entry.repo,'https://github.com/benclawbot/YouBlood')
 const a=artwork[entry.id]
 const image=await readFile(new URL('../dist/'+a.src,import.meta.url))
 const hash=createHash('sha256').update(image).digest('hex')
 const credits=await readFile(new URL('../docs-artwork.tsv',import.meta.url),'utf8')
 const line=credits.split('\n').filter(x=>x.startsWith('youblood\t'))
 assert.deepEqual(line,[['youblood',a.kind,a.src,a.width,a.height,entry.repo+'/blob/main/dist/art/hero.webp',hash].join('\t')])
})
