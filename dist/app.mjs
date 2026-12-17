import { descriptions } from './descriptions.mjs';
import { editions } from './editions.mjs';
import { days, shortDate, longDate, at } from './days.mjs';
const $ = (q) => document.querySelector(q);
const audio = $('#sound');
const paths = {
  check: '<path d="m4 12 5 5L20 6"/>',
  minus: '<path d="M4 12h16"/>',
  pin: '<path d="M12 22S4 13.7 4 9a8 8 0 1 1 16 0c0 4.7-8 13-8 13Z"/><circle cx="12" cy="9" r="2.9"/>',
  bookmark: '<path d="M5 3h14v18l-7-5-7 5Z"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  plus: '<path d="M4 12h16M12 4v16"/>',
  edit: '<path d="m4 15-1 6 6-1L21 8l-5-5L4 15Zm9-9 5 5M4 15l5 5"/>',
  play: '<path d="M6 4.4Q6 2.5 8 3.7L20 11q1.6 1 0 2L8 20.3Q6 21.5 6 19.6Z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M5 4h5v16H5zm9 0h5v16h-5z" fill="currentColor" stroke="none"/>',
  next: '<path d="M5 5l11 7-11 7ZM18 5h1v14h-1Z" fill="currentColor"/>',
  prev: '<path d="M19 5 8 12l11 7ZM6 5H5v14h1Z" fill="currentColor"/>',
};
const ico = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[k]}</svg>`;
const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[x],
  );
const button = (act, content, label = '', cls = '', id = '') =>
  `<button type="button" class="${cls}" data-do="${act}" ${id ? 'data-id="' + id + '"' : ''} ${label ? 'aria-label="' + esc(label) + '"' : ''}>${content}</button>`;
const image = (d) => `<img src="prints/${d.id}.jpg" alt="" draggable="false">`;
const clock = (s) => '0:' + String(Math.floor(s || 0)).padStart(2, '0');
const storage = 'pluvia.beautiful-days.v1';
const defaults = () =>
  Object.fromEntries(days.slice(1, 7).map((d) => [d.id, { note: d.note, title: d.title }]));
function wave(d) {
  const cols = 76;
  const bars = Array.from({ length: cols }, (_, k) => {
    const f = at(d, k / cols);
    const h = (5 + 30 * Math.pow(f / 10, 0.33)) * (0.38 + 0.82 * Math.abs(Math.sin((k + d.seed) * 272.3)));
    return `<rect x="${k * 4}" y="${22 - h / 2}" height="${h}" width="2.1" rx="1"/>`;
  }).join('');
  return `<div class="wave" data-wave="${d.id}"><svg viewBox="0 0 304 44" preserveAspectRatio="none">${bars}</svg><svg class="fill" viewBox="0 0 304 44" preserveAspectRatio="none">${bars}</svg><input aria-label="Seek through ${esc(d.title)}" type="range" min="0" max="32" step=".1" value="0" data-seek="${d.id}"></div>`;
}

function stamp(d) {
  return `<svg class="stamp" viewBox="0 0 110 110" aria-hidden="true">
    <defs>
      <path id="upper" d="M15 55a40 40 0 0 1 80 0"/>
      <path id="lower" d="M8 55a47 47 0 0 0 94 0"/>
    </defs>
    <circle cx="55" cy="55" r="54" class="sticker"/>
    <text class="sticker-caption"><textPath href="#upper" startOffset="50%">${d.city.toUpperCase()}</textPath></text>
    <text class="sticker-caption"><textPath href="#lower" startOffset="50%">${d.weather.toUpperCase()}</textPath></text>
    <text class="temperature" x="54" y="66">${d.temp}°C</text>
    <g stroke="currentColor" stroke-width="2">
      <path d="M12 52v8m-4-4h8m-7-3 6 6m0-6-6 6M98 52v8m-4-4h8m-7-3 6 6m0-6-6 6"/>
    </g>
  </svg>`;
}
function setPalette(d) {
  const [ground, ink, accent, highlight] = editions[d.id];
  const root = document.documentElement;
  root.style.setProperty('--ground', ground);
  root.style.setProperty('--ink', ink);
  root.style.setProperty('--accent', accent);
  root.style.setProperty('--highlight', highlight);
  root.classList.toggle('reversed', parseInt(ink.slice(1, 3), 16) > 128);
  $('meta[name="theme-color"]').content = ground;
}

// A deliberate line break keeps each pressing readable on a narrow screen.
// Edited titles can wrap freely.
function heading(d) {
  const first = editions[d.id][4];
  if (d.title !== find(d.id).title) return `<h2 class="personal">${esc(d.title)}</h2>`;
  const second = d.title.slice(first.length + 1);
  return `<h2 class="poster"><span>${first}</span> <span>${second}</span></h2>`;
}
function fitTitle() {
  const title = $('.poster');
  if (!title || !title.clientWidth) return;
  const lengths = Array.from(title.children, (el) => el.offsetWidth);
  const compression = Math.min(1, (title.clientWidth - 2) / Math.max(...lengths));
  title.style.setProperty('--condense', compression);
}

let saved = defaults(),
  style = 'All',
  mine = false,
  city = 'All',
  durable = true;
const drafts = new Map();
const find = (id) => days.find((d) => d.id === id);
const kept = () => days.filter((d) => saved[d.id]);
const read = (d) => ({ ...d, ...saved[d.id] });
const places = [...new Set(days.map((d) => d.city))].sort((a, b) => a.localeCompare(b, 'en'));
const library = [...days.filter((d) => d.style !== 'Skies'), ...days.filter((d) => d.style === 'Skies')];
try {
  const prior = JSON.parse(localStorage.getItem(storage));
  if (prior && typeof prior === 'object' && !Array.isArray(prior)) {
    saved = {};
    for (const { id } of days) {
      const entry = prior[id];
      if (typeof entry?.title === 'string' && typeof entry.note === 'string')
        saved[id] = { title: entry.title, note: entry.note };
    }
  }
} catch {
  durable = false;
}
function storageMessage() {
  $('#storage-error').textContent = durable
    ? ''
    : 'Storage is unavailable. Your changes will last until you close or reload this page.';
  $('#storage-note').hidden = !durable;
}
function persist() {
  try {
    localStorage.setItem(storage, JSON.stringify(saved));
    durable = true;
  } catch {
    durable = false;
  }
  storageMessage();
}
let active = library[0];
const playButton = (d, cls) => button('play', ico('play'), 'Play ' + d.title, 'listen ' + cls, d.id);
const printable = (d) =>
  `<a class="download" href="prints/${d.id}.jpg" download="Pluvia-${d.date}-${d.id}.jpg">${ico('download')}Save print</a>`;
function conditions(d) {
  const symbol =
    {
      Snow: '<path d="M12 1v22M2 6l20 12M2 18 22 6M9 3l3 3 3-3M9 21l3-3 3 3"/>',
      Gusts: '<path d="M1 9h12a3 3 0 1 0-3-3M1 15h17a3 3 0 1 1-3 3"/>',
      'River mist': '<path d="M2 6h16M7 11h15M3 16h16M11 21h9"/>',
      'Late sunshine':
        '<circle cx="12" cy="12" r="5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
    }[/mist/i.test(d.weather) ? 'River mist' : /snow|sleet/i.test(d.weather) ? 'Snow' : d.weather] ||
    '<path d="M4 5 1 10m11-6L5 17M20 4l-8 15m10-8-4 8"/>';
  return `<p class="weather">
    <span><svg viewBox="0 0 24 24" aria-hidden="true">${symbol}</svg>${d.weather} · ${d.temp}°C</span>
    <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 8h10a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M4 16h10a3 3 0 1 1-3 3"/></svg><span><span class="wind-label">Wind </span>${d.wind} km/h</span></span>
    </p>`;
}
function renderDay() {
  const d = read(active);
  setPalette(d);
  $('#sleeve').innerHTML =
    `<div class="sleeve" role="img" aria-label="${esc(d.title)}, record sleeve. ${esc(descriptions[d.id])}">
     <span class="vinyl"><span class="vinlabel"><img src="mark.svg" alt=""></span></span>
     <span class="cover">${image(d)}${d.style === 'Skies' ? '<span class="sleeveLabel">pluvia</span>' : ''}</span>${stamp(d)}</div>`;
  $('#track').innerHTML =
    `<div class="date" aria-live="polite">${d.city} <span aria-hidden="true">/</span> <time datetime="${d.date}">${longDate(d)} ${d.date.slice(0, 4)}</time></div>
    ${heading(d)}
    ${conditions(d)}
    <div class="deck">
      <div class="transport">${button('prev', ico('prev'), 'Previous day')}${playButton(d, 'primary')}${button('next', ico('next'), 'Next day')}</div>
      ${wave(d)}
      <span class="time">0:32</span>
    </div>`;
  fitTitle();
  renderNote();
  sync();
}
function renderNote() {
  const d = read(active);
  if (drafts.has(d.id)) {
    edit();
    return;
  }
  const memory = saved[d.id]
    ? `<button type="button" data-do="edit" class="memory" aria-label="Edit memory for ${esc(d.title)}"><span>${esc(d.note) || 'Add a memory…'}</span></button>`
    : '';
  const editAction = saved[d.id]
    ? button('edit', ico('edit') + 'Edit day')
    : button('keep', ico('plus') + 'Keep this day', '', 'keep', d.id);
  $('#journal').innerHTML = `${memory}<div class="actions">${editAction}${printable(d)}</div>`;
}

const styles = ['All', 'Geometry', 'Cut-outs', 'Op art', 'Skies'];
function filteredDays() {
  return library.filter(
    (d) =>
      (!mine || saved[d.id]) && (style === 'All' || d.style === style) && (city === 'All' || d.city === city),
  );
}
const filterButtons = (list, kind, pick) =>
  list
    .map(
      (x) =>
        `<button type="button" data-do="${kind}" data-filter="${x}" aria-pressed="${pick === x}">${x === 'All' && kind === 'city' ? 'Everywhere' : x}</button>`,
    )
    .join('');
function counts() {
  const n = kept().length;
  $('#mine').innerHTML = ico('bookmark') + `My days <span>${n}</span>`;
  $('#mine').setAttribute('aria-pressed', String(mine));
  $('#mine-link').innerHTML = ico('bookmark') + ' My days ' + n;
}
function flag(d) {
  const marked = !!saved[d.id];
  return button(
    marked ? 'saved' : 'collect',
    ico(marked ? 'check' : 'plus') + (marked ? 'Kept' : 'Keep'),
    (marked ? 'View kept day ' : 'Keep ') + d.title,
    marked ? 'tag marked' : 'tag',
    d.id,
  );
}
function gallery() {
  const filtered = filteredDays();
  counts();
  $('#count').textContent = String(filtered.length);
  $('#styles').innerHTML = filterButtons(styles, 'style', style);
  $('#cities').innerHTML = filterButtons(['All', ...places], 'city', city);
  $('#locations').innerHTML =
    ico('pin') + (city === 'All' ? 'City' : city) + ico($('#cities').hidden ? 'plus' : 'minus');
  $('#locations').setAttribute('aria-expanded', String(!$('#cities').hidden));
  $('#prints').innerHTML = filtered.length
    ? filtered
        .map(read)
        .map(
          (d) => `<article data-print="${d.id}" style="--tint:${editions[d.id][3]}">
    ${button('select', `<img src="thumbs/${d.id}.webp" loading="lazy" decoding="async" alt="" width="512" height="512">`, 'View ' + d.title, 'art', d.id)}
    <div class="caption">
      ${button('select', `<strong>${esc(d.title)}</strong><small>${d.city} · ${shortDate(d)}</small>`, 'View ' + d.title + ' in the player', 'name', d.id)}
      ${playButton(d, 'mini')}
    </div>
    ${flag(d)}
    ${d.note && saved[d.id] ? `<p class="hand">${esc(d.note)}</p>` : ''}
  </article>`,
        )
        .join('')
    : `<div class="empty"><p>${mine && !kept().length ? 'Tap Keep on a print to start your collection.' : 'No days match these filters.'}</p>${button('reset', 'Show all days')}</div>`;
  markCurrent();
  sync();
}
function scope(isMine) {
  mine = isMine;
  style = city = 'All';
  $('#cities').hidden = true;
  gallery();
}

function markCurrent() {
  for (const el of document.querySelectorAll('[data-print]')) {
    el.querySelector('.art').setAttribute('aria-current', String(active.id === el.dataset.print));
  }
}
function refresh() {
  gallery();
  renderDay();
}
function grow() {
  const box = $('#memory textarea');
  if (box) {
    box.style.height = 'auto';
    box.style.height = box.scrollHeight + 2 + 'px';
  }
}
function edit(focusNote = false) {
  const d = read(active);
  const draft = drafts.get(d.id) || d;
  $('#journal').innerHTML = `<form id="memory" novalidate autocomplete="off">
    <label>Title<input type="text" name="title" maxlength="42" value="${esc(draft.title)}"></label>
    <p id="title-error" role="status"></p>
    <label>What would you like to remember?<textarea name="note" maxlength="210" rows="2" placeholder="One small detail, if you like…">${esc(draft.note)}</textarea></label>
    <div class="form-buttons">
      ${button('remove', 'Remove')}
      ${button('cancel', 'Cancel')}
      <button type="submit" class="save">Save changes</button>
    </div>
    <div id="confirm" hidden>
      <p>Remove this day and its note? You can keep the original print again.</p>
      <div class="form-buttons">${button('back', 'Go back')}${button('delete', 'Remove day', '', 'danger')}</div>
    </div>
    </form>`;
  grow();
  if (focusNote) $('#memory textarea').focus();
}
window.addEventListener('resize', grow);
document.addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  const title = form.elements.title.value.trim();
  if (!title) {
    $('#title-error').textContent = 'Give the day a title.';
    form.elements.title.focus();
    return;
  }
  saved[active.id] = { title, note: form.elements.note.value.trim() };
  drafts.delete(active.id);
  persist();
  gallery();
  renderDay();
  $('.memory').focus({ preventScroll: true });
});
function progress() {
  const t = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
  const waveEl = $('.wave');
  if (!waveEl) return;
  waveEl.style.setProperty('--played', Math.min(100, (100 * t) / active.duration) + '%');
  const slider = waveEl.querySelector('input');
  if (!slider.matches(':active')) slider.value = t;
  $('.time').textContent = clock(Math.ceil(Math.max(0, active.duration - t)));
}
function sync() {
  for (const el of document.querySelectorAll('[data-do=play]')) {
    const playing = el.dataset.id === active.id && !audio.paused;
    el.classList.toggle('playing', playing);
    el.innerHTML = ico(playing ? 'pause' : 'play');
    el.setAttribute('aria-label', (playing ? 'Pause ' : 'Play ') + read(find(el.dataset.id)).title);
  }
  $('#records').classList.toggle('spinning', !audio.paused);
  progress();
}
function loadSound() {
  audio.pause();
  audio.src = 'tracks/' + active.id + '.mp3';
  $('#audio-error').textContent = '';
}
function play() {
  $('#audio-error').textContent = '';
  audio.play().catch((e) => {
    if (e.name !== 'AbortError')
      $('#audio-error').textContent = 'The track couldn’t play. Tap play to try again.';
  });
}
function topOfDay() {
  $('#records').focus({ preventScroll: true });
  window.scrollTo({
    top: 0,
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  });
}
function choose(d, autoplay, toTop = false) {
  if (active.id !== d.id) {
    active = d;
    loadSound();
    renderDay();
    markCurrent();
  }
  if (autoplay && audio.paused) play();
  if (toTop) topOfDay();
}
function move(delta) {
  const filtered = filteredDays();
  const pool = filtered.length > 1 ? filtered : library;
  const current = pool.indexOf(active);
  const next =
    current < 0 ? (delta === 1 ? 0 : pool.length - 1) : (current + delta + pool.length) % pool.length;
  choose(pool[next], !audio.paused);
  $(delta > 0 ? '[data-do=next]' : '[data-do=prev]').focus({ preventScroll: true });
}
audio.onplay = audio.onpause = sync;
audio.ontimeupdate = progress;
audio.onended = () => {
  audio.currentTime = 0;
  sync();
};
document.addEventListener('input', (e) => {
  const node = e.target;
  if (node.dataset.seek) {
    audio.currentTime = Number(node.value);
    progress();
  }
  if (node.form?.id === 'memory') {
    $('#title-error').textContent = '';
    const { title, note } = node.form.elements;
    drafts.set(active.id, { title: title.value, note: note.value });
    if (node === note) grow();
  }
});
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-do]');
  if (!el) return;
  const { id, do: act } = el.dataset;
  switch (act) {
    case 'style':
      style = el.dataset.filter;
      gallery();
      $('#styles [aria-pressed=true]').focus({ preventScroll: true });
      break;
    case 'locations':
      $('#cities').hidden = !$('#cities').hidden;
      el.setAttribute('aria-expanded', String(!$('#cities').hidden));
      el.innerHTML =
        ico('pin') + (city === 'All' ? 'City' : city) + ico($('#cities').hidden ? 'plus' : 'minus');
      break;
    case 'city':
      city = el.dataset.filter;
      $('#cities').hidden = true;
      gallery();
      $('#locations').focus({ preventScroll: true });
      break;
    case 'reset':
    case 'my-link':
      scope(act === 'my-link');
      if (el.tagName === 'BUTTON') $('#styles button').focus({ preventScroll: true });
      break;
    case 'mine':
      scope(!mine);
      break;
    case 'collect': {
      const d = find(id);
      saved[id] = { title: d.title, note: d.note };
      persist();
      const card = el.closest('article');
      el.outerHTML = flag(d);
      card.querySelector('.tag').focus({ preventScroll: true });
      counts();
      if (active === d) renderNote();
      break;
    }
    case 'saved':
    case 'select':
      choose(find(id), !audio.paused, true);
      break;
    case 'play':
      if (active.id === id && !audio.paused) audio.pause();
      else choose(find(id), true);
      break;
    case 'prev':
      move(-1);
      break;
    case 'next':
      move(1);
      break;
    case 'keep': {
      const d = find(id);
      saved[id] = { title: d.title, note: d.note };
      persist();
      gallery();
      renderNote();
      $('.memory').focus({ preventScroll: true });
      break;
    }
    case 'edit':
      edit(el.classList.contains('memory'));
      if (!el.classList.contains('memory')) $('#memory input').focus();
      break;
    case 'cancel':
      drafts.delete(active.id);
      renderNote();
      $('.memory').focus({ preventScroll: true });
      break;
    case 'remove':
    case 'back': {
      const removing = act === 'remove';
      $('#confirm').hidden = !removing;
      $('#memory > .form-buttons').hidden = removing;
      $('#memory input').readOnly = removing;
      $('#memory textarea').readOnly = removing;
      $(removing ? '[data-do=back]' : '[data-do=remove]').focus();
      break;
    }
    case 'delete': {
      drafts.delete(active.id);
      delete saved[active.id];
      persist();
      gallery();
      renderNote();
      $('#journal .keep').focus({ preventScroll: true });
      break;
    }
  }
});
new ResizeObserver(fitTitle).observe($('#track'));
document.fonts.ready.then(fitTitle);
storageMessage();
loadSound();
refresh();
