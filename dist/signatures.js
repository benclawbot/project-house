// Register each little motion study in the original cover's coordinate system.
// The SVG shares the image's glide and never replaces the art or adds a link.
function draw(parent, tag, attrs) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  parent.append(node);
  return node;
}

function beat(parent, tag, name, attrs, delay = 0) {
  const part = draw(parent, tag, { class: 'signature-motion signature-' + name, ...attrs });
  if (delay) part.style.setProperty('--sig-delay', delay + 'ms');
}

function tray(svg) {
  // Ripples in the developer to the left of the print. Keep the photo clear.
  const bath = draw(svg, 'g', { transform: 'translate(235 229) rotate(-16)', stroke: '#ffdf8e' });
  for (const delay of [0, 430]) {
    beat(bath, 'ellipse', 'ripple', {
      rx: 69, ry: 24, 'stroke-width': 3.8, 'stroke-dasharray': '72 9 31 18 45 5 88 10'
    }, delay);
  }
  beat(svg, 'path', 'glint', {
    d: 'M475 110 Q503 109 525 121 T572 124 Q600 117 634 137 T690 148 Q711 144 744 166',
    stroke: '#fff2ae', 'stroke-width': 4, 'stroke-dasharray': '53 310'
  }, 210);
}

function radar(svg) {
  const hub = draw(svg, 'g', { transform: 'translate(457 214) rotate(-17)' });
  const beam = draw(hub, 'g', { class: 'signature-motion signature-sweep', fill: '#8affee' });
  draw(beam, 'path', { d: 'M0 0L229 -149A273 273 0 0 1 273 0Z', opacity: .12 });
  draw(beam, 'path', { d: 'M0 0L257 -93A273 273 0 0 1 273 0Z', opacity: .19 });
  draw(beam, 'path', { d: 'M0 0H273', stroke: '#cafff4', 'stroke-width': 4 });
  // Timings match the arm's 3.6s rotation, starting at the printed bearing.
  for (const [x, y, delay] of [[598,298,478],[488,250,663],[347,325,1517],[287,127,2241],[570,109,3341]]) {
    const mark = draw(svg, 'g', { transform: 'translate(' + x + ' ' + y + ')' });
    beat(mark, 'circle', 'contact', { r: 27, stroke: x === 570 ? '#ff9c69' : '#bcfff2', 'stroke-width': 3.5 }, delay);
  }
}

function deck(svg) {
  // Three backlit pads in sequence, with accents on the two physical LEDs.
  const pads = [
    ['M125 322L207 255Q219 245 239 254L336 293Q352 300 339 314L258 381Q248 390 231 383L129 341Q115 335 125 322Z', '#ffef87'],
    ['M293 397L369 318Q381 307 400 316L503 355Q520 361 511 378L445 479L296 417Q282 411 293 397Z', '#ffb2fd'],
    ['M481 476L547 384Q555 373 576 380L697 424Q719 432 701 477Z', '#b6edff']
  ];
  pads.forEach(([d, fill], i) => beat(svg, 'path', 'pad', { d, fill, stroke: '#fff', 'stroke-width': 3 }, i * 460));
  for (const [d, delay] of [['M311 210L358 228', 0], ['M461 269L508 287', 460]]) {
    beat(svg, 'path', 'led', { d, stroke: '#fffcc7', 'stroke-width': 9 }, delay);
  }
}

function seismic(svg) {
  // Follow the highlighted depth trace, then radiate from the marked event.
  beat(svg, 'path', 'depth', {
    d: 'M531 279L539 346.5', stroke: '#fff3b1', 'stroke-width': 4, 'stroke-dasharray': '20 86'
  });
  const focus = draw(svg, 'g', { transform: 'translate(539 346.5)', stroke: '#ffef99' });
  for (const delay of [430, 870]) {
    beat(focus, 'circle', 'quake', { r: 56, 'stroke-width': 3.3 }, delay);
  }
}

const studies = new Map([
  ['darkroom', ['800 445.45', tray]],
  ['project-follow-up-radar', ['960 408', radar]],
  ['pressure-deck', ['800 471.48', deck]],
  ['faultlight', ['800 508.75', seismic]]
]);

export function wireSignatures(root) {
  const remove = [];
  for (const article of root.querySelectorAll('article[data-project-id]')) {
    const id = article.dataset.projectId;
    if (!studies.has(id)) continue;
    const frame = article.querySelector('.gallery-plate[data-print-frame]');
    const image = frame?.querySelector('img');
    if (!image || frame.querySelector('.project-signature')) continue;
    const [size, paint] = studies.get(id);
    const svg = draw(frame, 'svg', {
      class: 'project-signature', 'data-signature': id, viewBox: '0 0 ' + size,
      'aria-hidden': 'true', focusable: 'false', display: 'none', fill: 'none', 'stroke-linecap': 'round'
    });
    paint(svg);
    const ready = () => svg.setAttribute('data-ready', '');
    if (image.complete && image.naturalWidth) ready();
    else image.addEventListener('load', ready, { once: true });
    remove.push(() => {
      image.removeEventListener('load', ready);
      svg.remove();
    });
  }
  return () => remove.forEach(clean => clean());
}
