// The lab and the atlas share a catalogue, but not a way of navigating the exhibits.
const labels = {ai: 'AI & developer tools', research: 'Markets & research'};
const lead = {
  ai: ['medusa', 'zeus', 'fastbot', 'open-brain'],
  research: ['faultlight', 'tradeit', 'reach-atlas', 'future-scope-v5']
};
const digits = n => String(n).padStart(2, '0');
function node(tag, cls, text) {
  const elem = document.createElement(tag);
  if (cls) elem.className = cls;
  if (text) elem.textContent = text;
  return elem;
}
function control(cls, text, click) {
  const button = node('button', cls, text);
  button.type = 'button';
  button.addEventListener('click', click);
  return button;
}
function ornament(text) {
  const mark = node('span', 'ph-mark', text);
  mark.setAttribute('aria-hidden', 'true');
  return mark;
}
function image(url, holder, fallback = '') {
  if (!url) return;
  // The art illustrates the collection. The name, description and actions are live text.
  const img = node('img', 'ph-art');
  img.alt = '';
  img.draggable = false;
  img.fetchPriority = 'high';
  img.addEventListener('error', () => {
    if (fallback && fallback !== url) {
      img.src = fallback;
      fallback = '';
    } else {
      img.remove();
      holder.classList.add('ph-missing');
    }
  });
  img.src = url;
  holder.append(img);
}
function ordered({room, projects}) {
  const pinned = lead[room];
  const rank = p => pinned.includes(p.id) ? pinned.indexOf(p.id) : pinned.length;
  return [...projects].sort((a, b) => rank(a) - rank(b) ||
    Number(!!a.fork) - Number(!!b.fork) || a.name.localeCompare(b.name, 'en', {numeric: true}));
}
function reveal(target) {
  target.focus({preventScroll: true});
  target.scrollIntoView({block: 'start', behavior: 'instant'});
}
function bodyCopy({selected: p, actions}) {
  const copy = node('div', 'ph-copy');
  const name = node('h2', 'ph-name', p.name);
  name.tabIndex = -1;
  name.id = 'ph-name';
  const length = p.name.length;
  if (length > 10) name.classList.add(length > 18 ? 'ph-name-long' : 'ph-name-mid');
  const summary = node('p', 'ph-summary', p.description || p.category);
  if (p.fork) copy.append(node('small', 'ph-fork', 'Fork'));
  copy.append(name, summary, actions(p));
  return copy;
}
function choice(cls, item, index, ctx) {
  const button = control(cls, '', () => {
    if (item.id !== ctx.selected.id) ctx.select(item.id);
    else reveal(document.getElementById('ph-name'));
  });
  button.setAttribute('aria-pressed', String(item.id === ctx.selected.id));
  button.dataset.project = item.id;
  const num = node('span', 'ph-ordinal', digits(index + 1));
  num.setAttribute('aria-hidden', 'true');
  button.append(num, node('span', 'ph-label', item.name));
  return button;
}
function roomHeading(ctx, index) {
  const bar = node('div', 'ph-room-line');
  const title = node('h1', '', labels[ctx.room]);
  const jump = control('ph-jump', 'All ' + ctx.projects.length + ' projects', () => reveal(index));
  jump.append(ornament('↓'));
  bar.append(title, jump);
  return bar;
}
function laboratory(ctx, index) {
  const {selected, projects, art, at} = ctx;
  const stage = node('div', 'ph-lab-stage');
  const drawing = node('div', 'ph-drawing');
  const subject = node('div', 'ph-subject');
  // The same exploded assembly can act as a selection key for the entire collection.
  const assembly = art('medusa');
  image(art(selected.id) || assembly, subject, assembly);
  const rail = node('div', 'ph-key');
  rail.setAttribute('role', 'group');
  rail.setAttribute('aria-label', 'Projects on the diagram');
  const start = Math.floor(at / 4) * 4;
  projects.slice(start, start + 4).forEach((p, i) => {
    const tab = choice('ph-leader', p, start + i, ctx);
    const trace = node('span', 'ph-trace');
    trace.setAttribute('aria-hidden', 'true');
    tab.prepend(trace);
    rail.append(tab);
  });
  drawing.append(subject, rail);
  stage.append(roomHeading(ctx, index), drawing, bodyCopy(ctx));
  return stage;
}
function relatedPage(ctx) {
  const {projects, selected, at} = ctx;
  const page = node('div', 'ph-related');
  const title = node('h3', '', selected.category || labels.research);
  page.append(title);
  // For entries without a plate, the facing page is a real contextual index.
  const peers = projects.filter(p => p.id !== selected.id && p.category === selected.category);
  const items = peers.length >= 2 ? peers : [...projects.slice(at + 1), ...projects.slice(0, at)];
  if (items.length) {
    page.append(node('p', '', 'See also'));
    for (const item of items.slice(0, 3)) {
      const next = control('ph-crossref', item.name, () => ctx.select(item.id));
      next.append(ornament('↗'));
      page.append(next);
    }
  }
  return page;
}
function atlas(ctx, index) {
  const {selected, projects, art, at} = ctx;
  const stage = node('div', 'ph-atlas-stage');
  const tabs = node('div', 'ph-tabs');
  tabs.setAttribute('role', 'group');
  tabs.setAttribute('aria-label', 'Atlas pages');
  const start = Math.floor(at / 2) * 2;
  for (const [i, p] of projects.slice(start, start + 2).entries()) {
    tabs.append(choice('ph-tab', p, start + i, ctx));
  }
  const spread = node('div', 'ph-spread');
  const plate = node('div', 'ph-plate');
  const url = art(selected.id);
  if (url) {
    plate.classList.add(selected.id === 'tradeit' ? 'ph-trade-plate' : 'ph-atlas-plate');
    image(url, plate);
  } else {
    plate.classList.add('ph-index-plate');
    plate.append(relatedPage(ctx));
  }
  spread.append(plate, bodyCopy(ctx));
  stage.append(roomHeading(ctx, index), tabs, spread);
  return stage;
}
function pageTurn(ctx) {
  const {at, projects, select} = ctx;
  const nav = node('nav', 'ph-paging');
  nav.setAttribute('aria-label', 'Browse ' + labels[ctx.room]);
  for (const sign of [-1, 1]) {
    const next = projects[(at + sign + projects.length) % projects.length];
    const button = control('ph-turn', '', () => select(next.id));
    const prev = sign === -1;
    const label = prev ? 'Previous' : 'Next';
    button.setAttribute('aria-label', label + ' project: ' + next.name);
    const arrow = ornament(prev ? '←' : '→');
    const name = node('span', 'ph-next-name', next.name);
    const short = node('span', 'ph-direction', label);
    if (prev) {
      button.append(arrow, name, short);
      nav.append(button, node('span', 'ph-pagination', digits(at + 1) + ' / ' + digits(projects.length)));
    } else {
      button.append(name, short, arrow);
      nav.append(button);
    }
  }
  return nav;
}
function indexSection(ctx) {
  const {projects, room, at} = ctx;
  const panel = node('section', 'ph-directory');
  panel.setAttribute('aria-labelledby', 'ph-index-title');
  const head = node('div', 'ph-directory-head');
  const title = node('h2', '', 'Project index');
  title.id = 'ph-index-title';
  title.tabIndex = -1;
  const filter = node('input', 'ph-filter');
  filter.type = 'search';
  filter.setAttribute('aria-label', 'Filter ' + labels[room]);
  filter.autocomplete = 'off';
  filter.placeholder = 'Filter this collection';
  head.append(title, filter);
  const list = node('ol', 'ph-index-list');
  const empty = node('p', 'ph-no-entries', 'No matching projects. Try a different word.');
  empty.hidden = true;
  empty.setAttribute('role', 'status');
  const rows = projects.map((p, i) => {
    const item = node('li');
    const button = choice('ph-index-item', p, i, ctx);
    if (p.fork) button.querySelector('.ph-label').append(node('small', '', 'Fork'));
    button.append(ornament(i === at ? '↑' : '↗'));
    item.append(button);
    list.append(item);
    return {item, text: [p.name, p.category, p.description, p.fork ? 'fork' : ''].join(' ').toLowerCase()};
  });
  filter.addEventListener('input', () => {
    const parts = filter.value.trim().toLowerCase().split(/\s+/);
    for (const row of rows) row.item.hidden = !parts.every(q => row.text.includes(q));
    empty.hidden = rows.some(row => !row.item.hidden);
  });
  panel.append(head, list, empty);
  return {panel, title};
}
export function renderLab(container, options) {
  if (!options.projects.length) {
    container.append(node('p', 'empty', 'No projects in this collection yet.'));
    return;
  }
  const projects = ordered(options);
  const at = Math.max(0, projects.findIndex(p => p.id === options.selected?.id));
  const ctx = {...options, projects, at, selected: projects[at]};
  const isAI = ctx.room === 'ai';
  const section = node('section', 'ph-exhibit ' + (isAI ? 'ph-lab' : 'ph-atlas'));
  section.setAttribute('aria-labelledby', 'ph-name');
  const {panel, title} = indexSection(ctx);
  const stage = isAI ? laboratory(ctx, title) : atlas(ctx, title);
  section.append(stage);
  if (projects.length > 1) section.append(pageTurn(ctx));
  section.append(panel);
  container.append(section);
}
