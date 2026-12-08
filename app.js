/* Dobre dni, złe dni — logika aplikacji. Bez zależności, dane tylko w localStorage. */
'use strict';

/* ---------- Stałe ---------- */

const STORE_KEY = 'dobre-dni.v1';
const RATINGS = [
  { id: 'good', label: 'Dobry', plural: 'Dobre', sym: '+' },
  { id: 'meh', label: 'Taki sobie', plural: 'Takie sobie', sym: '~' },
  { id: 'bad', label: 'Zły', plural: 'Złe', sym: '−' },
];
const R = Object.fromEntries(RATINGS.map(r => [r.id, r]));
const MONTHS = ['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień'];
const MONTHS_GEN = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
const WD_FULL = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];
const WD_SHORT = ['Nd', 'Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So'];
const DISCLAIMER = 'To notatki do rozmowy z weterynarzem, nie diagnoza.';
const KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

/* ---------- Narzędzia ---------- */

const $ = (s, root = document) => root.querySelector(s);
const pad = n => String(n).padStart(2, '0');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const mondayOf = d => addDays(d, -((d.getDay() + 6) % 7));

const fmtLong = d => `${WD_FULL[d.getDay()]}, ${d.getDate()} ${MONTHS_GEN[d.getMonth()]}`;
const fmtDay = d => `${d.getDate()} ${MONTHS_GEN[d.getMonth()]}`;
const fmtDate = d => `${d.getDate()} ${MONTHS_GEN[d.getMonth()]} ${d.getFullYear()}`;
const fmtNum = d => `${d.getDate()}.${pad(d.getMonth() + 1)}`;
function fmtRange(keys) {
  const a = parseKey(keys[0]), b = parseKey(keys[keys.length - 1]);
  return a.getFullYear() === b.getFullYear() ? `${fmtDay(a)} – ${fmtDate(b)}` : `${fmtDate(a)} – ${fmtDate(b)}`;
}
function rangeKeys(end, n) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) out.push(keyOf(addDays(end, -i)));
  return out;
}
function daysWord(n) {
  if (n === 1) return 'dzień';
  return 'dni';
}

/* ---------- Dane ---------- */

function blank() {
  return { version: 1, pet: null, days: {}, reviews: {}, reminder: '20:00', lastExport: null, created: keyOf(today()) };
}

function validate(s) {
  if (!s || typeof s !== 'object' || s.version !== 1 || typeof s.days !== 'object' || s.days === null) return null;
  const out = blank();
  if (s.pet && typeof s.pet.name === 'string' && s.pet.name.trim()) {
    out.pet = {
      name: s.pet.name.trim().slice(0, 40),
      species: s.pet.species === 'kot' ? 'kot' : 'pies',
      loves: Array.isArray(s.pet.loves) ? s.pet.loves.filter(x => typeof x === 'string' && x.trim()).map(x => x.trim().slice(0, 60)).slice(0, 5) : [],
    };
  }
  for (const [k, v] of Object.entries(s.days)) {
    if (KEY_RE.test(k) && v && R[v.r]) out.days[k] = { r: v.r, note: typeof v.note === 'string' ? v.note.slice(0, 30) : '' };
  }
  for (const [k, v] of Object.entries(s.reviews || {})) {
    if (KEY_RE.test(k) && v && Array.isArray(v.items)) {
      out.reviews[k] = {
        items: v.items.filter(i => i && typeof i.t === 'string').map(i => ({ t: i.t.slice(0, 60), v: i.v === true ? true : i.v === false ? false : null })),
      };
    }
  }
  if (typeof s.reminder === 'string' && /^\d{2}:\d{2}$/.test(s.reminder)) out.reminder = s.reminder;
  if (typeof s.lastExport === 'string') out.lastExport = s.lastExport;
  if (typeof s.created === 'string' && KEY_RE.test(s.created)) out.created = s.created;
  return out;
}

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) { const s = validate(JSON.parse(raw)); if (s) return s; }
  } catch (e) { /* uszkodzone dane — zaczynamy od zera */ }
  return blank();
}

function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
    return true;
  } catch (e) {
    alert('Nie udało się zapisać danych na tym urządzeniu. Sprawdź, czy przeglądarka nie jest w trybie prywatnym.');
    return false;
  }
}

function requestPersistence() {
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}

/** Pierwszy dzień zapisków: data założenia profilu albo najwcześniejsza ocena. */
function startKey() {
  const ks = Object.keys(state.days).sort();
  return ks.length && ks[0] < state.created ? ks[0] : state.created;
}

