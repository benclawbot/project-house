// All collections share one reading order: picture, description, destinations.
// No project needs to be selected before its artwork can be seen.
function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

const clean = value => value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');

function makePlate(item, art, destinations, permalink, index) {
  // Reuse a previously validated destination, rather than accepting arbitrary
  // external URLs from the catalogue. Site-only and repo-only items both work.
  const target = destinations.querySelector('.action-live') || destinations.querySelector('a');
  const plate = element('a', 'gallery-plate');
  plate.setAttribute('data-print-frame', '');
  if (art?.kind) plate.dataset.artKind = art.kind;
  plate.href = target?.href || permalink;
  if (target) {
    plate.target = target.target;
    plate.rel = 'noopener';
  }
  plate.setAttribute('aria-label', (target?.textContent || 'View project') + ': ' + item.name);

  const unavailable = () => {
    plate.classList.add('gallery-plate-missing');
    plate.replaceChildren(element('span', '', item.name));
  };
  if (!art?.src?.startsWith('./assets/') || art.src.includes('..') || art.src.includes('\\')) {
    unavailable();
    return plate;
  }
  const img = element('img');
  img.alt = '';
  img.decoding = 'async';
  img.loading = index < 3 ? 'eager' : 'lazy';
  if (art.width > 0 && art.height > 0) {
    img.width = art.width;
    img.height = art.height;
    // Hold the plate open as lazy images arrive. Even ultra-wide headers or
    // portrait screenshots stay complete within the limits of the mount.
    const ratio = Math.max(1.5, Math.min(3.35, art.width / art.height));
    plate.style.setProperty('--plate-ratio', String(ratio));
  }
  img.addEventListener('error', unavailable, { once: true });
  img.src = art.src;
  plate.append(img);
  return plate;
}

function makeProject(item, options, index) {
  const { actions, pathFor, artwork, room } = options;
  const entry = element('article', 'gallery-project');
  entry.dataset.projectId = item.id;
  entry.dataset.collection = item.room;
  const destinations = actions(item);
  const permalink = pathFor(item);
  const image = makePlate(item, artwork[item.id], destinations, permalink, index);
  const label = element('div', 'gallery-label');
  const name = element('h2');
  name.tabIndex = -1;
  name.id = 'project-' + item.id;
  const link = element('a', 'gallery-permalink', item.name);
  link.href = permalink;
  link.title = 'Permalink to ' + item.name;
  name.append(link);
  entry.setAttribute('aria-labelledby', name.id);
  label.append(name);
  if (item.fork) label.append(element('span', 'gallery-fork', 'Fork'));
  entry.append(image, label);
  const caption = [];
  if (room === 'find' && item.category) caption.push(item.category);
  if (artwork[item.id]?.kind === 'editorial') caption.push('Illustrated cover');
  if (caption.length) entry.append(element('div', 'gallery-category', caption.join(' · ')));
  entry.append(element('p', 'gallery-summary', item.description), destinations);
  return entry;
}

export function renderGallery(root, options) {
  const { room, title, projects, searchable, filterState = new Map() } = options;
  const gallery = element('section', 'gallery');
  gallery.dataset.room = room;
  const wrap = element('div', 'gallery-wrap');
  const head = element('header', 'gallery-head');
  const heading = element('h1', '', title);
  heading.id = 'gallery-title';
  gallery.setAttribute('aria-labelledby', heading.id);

  const tools = element('div', 'gallery-tools');
  const count = element('span', 'gallery-count');
  count.setAttribute('role', 'status');
  count.setAttribute('aria-atomic', 'true');
  const search = element('div', 'gallery-search');
  const input = element('input', 'gallery-filter');
  input.type = 'search';
  input.name = 'q';
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.value = filterState.get(room) || '';
  input.placeholder = room === 'find' ? 'Search all projects' : 'Filter projects';
  input.setAttribute('aria-label', room === 'find' ? input.placeholder : 'Filter ' + title);
  input.setAttribute('aria-controls', 'gallery-grid');
  const clear = element('button', 'gallery-clear', 'Clear');
  clear.type = 'button';
  clear.setAttribute('aria-label', 'Clear search');
  search.append(input, clear);
  tools.append(count, search);
  head.append(heading, tools);
  const grid = element('div', 'gallery-grid');
  grid.id = 'gallery-grid';
  const empty = element('p', 'gallery-empty', 'No projects match this search.');
  const entries = projects.map((item, index) => {
    const node = makeProject(item, options, index);
    grid.append(node);
    return { node, terms: clean(searchable(item)) };
  });

  function applyFilter() {
    const query = clean(input.value.trim());
    const parts = query ? query.split(/\s+/) : [];
    filterState.set(room, input.value);
    let matches = 0;
    for (const entry of entries) {
      entry.node.hidden = !parts.every(part => entry.terms.includes(part));
      if (!entry.node.hidden) matches++;
    }
    clear.hidden = !input.value;
    empty.hidden = matches !== 0;
    count.textContent = (query ? matches + ' of ' : '') + entries.length +
      (entries.length === 1 ? ' project' : ' projects');
  }

  function resetFilter() {
    input.value = '';
    applyFilter();
  }

  input.addEventListener('input', applyFilter);
  input.addEventListener('keydown', event => {
    if (event.key === 'Escape' && input.value) {
      event.preventDefault();
      resetFilter();
    }
  });
  clear.addEventListener('click', () => {
    resetFilter();
    input.focus({ preventScroll: true });
  });
  applyFilter();
  wrap.append(head, grid, empty);
  gallery.append(wrap);
  root.append(gallery);
  return { resetFilter, input };
}
