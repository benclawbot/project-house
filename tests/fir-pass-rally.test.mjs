import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {projects} from '../dist/catalog.js';
import {artwork} from '../dist/artwork.js';

const id = 'fir-pass-rally';
const repo = 'https://github.com/benclawbot/' + id;
const site = 'https://' + id + '.benclawbot.chatgpt.site/';
const read = (path, encoding) => readFile(new URL('../' + path, import.meta.url), encoding);

test('Fir Pass Rally has exactly one Games entry and both public destinations', async () => {
  const found = projects.filter(p => p.id === id || p.repo === repo || p.site === site);
  assert.equal(found.length, 1);
  const [game] = found;
  assert.deepEqual([game.id, game.room, game.name, game.category, game.repo, game.site],
    [id, 'games', 'Fir Pass Rally', 'Games, Simulations & Engineering Experiments', repo, site]);
  for (const fact of ['eight stages', 'four rally cars', 'cockpit', 'adjustable chase', 'replays of your own runs'])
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
  assert.equal(src, './assets/covers/game-fir-pass-rally-96202c07cb899ea9.jpg');
  assert.equal(kind, 'banner');
  assert.equal(source, repo + '/blob/main/docs/hero.jpg');
  assert.deepEqual([+w, +h], [1920, 640]);
  const originalHash = '96202c07cb899ea90c5715e9d4a24b67cbdbc36f02d6455849565dca218bf5b1';
  const actual = createHash('sha256').update(await read('dist/' + src)).digest('hex');
  assert.equal(checksum, originalHash);
  assert.equal(actual, originalHash);
  const note = await read('docs-game-art.tsv', 'utf8');
  assert.match(note, /game-fir-pass-rally-96202c07cb899ea9\.jpg[^\n]+photorealistic concept-art hero, not a gameplay screenshot/);
  const css = await read('dist/gallery.css', 'utf8');
  assert.match(css, /\[data-project-id="fir-pass-rally"\] \.gallery-plate\s*\{\s*aspect-ratio: 3 \/ 1;/);
  assert.match(css, /\[data-project-id="fir-pass-rally"\] \.gallery-plate img\s*\{\s*object-fit: cover;\s*object-position: 50% 50%;/);
});