function countKeys(keys, start) {
  const c = { good: 0, meh: 0, bad: 0, none: 0, pre: 0 };
  for (const k of keys) {
    const d = state.days[k];
    if (d) c[d.r]++;
    else if (k < start) c.pre++;
    else c.none++;
  }
  return c;
}

let state = load();

/* ---------- Routing ---------- */

const VIEWS = ['setup', 'dzis', 'kalendarz', 'bilans', 'tydzien', 'wiecej', 'druk'];
let currentView = null;

function route() {
  let v = location.hash.slice(1) || 'dzis';
  if (!state.pet) v = 'setup';
  else if (!VIEWS.includes(v) || v === 'setup') v = 'dzis';
  for (const id of VIEWS) $('#view-' + id).hidden = id !== v;
  $('#tabs').hidden = !state.pet || v === 'druk';
  const tab = v === 'tydzien' ? 'bilans' : v;
  document.querySelectorAll('#tabs a').forEach(a => {
    if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  document.body.dataset.view = v;
  if (v !== currentView) window.scrollTo(0, 0);
  currentView = v;
  RENDER[v]();
}

function go(v) {
  if (location.hash === '#' + v) route();
  else location.hash = v;
}

/* ---------- Komponent: ocena dnia ---------- */

function mountRater(slot, k, onChange) {
  const d = state.days[k];
  slot.innerHTML = `
    <div class="rater" role="group" aria-label="Ocena dnia">
      ${RATINGS.map(r => `
        <button type="button" class="rate rate-${r.id}" data-r="${r.id}" aria-pressed="${d && d.r === r.id}">
          <span class="sw" aria-hidden="true">${r.sym}</span>${r.label}
        </button>`).join('')}
    </div>
    <label class="field note" style="margin-top:14px">
      <span>Jedno słowo <span class="muted" style="font-weight:400">(opcjonalnie)</span></span>
      <input type="text" maxlength="30" autocomplete="off" autocapitalize="off" enterkeyhint="done"
        placeholder="${d ? 'np. apetyt, schody, spokój' : 'najpierw wybierz ocenę'}"
        value="${esc(d ? d.note : '')}" ${d ? '' : 'disabled'}>
    </label>
    <p class="saved" aria-live="polite"></p>`;

  const input = $('input', slot);
  const msg = $('.saved', slot);

  slot.querySelectorAll('.rate').forEach(btn => btn.addEventListener('click', () => {
    const prev = state.days[k];
    state.days[k] = { r: btn.dataset.r, note: prev ? prev.note : '' };
    if (!save()) return;
    slot.querySelectorAll('.rate').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    input.disabled = false;
    input.placeholder = 'np. apetyt, schody, spokój';
    msg.textContent = `Zapisano: ${R[btn.dataset.r].label.toLowerCase()} dzień.`;
    if (onChange) onChange();
  }));

  input.addEventListener('input', () => {
    if (!state.days[k]) return;
    state.days[k].note = input.value.trim();
    save();
  });
  input.addEventListener('change', () => {
    if (state.days[k]) msg.textContent = input.value.trim() ? 'Notatka zapisana.' : 'Notatka usunięta.';
  });
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !input.closest('form')) input.blur();
  });
}

/* ---------- Okno edycji dnia ---------- */

const dialog = $('#day-dialog');
let dialogKey = null;

function openDay(k) {
  if (k > keyOf(today())) return;
  dialogKey = k;
  $('#dd-title').textContent = fmtLong(parseKey(k)) + ' ' + parseKey(k).getFullYear();
  mountRater($('.rater-slot', dialog), k);
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');
}

$('#dd-clear').addEventListener('click', () => {
  if (!dialogKey || !state.days[dialogKey]) return;
  delete state.days[dialogKey];
  save();
  mountRater($('.rater-slot', dialog), dialogKey);
  $('.saved', dialog).textContent = 'Ocena usunięta.';
});
dialog.addEventListener('close', () => { dialogKey = null; if (currentView) RENDER[currentView](); });
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });

/* ---------- Wspólne fragmenty ---------- */

function weekStrip(end) {
  return `<ol class="week">${rangeKeys(end, 7).map(k => {
    const d = parseKey(k), e = state.days[k];
    const label = `${fmtLong(d)}: ${e ? R[e.r].label.toLowerCase() : 'bez oceny'}${e && e.note ? ', ' + e.note : ''}`;
    return `<li><button type="button" class="wcell ${e ? 'r-' + e.r : ''}" data-open-day="${k}" aria-label="${esc(label)}">
      <span class="wd">${WD_SHORT[d.getDay()]}</span><span class="sym" aria-hidden="true">${e ? R[e.r].sym : ''}</span></button></li>`;
  }).join('')}</ol>`;
}

