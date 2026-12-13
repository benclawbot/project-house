/** Two exhibitions: a race-day filmstrip and a photographer's light table. */
const headlines = new Map([
  ['rosso-corsa', 'Four circuits. One F40.'],
  ['apex-world-circuit', '24 tracks. Three classes.'],
  ['prism-strike', 'Eleven missions. One carrier.'],
  ['whitefall', 'Ski or ride Mont Verdan.'],
  ['pressure-deck', 'A pocket techno studio.']
]);

const text = (tag, className, value) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value != null) node.textContent = value;
  return node;
};

function title(tag, className, value) {
  const heading = text(tag, className, value);
  heading.tabIndex = -1;
  return heading;
}

// The name and the description, not the illustrative art, identify the project.
function showPhoto(holder, src, priority = false) {
  if (!src) return;
  const photo = text('img', 'studio-photo');
  photo.alt = '';
  photo.draggable = false;
  photo.decoding = 'async';
  if (priority) photo.fetchPriority = 'high';
  else photo.loading = 'lazy';
  photo.addEventListener('error', () => photo.remove(), {once: true});
  photo.src = src;
  holder.append(photo);
}

function caption(project, actions) {
  const info = text('div', 'studio-caption');
  info.append(title('h2', 'studio-title', project.name));
  if (project.fork) info.append(text('p', 'studio-fork', 'Fork'));
  const description = headlines.get(project.id) ?? project.description;
  if (description) info.append(text('p', 'studio-description', description));
  const links = actions(project);
  if (links) info.append(links);
  return info;
}

function selector(label, className) {
  const shelf = text('div', className);
  shelf.setAttribute('role', 'group');
  shelf.setAttribute('aria-label', label);
  // Native Tab/Enter behavior remains available. Arrows browse without changing
  // the URL or adding a visit to the browser history until the user activates.
  shelf.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const items = [...shelf.children];
    const i = items.indexOf(event.target);
    if (i < 0) return;
    let next;
    switch (event.key) {
      case 'Home': next = 0; break;
      case 'End': next = items.length - 1; break;
      case 'ArrowUp': case 'ArrowLeft': next = (i + items.length - 1) % items.length; break;
      case 'ArrowDown': case 'ArrowRight': next = (i + 1) % items.length; break;
      default: return;
    }
    event.preventDefault();
    items[next].focus();
  });
  return shelf;
}

function choice(project, {select, selected}, className) {
  const button = text('button', 'studio-choice ' + className);
  button.type = 'button';
  button.dataset.projectId = project.id;
  const current = project.id === selected.id;
  if (current) button.setAttribute('aria-current', 'true');
  button.addEventListener('click', () => {
    if (!current) select(project.id);
  });
  return button;
}

function projectIndex(scene, projects, state, name, thumbnail) {
  if (!projects.length) return;
  const index = text('section', 'studio-index');
  index.append(text('h2', 'studio-index-title', name));
  const choices = selector(name, 'studio-entries');
  for (const project of projects) {
    const button = choice(project, state, 'studio-index-entry');
    if (thumbnail) showPhoto(button, thumbnail(project.id));
    button.append(text('span', 'studio-name', project.name));
    if (project.fork) button.append(text('span', 'studio-fork', 'Fork'));
    choices.append(button);
  }
  index.append(choices);
  scene.append(index);
}

function renderGames(scene, state, heading) {
  const {selected, actions, art, projects} = state;
  const hero = text('div', 'studio-race');
  showPhoto(hero, art(selected.id), true);
  const info = caption(selected, actions);
  info.prepend(heading);
  const length = Array.from(selected.name).length;
  if (length > 20) info.classList.add('race-long');
  else if (length > 12 || !selected.name.includes(' ')) info.classList.add('race-medium');
  hero.append(info);
  scene.append(hero);

  const rack = text('div', 'studio-rack');
  const rail = selector('Choose a game', 'studio-film');
  // Keep all four previews visible. Other titles have a dedicated, unclipped index.
  for (const project of projects.slice(0, 4)) {
    const button = choice(project, state, 'studio-frame');
    const shot = text('span', 'studio-still');
    showPhoto(shot, art(project.id));
    button.append(shot, text('span', 'studio-name', project.name));
    rail.append(button);
  }
  rack.append(rail);
  scene.append(rack);
  projectIndex(scene, projects.slice(4), state, 'More games & simulations', art);
}

function renderCreative(scene, state, heading) {
  const {selected, actions, art, projects} = state;
  const table = text('div', 'studio-table');
  const grain = text('div', 'studio-table-light');
  showPhoto(grain, art('creative-table'));
  const feature = text('div', 'studio-enlargement');
  const exposure = text('div', 'studio-exposure');
  showPhoto(exposure, art(selected.id), true);
  feature.append(exposure, caption(selected, actions));
  table.append(grain, feature);
  const prints = selector('Choose another creative tool', 'studio-proofs');
  for (const project of projects.slice(0, 4)) {
    if (project.id === selected.id) continue;
    const button = choice(project, state, 'studio-print');
    const photo = text('span', 'studio-contact');
    showPhoto(photo, art(project.id));
    button.append(photo, text('span', 'studio-name', project.name));
    prints.append(button);
  }
  if (prints.childElementCount) table.append(prints);
  else table.classList.add('studio-single');
  scene.append(heading, table);
  projectIndex(scene, projects.slice(4), state, 'More creative tools');
}

export function renderStudio(container, {room, projects = [], selected, select, actions, art}) {
  const game = room === 'games';
  const scene = text('section', game ? 'studio-scene studio-games' : 'studio-scene studio-creative');
  const heading = title('h1', 'studio-room', game ? 'Games & simulations' : 'Creative tools');
  const list = (projects ?? []).filter(project => project && (!project.room || project.room === room));
  const active = list.find(project => project.id === selected?.id) ?? list[0];
  if (!active) {
    scene.append(heading, text('p', 'studio-empty', 'No projects in this collection yet.'));
  } else {
    const state = {projects: list, selected: active, select, actions, art};
    (game ? renderGames : renderCreative)(scene, state, heading);
  }
  container.replaceChildren(scene);
}
