import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {projects} from '../dist/catalog.js';
import {artwork} from '../dist/artwork.js';

test('Infinite Canvas has one Creative listing with two verified destinations and credited, local artwork', async () => {
  const id = 'infinite-canvas';
  const entries = projects.filter(project => project.id === id);
  assert.equal(entries.length, 1);
  const {name, room, category, site, repo} = entries[0];
  assert.deepEqual([name, room, category], ['Infinite Canvas','creative','Desktop, Media & Creative Tools']);
  assert.equal(new URL(site).href, 'https://infinite-canvas.benclawbot.chatgpt.site/');
  assert.equal(repo, 'https://github.com/benclawbot/infinite-canvas');
  const rows = (await readFile(new URL('../docs-artwork.tsv', import.meta.url), 'utf8')).trim().split('\n')
    .map(line => line.split('\t')).filter(row => row[0] === id);
  assert.equal(rows.length, 1);
  const [, kind, src, width, height, source, sha256] = rows[0];
  assert.deepEqual(artwork[id], {kind, src, width: +width, height: +height});
  assert.equal(kind, 'banner');
  assert.ok(source.startsWith(repo + '/blob/'));
  const bytes = await readFile(new URL('../dist/' + src, import.meta.url));
  assert.ok(bytes.length > 1000);
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
  assert.equal(createHash('sha256').update(bytes).digest('hex'), sha256);
});