function denseStrip(keys, start) {
  return `<ol class="strip" aria-hidden="true">${keys.map(k => {
    const e = state.days[k];
    const cls = e ? 'r-' + e.r : k < start ? 'pre' : '';
    return `<li class="${cls}" title="${esc(fmtDay(parseKey(k)) + ': ' + (e ? R[e.r].label.toLowerCase() : 'bez oceny'))}"></li>`;
  }).join('')}</ol>
  <div class="strip-axis" aria-hidden="true"><span>${fmtNum(parseKey(keys[0]))}</span><span>${fmtNum(parseKey(keys[keys.length - 1]))}</span></div>`;
}

function countsList(c) {
  return `<dl class="counts">
    ${RATINGS.map(r => `<div><dt><span class="sw sw-${r.id}" aria-hidden="true">${r.sym}</span>${r.plural}</dt><dd>${c[r.id]}</dd></div>`).join('')}
    <div><dt><span class="sw sw-none" aria-hidden="true"></span>Bez oceny</dt><dd>${c.none}</dd></div>
  </dl>`;
}

function statBlock(title, keys, start, hint) {
  const c = countKeys(keys, start);
  const pre = c.pre
    ? `<p class="hint">Zapiski od ${fmtDay(parseKey(start))}. Wcześniejszych ${c.pre} ${daysWord(c.pre)} nie liczono.</p>` : '';
  return `<section class="card">
    <div><h2 class="h3">${title}</h2><p class="hint">${fmtRange(keys)}${hint ? '<br>' + hint : ''}</p></div>
    ${denseStrip(keys, start)}
    ${countsList(c)}
    ${pre}
  </section>`;
}

