import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {projects} from '../dist/catalog.js';
import {artwork} from '../dist/artwork.js';

const id = 'fir-pass-rally';
const repo = 'https://github.com/benclawbot/rally-world';
const site = 'https://' + id + '.benclawbot.chatgpt.site/';
const read = (path, encoding) => readFile(new URL('../' + path, import.meta.url), encoding);

test('Rally World has exactly one Games entry and both public destinations', async () => {
  const found = projects.filter(p => p.id === id || p.repo === repo || p.site === site);
  assert.equal(found.length, 1);
  const [game] = found;
  assert.deepEqual([game.id, game.room, game.name, game.category, game.repo, game.site],
    [id, 'games', 'Rally World', 'Games, Simulations & Engineering Experiments', repo, site]);
  for (const fact of ['576 km²', '562 road sections', '~428 km', '12 lakes', 'natural shorelines', 'real scene reflections', 'layered scan-based PBR terrain and roads', 'instanced foliage', 'HDR lighting', '11 regions', 'varied terrain elevation', 'two additional road cars', 'BMW M4', 'Ferrari LaFerrari traffic', '313 rounded junctions', 'wider main roads', 'refreshed environments', 'dynamic weather', 'full day/night cycle in one real hour', 'eight WRC-inspired timed stages', 'four rally cars', 'cockpit', 'chase cameras', 'replays of your own runs'])
    assert.ok(game.description.includes(fact));
  const readme = await read('README.md', 'utf8');
  for (const url of [repo, site, 'https://project-house.benclawbot.chatgpt.site/#/games/' + id])
    assert.ok(readme.includes('](' + url + ')'));
});

test('the credited panoramic plate uses the exact photorealistic concept-art hero', async () => {
  const rows = (await read('docs-artwork.tsv', 'utf8')).trimEnd().split('\n')
    .map(row => row.split('\t')).filter(row => row[0] === id);
  assert.equal(rows.length, 1);
  const [, kind, src, w, h, source, checksum] = rows[0];
  assert.deepEqual(artwork[id], {kind, src, width: +w, height: +h});
  assert.equal(src, './assets/covers/game-fir-pass-rally-b05fce0d0289ae99.jpg');
  assert.equal(kind, 'banner');
  assert.equal(source, repo + '/blob/main/docs/hero.jpg');
  assert.deepEqual([+w, +h], [1920, 640]);
  const originalHash = 'b05fce0d0289ae99d66cc3f1f7ffeae53497d8fb101788fe1b24029627195c11';
  const actual = createHash('sha256').update(await read('dist/' + src)).digest('hex');
  assert.equal(checksum, originalHash);
  assert.equal(actual, originalHash);
  const note = await read('docs-game-art.tsv', 'utf8');
  assert.match(note, /game-fir-pass-rally-b05fce0d0289ae99\.jpg[^\n]+photorealistic concept-art hero, not a gameplay screenshot/);
  const css = await read('dist/gallery.css', 'utf8');
  assert.match(css, /\[data-project-id="fir-pass-rally"\] \.gallery-plate\s*\{\s*aspect-ratio: 3 \/ 1;/);
  assert.match(css, /\[data-project-id="fir-pass-rally"\] \.gallery-plate img\s*\{\s*object-fit: cover;\s*object-position: 50% 50%;/);
});
