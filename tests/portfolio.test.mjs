import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { projects } from '../dist/catalog.js';
import { artwork } from '../dist/artwork.js';
import { wirePress } from '../dist/press.js';

test('featured game routes have verified destinations and locally credited art', async () => {
  const credits = (await readFile(new URL('../docs-artwork.tsv', import.meta.url), 'utf8'))
    .trimEnd().split('\n').map(row => row.split('\t'));
  for (const id of ['night-courier', 'rift-rush', 'blackglass-white-silt', 'riftboard-chess', 'long-range-fpv']) {
    const games = projects.filter(item => item.id === id);
    assert.equal(games.length, 1);
    assert.equal(games[0].room, 'games');
    assert.equal(games[0].repo, 'https://github.com/benclawbot/' + id);
    assert.equal(new URL(games[0].site).href, 'https://' + id + '.benclawbot.chatgpt.site/');
    const rows = credits.filter(row => row[0] === id);
    assert.equal(rows.length, 1);
    const [, kind, src, width, height, source, hash] = rows[0];
    assert.deepEqual(artwork[id], {kind, src, width: +width, height: +height});
    assert.ok(source.startsWith(games[0].repo + '/blob/main/'));
    const bytes = await readFile(new URL('../dist/' + src, import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), hash);
  }
  assert.ok(!projects.some(item => item.id === 'blackglass-fps' || item.repo?.endsWith('/blackglass-fps')));
});

// A synthetic phone layout. Count actual calls into the geometry/style APIs,
// not wall time, which depends on the JS runtime and the test machine.
function mount(t, observe = true) {
  const events = () => {
    const handlers = new Map();
    return {
      addEventListener(type, fn) { handlers.set(type, fn); },
      removeEventListener(type) { handlers.delete(type); },
      fire(type, extra) { handlers.get(type)?.({type, ...extra}); }
    };
  };
  let queued = null, update, mutate;
  const watched = new Set(), media = {...events(), matches: false};
  class IO {
    constructor(fn) { update = fn; }
    observe(frame) { watched.add(frame); }
    unobserve(frame) { watched.delete(frame); }
    disconnect() { watched.clear(); }
  }
  class MO {
    constructor(fn) { mutate = fn; }
    observe() {}
    disconnect() {}
  }
  const win = {...events(), scrollY: 0, innerWidth: 390, innerHeight: 844, matchMedia: () => media,
    IntersectionObserver: observe ? IO : null, MutationObserver: MO};
  const globals = {window:win, MutationObserver:MO, requestAnimationFrame(fn) {queued=fn; return 1;},
    cancelAnimationFrame() { queued=null; }};
  for (const [name, value] of Object.entries(globals)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, name);
    globalThis[name] = value;
    t.after(() => { if (previous) Object.defineProperty(globalThis, name, previous); else delete globalThis[name]; });
  }
  let reads = 0, styles = 0, scans = 0;
  const frames = projects.map((_, i) => {
    const card = {dataset:{}, hidden:false, removeAttribute() {delete this.dataset.spotlit;}};
    const style = {
      getPropertyValue() { styles++; return this.progress; },
      setProperty(key, v) { this.progress=v; },
      removeProperty() { delete this.progress; }
    };
    return {card, style, closest: () => card, getBoundingClientRect() {
      reads++;
      const top = 20 + i * 300 - win.scrollY;
      return {top, bottom: top + 180, left:10, right:380, width:370, height:180};
    }};
  });
  const root = {...events(), querySelectorAll() {scans++;return frames;}};
  const stop = wirePress(root, '[data-print-frame]');
  const tick = () => {
    reads=styles=0;
    const fn = queued;
    queued=null;
    fn?.();
    return {reads, styles, scans};
  };
  tick();
  return {frames, root, win, watched, media, stop, tick,
    intersect(indexes, isIntersecting=true) {
      update(indexes.map(i=>({target:frames[i], isIntersecting})));
    },
    filter() { mutate([{type:'attributes'}]); }};
}

test('long gallery limits reads to nearby plates; hidden, removed and reduced-motion states clear old styles', t => {
  const r=mount(t);
  assert.equal(r.watched.size, projects.length);
  r.intersect([0,1,2,3]);
  assert.deepEqual(r.tick(), {reads:4,styles:3,scans:1});
  assert.equal(r.frames[1].card.dataset.spotlit, 'true');
  r.root.fire('focusin', {target:r.frames[0]});
  r.tick();
  assert.equal(r.frames[0].card.dataset.spotlit, 'true');
  r.win.scrollY=35;
  r.win.fire('scroll');
  r.tick();
  assert.equal(r.frames[1].card.dataset.spotlit, 'true');
  r.frames[1].card.hidden=true;
  r.filter();
  assert.equal(r.tick().reads, 3);
  assert.ok(!r.watched.has(r.frames[1]));
  assert.equal(r.frames[1].style.progress, undefined);
  r.frames[1].card.hidden=false;
  r.filter();
  r.tick();
  assert.ok(r.watched.has(r.frames[1]));
  r.win.scrollY=30000;
  r.intersect([0,1,2,3],false);
  r.root.fire('focusin', {target:r.frames[102]});
  assert.equal(r.tick().reads, 1);
  assert.equal(r.frames[102].card.dataset.spotlit, 'true');
  r.intersect([99,100,101,102,103]);
  r.media.matches=true;
  r.media.fire('change');
  assert.equal(r.tick().styles, 0);
  assert.ok(r.frames.every(f=>f.style.progress===undefined));
  r.stop();
  assert.equal(r.watched.size,0);
  r.intersect([101]);
  r.win.fire('scroll');
  assert.equal(r.tick().reads,0);
});

test('observer fallback ignores filtered cards and cleans up after navigation', t => {
  const r=mount(t,false);
  r.frames.forEach((f,i) => f.card.hidden=i>2);
  r.root.fire('input');
  assert.equal(r.tick().reads,3);
  assert.equal(r.frames[1].card.dataset.spotlit,'true');
  r.stop();
  assert.ok(r.frames.every(f=>!f.card.dataset.spotlit && f.style.progress===undefined));
});