function reviewTable(weeks, compact) {
  const texts = [...state.pet.loves];
  for (const w of weeks) for (const i of state.reviews[w].items) if (!texts.includes(i.t)) texts.push(i.t);
  const head = weeks.map(w => `<th scope="col">${compact ? '' : 'od '}${fmtNum(parseKey(w))}</th>`).join('');
  const rows = texts.map(t => `<tr><th scope="row">${esc(t)}</th>${weeks.map(w => {
    const it = state.reviews[w].items.find(i => i.t === t);
    const v = it ? it.v : undefined;
    return `<td class="${v === true ? 'yes' : v === false ? 'no' : ''}">${v === true ? 'tak' : v === false ? 'nie' : '–'}</td>`;
  }).join('')}</tr>`).join('');
  return `<div class="table-wrap"><table class="rev"><thead><tr><th scope="col">Ulubiona rzecz</th>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
}

function profileFormHTML(pet, submitLabel) {
  const loves = (pet ? pet.loves : []).concat(['', '', '', '', '']).slice(0, 5);
  const ph = ['np. spacer wokół bloku', 'np. witanie przy drzwiach', 'np. kawałek sera', 'np. leżenie na słońcu', 'np. zabawa piłką'];
  return `<form class="stack profile-form" novalidate>
    <label class="field"><span>Imię</span>
      <input type="text" name="name" required maxlength="40" autocomplete="off" value="${esc(pet ? pet.name : '')}"></label>
    <fieldset class="field"><legend>Gatunek</legend>
      <div class="seg" style="margin-top:6px">
        <label><input type="radio" name="species" value="pies" ${!pet || pet.species !== 'kot' ? 'checked' : ''}><span>Pies</span></label>
        <label><input type="radio" name="species" value="kot" ${pet && pet.species === 'kot' ? 'checked' : ''}><span>Kot</span></label>
      </div>
    </fieldset>
    <fieldset class="field"><legend>Pięć rzeczy, które lubi</legend>
      <p class="hint" style="margin:4px 0 8px">Zwykłe, codzienne rzeczy, które łatwo zauważyć. Raz w tygodniu sprawdzisz, które z nich nadal się zdarzają.</p>
      ${loves.map((l, i) => `<input type="text" name="love" maxlength="60" autocomplete="off" aria-label="Ulubiona rzecz ${i + 1}" placeholder="${ph[i]}" value="${esc(l)}">`).join('')}
    </fieldset>
    <p class="error" role="alert" hidden></p>
    <button class="btn primary" type="submit">${submitLabel}</button>
    <p class="saved" aria-live="polite"></p>
  </form>`;
}

function bindProfileForm(root, onDone) {
  const form = $('.profile-form', root);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const err = $('.error', form);
    const name = form.elements.name.value.trim();
    const loves = [...form.querySelectorAll('[name="love"]')].map(i => i.value.trim()).filter(Boolean);
    const species = form.querySelector('[name="species"]:checked').value;
    err.hidden = true;
    if (!name) { err.textContent = 'Wpisz imię.'; err.hidden = false; form.elements.name.focus(); return; }
    if (!loves.length) { err.textContent = 'Wpisz przynajmniej jedną ulubioną rzecz.'; err.hidden = false; form.querySelector('[name="love"]').focus(); return; }
    const isNew = !state.pet;
    state.pet = { name, species, loves };
    if (isNew) state.created = keyOf(today());
    if (!save()) return;
    if (isNew) requestPersistence();
    onDone(form);
  });
}

/* ---------- Widoki ---------- */

function renderSetup() {
  const el = $('#view-setup');
  el.innerHTML = `
    <header>
      <h1>Dobre dni, złe dni</h1>
      <p class="lead">${DISCLAIMER}</p>
    </header>
    <section class="card">
      <p>Co wieczór jedna ocena dnia: dobry, taki sobie albo zły. Po kilku tygodniach masz zapis zamiast samych wrażeń, na rozmowę z weterynarzem i z bliskimi.</p>
      <p class="muted small">Dane zostają tylko na tym urządzeniu. Bez konta, bez serwera.</p>
    </section>
    <section class="card">
      <h2 class="h3">Kogo dotyczą notatki</h2>
      ${profileFormHTML(null, 'Zacznij')}
    </section>
    <p class="muted small">Masz kopię z innego urządzenia?
      <label class="link">Wczytaj plik .json<input type="file" accept=".json,application/json" hidden data-import></label></p>`;
  bindProfileForm(el, () => go('dzis'));
}

function renderDzis() {
  const el = $('#view-dzis');
  const t = today(), k = keyOf(t);
  const yk = keyOf(addDays(t, -1));
  const wk = keyOf(mondayOf(t));
  const missingYesterday = !state.days[yk] && startKey() <= yk;
  const reviewDone = !!state.reviews[wk];

  el.innerHTML = `
    <header>
      <h1>${esc(state.pet.name)}</h1>
      <p class="sub">${cap(fmtLong(t))}</p>
    </header>
    <p class="disclaimer">${DISCLAIMER}</p>
    <section class="card">
      <h2 class="q">Jak minął dzień?</h2>
      <div class="rater-slot"></div>
    </section>
    ${missingYesterday ? `
      <section class="card">
        <p>Brak oceny z wczoraj (${fmtLong(addDays(t, -1))}).</p>
        <button type="button" class="btn" data-open-day="${yk}">Uzupełnij wczoraj</button>
      </section>` : ''}
    ${state.pet.loves.length ? (reviewDone
      ? `<p class="muted small">Przegląd ulubionych rzeczy w tym tygodniu jest zrobiony. <a href="#tydzien">Zmień</a></p>`
      : `<section class="card">
          <h2 class="h3">Przegląd tygodnia</h2>
          <p>Które z ulubionych rzeczy nadal się zdarzają? To zajmie minutę.</p>
          <a class="btn" href="#tydzien">Zrób przegląd</a>
        </section>`) : ''}
    <section class="card">
      <h2 class="h3">Ostatnie 7 dni</h2>
      <div class="week-slot">${weekStrip(t)}</div>
    </section>`;

  mountRater($('.rater-slot', el), k, () => { $('.week-slot', el).innerHTML = weekStrip(t); });
}

let calMonth = null;

function renderKalendarz() {
  const el = $('#view-kalendarz');
  const t = today(), tk = keyOf(t);
  if (!calMonth) calMonth = new Date(t.getFullYear(), t.getMonth(), 1);
  const y = calMonth.getFullYear(), m = calMonth.getMonth();
  const offset = (new Date(y, m, 1).getDay() + 6) % 7;
  const dim = new Date(y, m + 1, 0).getDate();
  const isCurrent = y === t.getFullYear() && m === t.getMonth();
  const start = startKey();

  const cells = [];
  ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd'].forEach(w => cells.push(`<div class="wdh" aria-hidden="true">${w}</div>`));
  for (let i = 0; i < offset; i++) cells.push('<div></div>');
  const monthKeys = [];
  for (let i = 1; i <= dim; i++) {
    const d = new Date(y, m, i), k = keyOf(d), e = state.days[k];
    const future = k > tk;
    if (!future) monthKeys.push(k);
    const label = `${i} ${MONTHS_GEN[m]}: ${future ? 'jeszcze nie było' : e ? R[e.r].label.toLowerCase() : 'bez oceny'}${e && e.note ? ', ' + e.note : ''}`;
    cells.push(`<button type="button" class="day ${e ? 'r-' + e.r : ''} ${k === tk ? 'is-today' : ''}" data-open-day="${k}"
      ${future ? 'disabled' : ''} aria-label="${esc(label)}" ${k === tk ? 'aria-current="date"' : ''}>
      <span class="n">${i}</span><span class="s" aria-hidden="true">${e ? R[e.r].sym : ''}</span>${e && e.note ? '<span class="dot" aria-hidden="true"></span>' : ''}</button>`);
  }
  const c = countKeys(monthKeys, start);
  const prevMonthEnd = keyOf(new Date(y, m, 0));
  const canPrev = prevMonthEnd >= start || Object.keys(state.days).some(k => k <= prevMonthEnd);

  el.innerHTML = `
    <header><h1>Kalendarz</h1><p class="sub">Stuknij dzień, aby dodać lub zmienić ocenę.</p></header>
    <section class="card">
      <div class="cal-head">
        <button type="button" class="btn ghost" data-cal="-1" aria-label="Poprzedni miesiąc" ${canPrev ? '' : 'disabled'}>‹</button>
        <h2 aria-live="polite">${MONTHS[m]} ${y}</h2>
        <button type="button" class="btn ghost" data-cal="1" aria-label="Następny miesiąc" ${isCurrent ? 'disabled' : ''}>›</button>
      </div>
      <div class="cal">${cells.join('')}</div>
      <div class="legend" aria-hidden="true">
        ${RATINGS.map(r => `<span><span class="sw sw-${r.id}">${r.sym}</span>${r.label.toLowerCase()}</span>`).join('')}
        <span><span class="sw sw-none"></span>bez oceny</span>
        <span>• notatka</span>
      </div>
    </section>
    ${monthKeys.length ? `<section class="card"><h2 class="h3">W tym miesiącu</h2>${countsList(c)}</section>` : ''}`;
}

function notesBlock(keys) {
  const withNotes = keys.filter(k => state.days[k] && state.days[k].note).reverse();
  if (!withNotes.length) return '';
  return `<section class="card">
    <h2 class="h3">Notatki z ostatnich 30 dni</h2>
    <ul class="notes">${withNotes.map(k => {
      const e = state.days[k], d = parseKey(k);
      return `<li><button type="button" data-open-day="${k}">
        <span class="sw sw-${e.r}" aria-hidden="true">${R[e.r].sym}</span>
        <span class="d">${fmtDay(d)}, ${WD_SHORT[d.getDay()].toLowerCase()}</span>
        <span>${esc(e.note)}</span></button></li>`;
    }).join('')}</ul>
  </section>`;
}

function renderBilans() {
  const el = $('#view-bilans');
  const t = today();
  const start = startKey();
  const k30 = rangeKeys(t, 30), k14 = k30.slice(-14);
  const prev14 = rangeKeys(addDays(t, -14), 14);
  const showPrev = prev14.some(k => state.days[k]);
  const weeks = Object.keys(state.reviews).sort().slice(-6);
  const doneNow = !!state.reviews[keyOf(mondayOf(t))];

  el.innerHTML = `
    <header><h1>Bilans</h1><p class="sub">Liczba dni każdego rodzaju, bez interpretacji.</p></header>
    ${statBlock('Ostatnie 14 dni', k14, start)}
    ${statBlock('Ostatnie 30 dni', k30, start)}
    ${showPrev ? statBlock('Poprzednie 14 dni', prev14, start, 'Do porównania z ostatnimi 14 dniami.') : ''}
    ${notesBlock(k30)}
    <section class="card">
      <h2 class="h3">Ulubione rzeczy, tydzień po tygodniu</h2>
      ${weeks.length ? reviewTable(weeks) + '<p class="hint">Kolumny to tygodnie, podpisane datą poniedziałku.</p>'
        : '<p class="muted">Nie ma jeszcze żadnego przeglądu.</p>'}
      ${state.pet.loves.length ? `<a class="btn ${doneNow ? '' : 'primary'}" href="#tydzien">${doneNow ? 'Zmień przegląd tego tygodnia' : 'Zrób przegląd tego tygodnia'}</a>` : ''}
    </section>
    <a class="btn" href="#druk">Strona do wydruku dla weterynarza</a>`;
}

function renderTydzien() {
  const el = $('#view-tydzien');
  const mon = mondayOf(today()), wk = keyOf(mon), sun = addDays(mon, 6);
  const existing = state.reviews[wk];
  const loves = state.pet.loves;

  if (!loves.length) {
    el.innerHTML = `<header><h1>Przegląd tygodnia</h1></header>
      <section class="card"><p>Najpierw wpisz ulubione rzeczy w profilu.</p><a class="btn" href="#wiecej">Przejdź do profilu</a></section>`;
    return;
  }
  const val = t => { const it = existing && existing.items.find(i => i.t === t); return it ? it.v : null; };

  el.innerHTML = `
    <header>
      <h1>Przegląd tygodnia</h1>
      <p class="sub">${fmtDay(mon)} – ${fmtDate(sun)}</p>
    </header>
    <form class="card" id="review-form">
      <p>Które z tych rzeczy ${esc(state.pet.name)} nadal robi w tym tygodniu? Zaznacz tylko to, co faktycznie widać.</p>
      <div>
      ${loves.map((t, i) => `
        <fieldset class="love">
          <legend>${esc(t)}</legend>
          <div class="seg">
            <label><input type="radio" name="l${i}" value="tak" ${val(t) === true ? 'checked' : ''}><span>Tak</span></label>
            <label><input type="radio" name="l${i}" value="nie" ${val(t) === false ? 'checked' : ''}><span>Nie</span></label>
          </div>
        </fieldset>`).join('')}
      </div>
      <button class="btn primary" type="submit">Zapisz przegląd</button>
      <a class="btn ghost" href="#bilans">Anuluj</a>
    </form>`;

  $('#review-form', el).addEventListener('submit', e => {
    e.preventDefault();
    const f = e.currentTarget;
    state.reviews[wk] = {
      items: loves.map((t, i) => {
        const c = f.querySelector(`[name="l${i}"]:checked`);
        return { t, v: c ? c.value === 'tak' : null };
      }),
    };
    if (save()) go('bilans');
  });
}

function renderWiecej() {
  const el = $('#view-wiecej');
  const last = state.lastExport ? fmtDate(new Date(state.lastExport)) : null;
  el.innerHTML = `
    <header><h1>Więcej</h1></header>

    <section class="card">
      <h2 class="h3">Profil</h2>
      ${profileFormHTML(state.pet, 'Zapisz zmiany')}
    </section>

    <section class="card">
      <h2 class="h3">Przypomnienie wieczorne</h2>
      <p>Plik .ics doda do kalendarza w telefonie codzienne wydarzenie z powiadomieniem. Sama aplikacja nie wysyła powiadomień.</p>
      <label class="field"><span>Godzina</span><input type="time" id="rem-time" value="${esc(state.reminder)}"></label>
      <button type="button" class="btn primary" id="ics-btn">Pobierz przypomnienie (.ics)</button>
      <p class="hint">iPhone: otwórz pobrany plik i wybierz „Dodaj wszystko”. Android: otwórz plik aplikacją kalendarza. Jeśli telefon jej nie proponuje, zaimportuj plik w Kalendarzu Google na komputerze (Ustawienia → Importuj i eksportuj).</p>
    </section>

    <section class="card">
      <h2 class="h3">Dla weterynarza</h2>
      <p>Ostatnie 30 dni na jednej stronie, do wydruku albo zapisania jako PDF.</p>
      <a class="btn" href="#druk">Otwórz stronę do wydruku</a>
    </section>

    <section class="card">
      <h2 class="h3">Kopia zapasowa</h2>
      <p>Dane są zapisane tylko w tej przeglądarce. Wyczyszczenie danych przeglądarki albo zmiana telefonu je usunie. Kopię w pliku możesz wczytać na innym urządzeniu.</p>
      <p class="hint">${last ? `Ostatnia kopia: ${last}.` : 'Nie zapisano jeszcze żadnej kopii.'}</p>
      <div class="btn-row">
        <button type="button" class="btn" id="export-btn">Zapisz kopię (.json)</button>
        <label class="btn">Wczytaj kopię<input type="file" accept=".json,application/json" hidden data-import></label>
      </div>
    </section>

    <section class="card">
      <h2 class="h3">O aplikacji</h2>
      <p>${DISCLAIMER} Aplikacja nie ocenia, czy „już czas”, i nie ma progów ani punktów. Pokazuje tylko to, co zapiszesz.</p>
      <p class="muted small">Bez kont, serwera i analityki. Działa offline.</p>
      <button type="button" class="btn danger" id="wipe-btn">Usuń wszystkie dane</button>
    </section>`;

  bindProfileForm(el, form => {
    $('.saved', form).textContent = 'Zapisano.';
  });
  $('#rem-time', el).addEventListener('change', e => {
    if (/^\d{2}:\d{2}$/.test(e.target.value)) { state.reminder = e.target.value; save(); }
  });
  $('#ics-btn', el).addEventListener('click', downloadICS);
  $('#export-btn', el).addEventListener('click', exportJSON);
  $('#wipe-btn', el).addEventListener('click', () => {
    if (!confirm('Usunąć wszystkie dane z tego urządzenia? Tego nie da się cofnąć. Jeśli chcesz je zachować, najpierw zapisz kopię.')) return;
    localStorage.removeItem(STORE_KEY);
    state = blank();
    calMonth = null;
    go('dzis');
  });
}

function renderDruk() {
  const el = $('#view-druk');
  const t = today(), start = startKey();
  const k30 = rangeKeys(t, 30), k14 = k30.slice(-14);
  const c30 = countKeys(k30, start), c14 = countKeys(k14, start);
  const firstKey = k30[0];
  const weeks = Object.keys(state.reviews).sort().filter(w => keyOf(addDays(parseKey(w), 6)) >= firstKey);
  const species = state.pet.species === 'kot' ? 'kot' : 'pies';

  const sumRow = (label, c) => `<tr><th scope="row">${label}</th>
    ${RATINGS.map(r => `<td class="num">${c[r.id]}</td>`).join('')}<td class="num">${c.none}</td></tr>`;

  const dayRow = k => {
    const d = parseKey(k), e = state.days[k];
    const pre = !e && k < start;
    return `<tr${pre ? ' class="pre"' : ''}><td>${fmtNum(d)} <span class="wk">${WD_SHORT[d.getDay()].toLowerCase()}</span></td>
      <td class="o">${e ? `<span class="sw sw-${e.r}">${R[e.r].sym}</span>${R[e.r].label.toLowerCase()}` : pre ? '' : '–'}</td>
      <td>${e && e.note ? esc(e.note) : ''}</td></tr>`;
  };
  const dayTable = keys => `<table class="dl"><thead><tr><th>Data</th><th>Ocena</th><th>Notatka</th></tr></thead>
    <tbody>${keys.map(dayRow).join('')}</tbody></table>`;

  el.innerHTML = `
    <div class="print-actions no-print">
      <a class="btn ghost" href="#wiecej">Wróć</a>
      <button type="button" class="btn primary" id="print-btn">Drukuj lub zapisz PDF</button>
    </div>
    <article class="sheet">
      <header>
        <h1>${esc(state.pet.name)}: ostatnie 30 dni</h1>
        <p class="meta">${cap(species)} · ${fmtRange(k30)} · sporządzono ${fmtDate(t)}</p>
      </header>
      <p class="note">Oceny wpisuje opiekun raz dziennie: dobry, taki sobie albo zły dzień. ${DISCLAIMER}</p>
      ${start > firstKey ? `<p>Zapiski prowadzone od ${fmtDate(parseKey(start))}.</p>` : ''}

      <h2>Podsumowanie</h2>
      <table>
        <thead><tr><th>Okres</th>${RATINGS.map(r => `<th class="num">${r.plural}</th>`).join('')}<th class="num">Bez oceny</th></tr></thead>
        <tbody>${sumRow('Ostatnie 14 dni', c14)}${sumRow('Ostatnie 30 dni', c30)}</tbody>
      </table>

      <h2>Dzień po dniu</h2>
      <div class="two-col">${dayTable(k30.slice(0, 15))}${dayTable(k30.slice(15))}</div>

      <h2>Ulubione rzeczy: czy nadal się zdarzają</h2>
      ${weeks.length ? reviewTable(weeks) + '<p class="wk">Kolumny to tygodnie, podpisane datą poniedziałku. „–” oznacza brak odpowiedzi.</p>'
        : `<p>Ulubione rzeczy: ${state.pet.loves.map(esc).join(', ') || 'nie wpisano'}. W tym okresie nie zrobiono przeglądu tygodniowego.</p>`}

      <h2>Pytania i uwagi do wizyty</h2>
      <div class="lines"><div></div><div></div><div></div><div></div></div>
    </article>`;
  $('#print-btn', el).addEventListener('click', () => window.print());
}

const RENDER = {
  setup: renderSetup,
  dzis: renderDzis,
  kalendarz: renderKalendarz,
  bilans: renderBilans,
  tydzien: renderTydzien,
  wiecej: renderWiecej,
  druk: renderDruk,
};

/* ---------- Pliki: .ics, eksport, import ---------- */

function download(text, filename, type) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

const slug = s => s.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'zwierzak';

function icsText(s) {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}
function icsFold(line) {
  const enc = new TextEncoder();
  let out = '', bytes = 0;
  for (const ch of line) {
    const b = enc.encode(ch).length;
    if (bytes + b > 74) { out += '\r\n '; bytes = 1; }
    out += ch;
    bytes += b;
  }
  return out;
}

function downloadICS() {
  const [hh, mm] = state.reminder.split(':');
  const t = today();
  const dtStart = `${t.getFullYear()}${pad(t.getMonth() + 1)}${pad(t.getDate())}T${hh}${mm}00`;
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const url = location.href.split('#')[0];
  const title = `Ocena dnia: ${state.pet.name}`;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Dobre dni zle dni//PL',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:dobre-dni-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@lokalnie`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${dtStart}`,
    'DURATION:PT5M',
    'RRULE:FREQ=DAILY',
    `SUMMARY:${icsText(title)}`,
    `DESCRIPTION:${icsText('Dobry, taki sobie czy zły? Jedno stuknięcie w aplikacji Dobre dni, złe dni.' + (url.startsWith('http') ? '\n' + url : ''))}`,
    ...(url.startsWith('http') ? [`URL:${url}`] : []),
    'TRANSP:TRANSPARENT',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${icsText(title)}`,
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  download(lines.map(icsFold).join('\r\n') + '\r\n', 'przypomnienie-ocena-dnia.ics', 'text/calendar;charset=utf-8');
}

function exportJSON() {
  state.lastExport = new Date().toISOString();
  save();
  const data = { ...state, app: 'dobre-dni-zle-dni' };
  download(JSON.stringify(data, null, 2), `dobre-dni-${slug(state.pet ? state.pet.name : '')}-${keyOf(today())}.json`, 'application/json');
  if (currentView === 'wiecej') renderWiecej();
}

function importFile(file) {
  const reader = new FileReader();
  reader.onload = () => {
    let s = null;
    try { s = validate(JSON.parse(reader.result)); } catch (e) { s = null; }
    if (!s || !s.pet) { alert('Ten plik nie wygląda na kopię z aplikacji Dobre dni, złe dni.'); return; }
    const n = Object.keys(s.days).length;
    const msg = state.pet
      ? `Wczytać kopię (${s.pet.name}, ocen: ${n})? Obecne dane na tym urządzeniu zostaną zastąpione.`
      : `Wczytać kopię (${s.pet.name}, ocen: ${n})?`;
    if (!confirm(msg)) return;
    state = s;
    calMonth = null;
    if (save()) { requestPersistence(); go('dzis'); }
  };
  reader.onerror = () => alert('Nie udało się odczytać pliku.');
  reader.readAsText(file);
}

/* ---------- Zdarzenia globalne ---------- */

document.addEventListener('click', e => {
  const day = e.target.closest('[data-open-day]');
  if (day && !day.disabled) { openDay(day.dataset.openDay); return; }
  const cal = e.target.closest('[data-cal]');
  if (cal && !cal.disabled) {
    calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + Number(cal.dataset.cal), 1);
    renderKalendarz();
  }
});

document.addEventListener('change', e => {
  if (e.target.matches('[data-import]') && e.target.files && e.target.files[0]) {
    importFile(e.target.files[0]);
    e.target.value = '';
  }
});

window.addEventListener('hashchange', route);

// Aplikacja zostawiona otwarta przez noc: po powrocie pokaż nowy dzień.
let lastDay = keyOf(today());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  const now = keyOf(today());
  if (now !== lastDay) { lastDay = now; calMonth = null; if (!dialog.open) route(); }
});

// Zmiany z innej karty tej samej przeglądarki.
window.addEventListener('storage', e => {
  if (e.key !== STORE_KEY) return;
  state = load();
  if (!dialog.open) route();
});

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

route();
