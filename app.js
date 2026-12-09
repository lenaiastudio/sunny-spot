/* Sunny Spot (wcześniej „Dobre dni, złe dni”) — logika aplikacji.
   Bez zależności. Dane wyłącznie w tym telefonie (localStorage). Rysunki i ikony: art.js. */
'use strict';

/* ---------- Stałe ---------- */

// Klucz pochodzi z pierwszej nazwy aplikacji. Nie zmieniać: dzięki niemu notatki zapisane pod starym
// adresem są widoczne pod nowym w tej samej przeglądarce (ten sam serwer lenaiastudio.github.io).
const STORE_KEY = 'dobre-dni.v1';
const RATINGS = [
  { id: 'good', label: 'Dobry', many: 'dobre' },
  { id: 'meh', label: 'Taki sobie', many: 'takie sobie' },
  { id: 'bad', label: 'Zły', many: 'złe' },
];
const R = Object.fromEntries(RATINGS.map(r => [r.id, r]));
const MONTHS = ['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień'];
const MONTHS_GEN = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
const MONTHS_LOC = ['styczniu', 'lutym', 'marcu', 'kwietniu', 'maju', 'czerwcu', 'lipcu', 'sierpniu', 'wrześniu', 'październiku', 'listopadzie', 'grudniu'];
const WD_FULL = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];
const WD_SHORT = ['Nd', 'Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So'];
const WD_HEAD = ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd'];
const PURPOSE = 'Notatki do rozmowy z weterynarzem.';
// „Diagnozę stawia lekarz” stoi osobno: podświetlona plakietka w bezszeryfowym kroju, z ikoną stetoskopu.
// Zapisane jednym ciągiem obok PURPOSE oba zdania czytałyby się jak zestawienie „A, nie B”.
const vetNote = (cls = '') => `<p class="vet-note ${cls}">${ICON.stetho}<span>Diagnozę stawia lekarz</span></p>`;
const disclaimer = () => `<div class="disclaimer"><p class="footnote">${PURPOSE}</p>${vetNote()}</div>`;
const KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
const PHOTO_MAX = 640;

const HOW_TO_RATE = `
  <p><strong>Dobry</strong> dzień przypomina dawne dni. Zwierzę je z apetytem i chętnie obserwuje, co się dzieje w domu.</p>
  <p><strong>Taki sobie</strong> dzień jest trochę słabszy niż zwykle, na przykład z mniejszym apetytem albo z większą sennością.</p>
  <p>W <strong>złym</strong> dniu przeważają trudne chwile. Widać ból albo niepokój, zwierzę nie chce jeść, ma kłopot z oddychaniem, wstawaniem albo załatwianiem się.</p>
  <p>Wystarczy pierwsze odczucie. Wpis da się później zmienić.</p>`;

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
const dayWord = n => (n === 1 ? 'dzień' : 'dni');

/* ---------- Telefon i przeglądarka ---------- */

const UA = navigator.userAgent || '';
const IS_IOS = /iPhone|iPad|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const IS_ANDROID = /Android/i.test(UA);
const IS_MOBILE = IS_IOS || IS_ANDROID;
const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let installPrompt = null;

/* ---------- Dane ---------- */

function blank() {
  return {
    version: 1,
    pet: null,
    days: {},
    reviews: {},
    reminder: '20:00',
    lastExport: null,
    created: keyOf(today()),
    ui: { firstStepsHidden: false, reminderAdded: false, backupNudgeAt: null },
  };
}

function validate(s) {
  if (!s || typeof s !== 'object' || s.version !== 1 || typeof s.days !== 'object' || s.days === null) return null;
  const out = blank();
  if (s.pet && typeof s.pet.name === 'string' && s.pet.name.trim()) {
    const photo = s.pet.photo;
    out.pet = {
      name: s.pet.name.trim().slice(0, 40),
      species: s.pet.species === 'kot' ? 'kot' : 'pies',
      loves: Array.isArray(s.pet.loves) ? s.pet.loves.filter(x => typeof x === 'string' && x.trim()).map(x => x.trim().slice(0, 60)).slice(0, 5) : [],
      photo: typeof photo === 'string' && /^data:image\/(jpeg|png|webp);base64,/.test(photo) && photo.length < 2500000 ? photo : null,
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
  if (s.ui && typeof s.ui === 'object') {
    out.ui.firstStepsHidden = s.ui.firstStepsHidden === true;
    out.ui.reminderAdded = s.ui.reminderAdded === true;
    if (typeof s.ui.backupNudgeAt === 'string') out.ui.backupNudgeAt = s.ui.backupNudgeAt;
  }
  return out;
}

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) { const s = validate(JSON.parse(raw)); if (s) return s; }
  } catch (e) { /* uszkodzone dane: zaczynamy od zera */ }
  return blank();
}

function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
    return true;
  } catch (e) {
    alert('Nie udało się zapisać w telefonie. Możliwe, że pamięć przeglądarki jest pełna albo włączony jest tryb prywatny. Jeśli dodano duże zdjęcie, spróbuj innego.');
    return false;
  }
}

function requestPersistence() {
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}

/** Pierwszy dzień notatek: dzień założenia profilu albo najwcześniejszy wpis. */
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

function recentNotes(exceptKey) {
  const seen = new Set(), out = [];
  for (const k of Object.keys(state.days).sort().reverse()) {
    if (k === exceptKey) continue;
    const n = state.days[k].note;
    if (n && !seen.has(n.toLowerCase())) {
      seen.add(n.toLowerCase());
      out.push(n);
      if (out.length >= 6) break;
    }
  }
  return out;
}

let state = load();

/* ---------- Nawigacja ---------- */

const VIEWS = ['witaj', 'start', 'dzis', 'kalendarz', 'podsumowanie', 'tydzien', 'wiecej', 'pomoc', 'druk'];
const TAB_OF = { dzis: 'dzis', kalendarz: 'kalendarz', podsumowanie: 'podsumowanie', tydzien: 'podsumowanie', wiecej: 'wiecej', pomoc: 'wiecej' };
const ALIASES = { bilans: 'podsumowanie' };
let currentView = null;
let previousView = null;

function parseHash() {
  const [v = '', sub = ''] = location.hash.slice(1).split('/');
  return { v: ALIASES[v] || v, sub };
}

function route() {
  if (dialog.open) { dialogKey = null; dialog.close(); }
  let { v, sub } = parseHash();
  if (!state.pet) { if (v !== 'start' && v !== 'pomoc') v = 'witaj'; }
  else if (!VIEWS.includes(v) || v === 'witaj' || v === 'start') v = 'dzis';

  for (const id of VIEWS) $('#view-' + id).hidden = id !== v;
  const showTabs = !!state.pet && v !== 'druk';
  $('#tabs').hidden = !showTabs;
  document.body.classList.toggle('no-tabs', !showTabs);
  document.querySelectorAll('#tabs a').forEach(a => {
    if (a.dataset.tab === TAB_OF[v]) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  document.body.dataset.view = v;

  const changed = v !== currentView;
  if (changed) { previousView = currentView; window.scrollTo(0, 0); }
  currentView = v;
  RENDER[v]();

  const el = $('#view-' + v);
  if (changed) { el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter'); }
  if (sub) {
    const target = document.getElementById(sub);
    if (target) {
      if (target.tagName === 'DETAILS') target.open = true;
      requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
    }
  }
}

function go(v) {
  if (location.hash === '#' + v) route();
  else location.hash = v;
}

function rerender() {
  if (currentView && !dialog.open) RENDER[currentView]();
}

/* ---------- Ocena dnia ---------- */

function savedMessage() {
  const h = new Date().getHours();
  return h >= 18 || h < 5 ? 'Zapisane. Dobrej nocy.' : 'Zapisane. Wpis możesz zmienić w każdej chwili.';
}

function mountRater(slot, k, { onChange, inDialog } = {}) {
  const d = state.days[k];
  slot.innerHTML = `
    <div class="rater" role="group" aria-label="Jak minął dzień">
      ${RATINGS.map(r => `
        <button type="button" class="rate rate-${r.id}" data-r="${r.id}" aria-pressed="${!!d && d.r === r.id}">
          <span class="tick" aria-hidden="true">${ICON.check}</span>
          ${W[r.id]}<span>${r.label}</span>
        </button>`).join('')}
    </div>
    <div class="note-wrap" ${d ? '' : 'hidden'}>
      <label class="field">
        <span class="label">Jedno słowo <span class="muted" style="font-weight:400">(jeśli chcesz)</span></span>
        <input type="text" maxlength="30" autocomplete="off" autocapitalize="none" enterkeyhint="done"
          placeholder="np. apetyt albo spacer" value="${esc(d ? d.note : '')}">
      </label>
      <div class="chips" aria-label="Ostatnio użyte słowa"></div>
    </div>
    <p class="saved" aria-live="polite"></p>`;

  const input = $('input', slot);
  const msg = $('.saved', slot);
  const wrap = $('.note-wrap', slot);
  const chips = $('.chips', slot);

  const drawChips = () => {
    const cur = state.days[k] ? state.days[k].note.toLowerCase() : '';
    const list = recentNotes(k).filter(n => n.toLowerCase() !== cur);
    chips.innerHTML = list.map(n => `<button type="button" class="chip">${esc(n)}</button>`).join('');
    chips.hidden = !list.length;
  };
  drawChips();

  slot.querySelectorAll('.rate').forEach(btn => btn.addEventListener('click', () => {
    const prev = state.days[k];
    state.days[k] = { r: btn.dataset.r, note: prev ? prev.note : '' };
    if (!save()) { if (prev) state.days[k] = prev; else delete state.days[k]; return; }
    slot.querySelectorAll('.rate').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    wrap.hidden = false;
    msg.textContent = inDialog ? 'Zapisane.' : savedMessage();
    if (onChange) onChange();
  }));

  input.addEventListener('input', () => {
    if (!state.days[k]) return;
    state.days[k].note = input.value.trim();
    save();
  });
  input.addEventListener('change', () => {
    if (!state.days[k]) return;
    msg.textContent = input.value.trim() ? 'Słowo zapisane.' : 'Słowo usunięte.';
    drawChips();
    if (onChange) onChange();
  });
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); input.blur(); }
  });
  chips.addEventListener('click', e => {
    const c = e.target.closest('.chip');
    if (!c || !state.days[k]) return;
    input.value = c.textContent;
    state.days[k].note = c.textContent;
    if (!save()) return;
    msg.textContent = 'Słowo zapisane.';
    drawChips();
    if (onChange) onChange();
  });
}

/* ---------- Okno dnia ---------- */

const dialog = $('#day-dialog');
let dialogKey = null;

function openDay(k) {
  if (k > keyOf(today())) return;
  dialogKey = k;
  const d = parseKey(k);
  $('#dd-title').textContent = fmtLong(d) + (d.getFullYear() !== today().getFullYear() ? ' ' + d.getFullYear() : '');
  mountDialogRater();
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');
}

function mountDialogRater() {
  const clear = $('#dd-clear');
  clear.hidden = !state.days[dialogKey];
  mountRater($('.rater-slot', dialog), dialogKey, { inDialog: true, onChange: () => { clear.hidden = !state.days[dialogKey]; } });
}

$('#dd-clear').addEventListener('click', () => {
  if (!dialogKey || !state.days[dialogKey]) return;
  delete state.days[dialogKey];
  save();
  mountDialogRater();
  $('.saved', dialog).textContent = 'Wpis usunięty.';
});
dialog.addEventListener('close', () => { dialogKey = null; if (currentView) RENDER[currentView](); });
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });

/* ---------- Wspólne fragmenty ---------- */

function avatarHTML(pet, cls = '') {
  return `<div class="avatar ${cls}">${pet && pet.photo ? `<img src="${pet.photo}" alt="">` : ICON.paw}</div>`;
}

function dayLabel(k, start, tk) {
  const d = parseKey(k), e = state.days[k];
  const what = k > tk ? 'jeszcze nie było' : e ? R[e.r].label.toLowerCase() : k < start ? 'przed rozpoczęciem notatek' : 'bez wpisu';
  return `${fmtLong(d)}: ${what}${e && e.note ? ', ' + e.note : ''}`;
}

function dayCell(k, start, tk) {
  const d = parseKey(k), e = state.days[k];
  const future = k > tk, pre = !e && k < start;
  const cls = ['day', e ? 'r-' + e.r : '', future ? 'future' : '', pre ? 'pre' : '', k === tk ? 'today' : ''].join(' ');
  return `<button type="button" class="${cls}" data-open-day="${k}" ${future ? 'disabled' : ''} aria-label="${esc(dayLabel(k, start, tk))}"${k === tk ? ' aria-current="date"' : ''}>
    <span class="n" aria-hidden="true">${d.getDate()}</span>${e ? W[e.r] : ''}${e && e.note ? '<span class="note-dot" aria-hidden="true"></span>' : ''}</button>`;
}

function weekStrip(end) {
  const tk = keyOf(today()), start = startKey();
  return `<ol class="week">${rangeKeys(end, 7).map(k => {
    const d = parseKey(k), e = state.days[k];
    return `<li><button type="button" class="wcell ${e ? 'r-' + e.r : ''} ${k === tk ? 'today' : ''}" data-open-day="${k}" aria-label="${esc(dayLabel(k, start, tk))}">
      <span class="wd" aria-hidden="true">${k === tk ? 'Dziś' : WD_SHORT[d.getDay()]}</span>${e ? W[e.r] : W.none}</button></li>`;
  }).join('')}</ol>`;
}

// Dopełnia ostatni wiersz siatki pustymi polami, żeby linie kalendarza się domykały.
function padRow(cells) {
  while (cells.length % 7) cells.push('<div aria-hidden="true"></div>');
}

function miniGrid(keys, start) {
  const tk = keyOf(today());
  const off = (parseKey(keys[0]).getDay() + 6) % 7;
  const cells = WD_HEAD.map(w => `<div class="wdh" aria-hidden="true">${w}</div>`);
  for (let i = 0; i < off; i++) cells.push('<div></div>');
  for (const k of keys) cells.push(dayCell(k, start, tk));
  padRow(cells);
  return `<div class="cal mini">${cells.join('')}</div>`;
}

function statTiles(c) {
  return `<div class="tiles">
    ${RATINGS.map(r => `<div class="tile t-${r.id}">${W[r.id]}<span class="num">${c[r.id]}</span><span class="lbl">${r.many}</span></div>`).join('')}
    <div class="tile">${W.none}<span class="num">${c.none}</span><span class="lbl">bez wpisu</span></div>
  </div>`;
}

function periodBlock(title, keys, start, hint) {
  const c = countKeys(keys, start);
  return `<section class="card">
    <div class="center"><h2>${title}</h2><p class="muted small">${fmtRange(keys)}${hint ? '<br>' + hint : ''}</p></div>
    ${miniGrid(keys, start)}
    ${statTiles(c)}
    ${c.pre ? `<p class="hint">Notatki zaczynają się ${fmtDay(parseKey(start))}. Wcześniejszych ${c.pre} ${dayWord(c.pre)} nie liczymy.</p>` : ''}
  </section>`;
}

function reviewTable(weeks) {
  const texts = [...state.pet.loves];
  for (const w of weeks) for (const i of state.reviews[w].items) if (!texts.includes(i.t)) texts.push(i.t);
  const head = weeks.map(w => `<th scope="col">${fmtNum(parseKey(w))}</th>`).join('');
  const rows = texts.map(t => `<tr><th scope="row">${esc(t)}</th>${weeks.map(w => {
    const it = state.reviews[w].items.find(i => i.t === t);
    const v = it ? it.v : undefined;
    return `<td class="${v === true ? 'yes' : v === false ? 'no' : ''}">${v === true ? 'tak' : v === false ? 'nie' : '–'}</td>`;
  }).join('')}</tr>`).join('');
  return `<div class="table-wrap"><table><thead><tr><th scope="col">Tydzień od</th>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
}

function installHelp() {
  if (isStandalone()) return `<p class="row" style="gap:8px">${ICON.check}<span>Aplikacja jest już na ekranie telefonu.</span></p>`;
  if (installPrompt) {
    return `<p>Aplikacja pojawi się na ekranie telefonu obok innych.</p>
      <button type="button" class="btn primary" data-action="install">${ICON.plusSquare}Dodaj do ekranu telefonu</button>`;
  }
  if (IS_IOS) {
    return `<ol class="plain">
        <li>Otwórz Sunny Spot w Safari.</li>
        <li>Stuknij <span class="kbd">${ICON.share}Udostępnij</span> na dole ekranu.</li>
        <li>Przewiń listę i wybierz <strong>Do ekranu początkowego</strong>.</li>
        <li>Stuknij <strong>Dodaj</strong>. Od teraz otwieraj notatki ikoną z ekranu.</li>
      </ol>
      <p class="hint">Na iPhonie notatki w Safari i w aplikacji na ekranie zapisują się osobno. Najlepiej używać tylko ikony z ekranu. Jeśli masz już wpisy w Safari, zapisz kopię i wczytaj ją w aplikacji.</p>`;
  }
  if (IS_ANDROID) {
    return `<ol class="plain">
        <li>Otwórz menu przeglądarki <span class="kbd">${ICON.dots}</span> w prawym górnym rogu.</li>
        <li>Wybierz <strong>Dodaj do ekranu głównego</strong> albo <strong>Zainstaluj aplikację</strong>.</li>
        <li>Potwierdź. Ikona pojawi się obok innych aplikacji.</li>
      </ol>`;
  }
  return `<p>Najwygodniej korzystać z telefonu. Otwórz w nim adres poniżej i dodaj ikonę do ekranu.</p>
    <p class="url">${esc(location.href.split('#')[0])}</p>`;
}

function reminderHelp() {
  if (IS_IOS) {
    return `<ol class="plain">
      <li>Stuknij „Dodaj przypomnienie do kalendarza”.</li>
      <li>Pojawi się podgląd wydarzenia. Wybierz <strong>Dodaj wszystko</strong> albo <strong>Dodaj do kalendarza</strong>.</li>
      <li>Jeśli telefon pobierze plik bez podglądu, otwórz go z listy pobranych plików.</li>
    </ol>`;
  }
  if (IS_ANDROID) {
    return `<ol class="plain">
      <li>Stuknij „Dodaj przypomnienie do kalendarza”. Pobierze się mały plik.</li>
      <li>Otwórz go z powiadomienia albo z folderu Pobrane i wybierz Kalendarz.</li>
      <li>Zatwierdź dodanie wydarzenia.</li>
    </ol>
    <p class="hint">Jeśli telefon nie proponuje kalendarza, zaimportuj plik w Kalendarzu Google na komputerze (Ustawienia, potem Importuj i eksportuj).</p>`;
  }
  return `<p>Po kliknięciu „Dodaj przypomnienie do kalendarza” pobierze się mały plik. Otworzysz go w kalendarzu na komputerze, na przykład w Outlooku albo w Kalendarzu Google. Jeśli kalendarz synchronizuje się z telefonem, przypomnienie pojawi się też w telefonie.</p>`;
}

/* ---------- Formularz profilu ---------- */

function profileFormHTML(pet, submitLabel) {
  const loves = (pet ? pet.loves : []).concat(['', '', '', '', '']).slice(0, 5);
  const ph = ['np. spacer wokół bloku', 'np. witanie przy drzwiach', 'np. kawałek sera', 'np. drzemka na słońcu', 'np. zabawa piłką'];
  const isCat = pet && pet.species === 'kot';
  return `<form class="stack profile-form" novalidate>
    <label class="field"><span class="label">Imię</span>
      <input type="text" name="name" required maxlength="40" autocomplete="off" autocapitalize="words" value="${esc(pet ? pet.name : '')}"></label>

    <fieldset class="field"><legend>Pies czy kot?</legend>
      <div class="choices">
        <label class="choice"><input type="radio" name="species" value="pies" ${isCat ? '' : 'checked'}><span>${ART.dogPlain}Pies</span></label>
        <label class="choice"><input type="radio" name="species" value="kot" ${isCat ? 'checked' : ''}><span>${ART.catPlain}Kot</span></label>
      </div>
    </fieldset>

    <div class="field">
      <span class="label">Zdjęcie <span class="muted" style="font-weight:400">(jeśli chcesz)</span></span>
      <div class="photo-pick">
        <div class="photo-preview">${avatarHTML(pet, 'big')}</div>
        <div class="stack">
          <label class="btn">${ICON.camera}<span class="photo-label">${pet && pet.photo ? 'Zmień zdjęcie' : 'Dodaj zdjęcie'}</span><input type="file" accept="image/*" hidden name="photo"></label>
          <button type="button" class="btn quiet" data-photo-remove ${pet && pet.photo ? '' : 'hidden'}>Usuń zdjęcie</button>
        </div>
      </div>
      <p class="hint">Zdjęcie zostaje w telefonie. Pojawi się na ekranie Dziś i na stronie dla weterynarza.</p>
    </div>

    <hr class="rule">

    <fieldset class="field"><legend>Pięć rzeczy, które lubi</legend>
      <p class="hint" style="margin-bottom:6px">Zwykłe codzienne przyjemności, na przykład spacer albo ulubiony smakołyk. Raz w tygodniu zaznaczysz, które nadal się zdarzają.</p>
      <div class="loves">
        ${loves.map((l, i) => `<label><span class="num" aria-hidden="true">${i + 1}</span>
          <input type="text" name="love" maxlength="60" autocomplete="off" aria-label="Ulubiona rzecz ${i + 1}" placeholder="${ph[i]}" value="${esc(l)}"></label>`).join('')}
      </div>
    </fieldset>

    <p class="error" role="alert" hidden></p>
    <button class="btn primary wide" type="submit">${submitLabel}</button>
    <p class="saved" aria-live="polite"></p>
  </form>`;
}

function readPhoto(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, PHOTO_MAX / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.naturalWidth * s));
      c.height = Math.max(1, Math.round(img.naturalHeight * s));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Nie udało się odczytać zdjęcia')); };
    img.src = url;
  });
}

function bindProfileForm(root, onDone) {
  const form = $('.profile-form', root);
  const err = $('.error', form);
  let photo = state.pet ? state.pet.photo : null;

  const showPhoto = () => {
    $('.photo-preview', form).innerHTML = avatarHTML({ photo }, 'big');
    $('.photo-label', form).textContent = photo ? 'Zmień zdjęcie' : 'Dodaj zdjęcie';
    $('[data-photo-remove]', form).hidden = !photo;
  };

  form.querySelector('[name="photo"]').addEventListener('change', async e => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!f) return;
    try { photo = await readPhoto(f); showPhoto(); }
    catch (x) { err.textContent = 'Nie udało się wczytać zdjęcia. Spróbuj z innym.'; err.hidden = false; }
  });
  $('[data-photo-remove]', form).addEventListener('click', () => { photo = null; showPhoto(); });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = form.elements.name.value.trim();
    const loves = [...form.querySelectorAll('[name="love"]')].map(i => i.value.trim()).filter(Boolean);
    const species = form.querySelector('[name="species"]:checked').value;
    err.hidden = true;
    if (!name) { err.textContent = 'Wpisz imię.'; err.hidden = false; form.elements.name.focus(); return; }
    if (!loves.length) { err.textContent = 'Wpisz przynajmniej jedną ulubioną rzecz. Resztę można dodać później.'; err.hidden = false; form.querySelector('[name="love"]').focus(); return; }
    const isNew = !state.pet;
    const prev = state.pet;
    state.pet = { name, species, loves, photo };
    if (isNew) state.created = keyOf(today());
    if (!save()) { state.pet = prev; return; }
    if (isNew) requestPersistence();
    onDone(form);
  });
}

/* ---------- Ilustracje ---------- */

// Obrazy z Ideogram (opis w IDEOGRAM.md), zależne od zwierzęcia z profilu. Papier każdego obrazu
// ma kolor powierzchni, na której leży (on): page to tło strony, card to karta, soft to miękka ramka.
// Każde miejsce ma wersję z psem i z kotem. Gdyby którejś brakowało, nie ma obrazu zamiast obcego zwierzęcia.
const ILLU = {
  pomoc: {
    pies: { src: 'img/pomoc-pies.jpg', w: 1200, h: 900, on: 'page', alt: 'Rysunek: dłoń spoczywa na głowie starego psa, który z zadowoleniem przymyka oczy.' },
    kot: { src: 'img/pomoc-kot.jpg', w: 1200, h: 900, on: 'page', alt: 'Rysunek: rudy kot siedzi spokojnie na parapecie obok doniczki.' },
  },
  tydzien: {
    pies: { src: 'img/tydzien-pies.jpg', w: 1200, h: 600, on: 'page', alt: 'Rysunek: stary pies na spokojnym spacerze, obok idzie człowiek.' },
    kot: { src: 'img/tydzien-kot.jpg', w: 1200, h: 600, on: 'page', alt: 'Rysunek: rudy kot z zadowoloną miną wygrzewa się w plamie słońca obok kłębka włóczki.' },
  },
  wieczor: {
    pies: { src: 'img/wieczor-pies.jpg', w: 1200, h: 600, on: 'card', alt: 'Rysunek: filiżanka herbaty i notes, za nimi odpoczywa stary pies.' },
    kot: { src: 'img/wieczor-kot.jpg', w: 1200, h: 600, on: 'card', alt: 'Rysunek: filiżanka herbaty i notes, obok na poduszce odpoczywa rudy kot.' },
  },
  weterynarz: {
    pies: { src: 'img/weterynarz-pies.jpg', w: 1200, h: 800, on: 'soft', alt: 'Rysunek: rozmowa z weterynarzem nad kartką z notatkami, stary pies z pogodną miną leży obok.' },
    kot: { src: 'img/weterynarz-kot.jpg', w: 1200, h: 800, on: 'soft', alt: 'Rysunek: rozmowa z weterynarzem nad kartką z notatkami, rudy kot siedzi spokojnie na kolanach.' },
  },
};

function illustration(place) {
  const it = state.pet && ILLU[place][state.pet.species];
  if (!it) return '';
  const cls = ['illu', it.on === 'page' ? 'grain' : '', it.h / it.w > 0.7 ? 'tall' : ''].filter(Boolean).join(' ');
  return `<figure class="${cls}"><img src="${it.src}" width="${it.w}" height="${it.h}" decoding="async" alt="${it.alt}"></figure>`;
}

/* ---------- Ekran powitalny ---------- */

function renderWitaj() {
  const el = $('#view-witaj');
  const iosBrowser = IS_IOS && !isStandalone();
  el.innerHTML = `
    <figure class="illu grain"><img src="img/powitanie.jpg" width="1200" height="600" decoding="async"
      alt="Rysunek: stary pies z siwym pyskiem leży na kocu, obok śpi zwinięty kot."></figure>
    <header class="stack" style="gap:10px">
      <div>
        <p class="kicker">Dziennik dobrych i złych dni</p>
        <h1 lang="en" style="font-size:2.3rem">Sunny Spot</h1>
      </div>
      <p class="lead"><em>${PURPOSE}</em></p>
      ${vetNote()}
    </header>
    <div class="prose center">
      <p>Opieka nad starym albo chorym zwierzęciem jest trudna. Dni zlewają się ze sobą, a jeden zły wieczór potrafi przesłonić cały spokojny tydzień.</p>
      <p>Po kilku tygodniach krótkich wpisów widać, jak było naprawdę, i łatwiej rozmawiać z weterynarzem oraz z bliskimi.</p>
    </div>

    <section class="card">
      <h2>Jak korzystać z aplikacji</h2>
      <ol class="steps">
        <li><span class="badge">${W.good}</span><div><strong>Co wieczór</strong>Zaznaczasz, czy dzień był dobry, taki sobie czy zły. Zajmuje kilka sekund.</div></li>
        <li><span class="badge">${ICON.heart}</span><div><strong>Raz w tygodniu</strong>Sprawdzasz, które ulubione rzeczy nadal się zdarzają.</div></li>
        <li><span class="badge">${ICON.doc}</span><div><strong>Przed wizytą</strong>Pokazujesz weterynarzowi stronę z ostatnimi 30 dniami.</div></li>
      </ol>
    </section>

    <section class="soft">
      <div class="section-title">${ICON.lock}<h2 class="h3">Notatki zostają u ciebie</h2></div>
      <p>Wszystko zapisuje się wyłącznie w telefonie, bez konta i logowania. Notatki widzisz tylko ty.</p>
    </section>

    ${iosBrowser ? `
    <section class="soft peach" id="iphone">
      <div class="section-title">${ICON.phone}<h2 class="h3">Na iPhonie zacznij od ikony na ekranie</h2></div>
      <p>Dodaj aplikację do ekranu początkowego i otwieraj ją stamtąd. Safari i ikona na ekranie zapisują notatki osobno.</p>
      ${installHelp()}
    </section>` : ''}

    <a class="btn primary wide" href="#start">Zaczynamy</a>
    <p class="center muted small">Masz kopię z innego telefonu?
      <label class="linkish">Wczytaj ją<input type="file" accept=".json,application/json" hidden data-import></label></p>
    <p class="center small"><a href="#pomoc">Pytania i pomoc</a></p>`;
}

function renderStart() {
  const el = $('#view-start');
  el.innerHTML = `
    <a class="back" href="#witaj">${ICON.left}Wróć</a>
    <header class="stack" style="gap:8px">
      <h1>O kim będą notatki?</h1>
      <p class="lead">Kilka informacji na początek. Wszystko można później zmienić.</p>
    </header>
    <section class="card">${profileFormHTML(null, 'Gotowe, zaczynamy')}</section>`;
  bindProfileForm(el, () => go('dzis'));
}

/* ---------- Dziś ---------- */

function firstStepsHTML() {
  if (state.ui.firstStepsHidden) return '';
  const homeDone = isStandalone();
  const remDone = state.ui.reminderAdded;
  if (homeDone && remDone) return '';
  const homeAction = installPrompt
    ? '<button type="button" class="linkish" data-action="install">Dodaj teraz</button>'
    : '<a href="#wiecej/ekran">Zobacz, jak dodać</a>';
  return `<section class="soft peach" aria-labelledby="fs-title">
    <h2 class="h3" id="fs-title">Na początek</h2>
    <p>Z ikoną i przypomnieniem łatwiej pamiętać o wieczornym wpisie.</p>
    <ul class="todo">
      <li class="${homeDone ? 'done' : ''}">${homeDone ? ICON.check : ICON.phone}
        <div><strong>Ikona na ekranie telefonu</strong>${homeDone ? '<span class="muted">Gotowe.</span>' : homeAction}</div></li>
      <li class="${remDone ? 'done' : ''}">${remDone ? ICON.check : ICON.bell}
        <div><strong>Wieczorne przypomnienie</strong>${remDone ? '<span class="muted">Dodane do kalendarza.</span>' : '<a href="#wiecej/przypomnienie">Ustaw godzinę</a>'}</div></li>
    </ul>
    <button type="button" class="btn quiet" data-action="hide-first-steps" style="align-self:flex-start;padding-left:0">Ukryj</button>
  </section>`;
}

function backupNudgeHTML() {
  if (Object.keys(state.days).length < 14) return '';
  const old = iso => !iso || Date.now() - new Date(iso).getTime() > 30 * 864e5;
  if (!old(state.lastExport) || !old(state.ui.backupNudgeAt)) return '';
  return `<section class="soft">
    <div class="section-title">${ICON.download}<h2 class="h3">Kopia notatek</h2></div>
    <p>Notatki są zapisane wyłącznie w telefonie. Raz na jakiś czas zapisz kopię na wypadek zgubienia albo wymiany telefonu.</p>
    <div class="row">
      <button type="button" class="btn" data-action="export">Zapisz kopię</button>
      <button type="button" class="btn quiet" data-action="snooze-backup">Nie teraz</button>
    </div>
  </section>`;
}

function reviewCardHTML() {
  if (!state.pet.loves.length) return '';
  if (state.reviews[keyOf(mondayOf(today()))]) {
    return `<p class="muted small center">Cotygodniowy przegląd ulubionych rzeczy jest zrobiony. <a href="#tydzien">Zmień</a></p>`;
  }
  return `<section class="soft">
    <div class="section-title">${ICON.heart}<h2 class="h3">Przegląd ulubionych rzeczy</h2></div>
    <p>Zaznacz, które ulubione rzeczy nadal się zdarzają. Zajmie minutę.</p>
    <a class="btn" href="#tydzien">Zaczynam</a>
  </section>`;
}

function renderDzis() {
  const el = $('#view-dzis');
  const t = today(), k = keyOf(t), yk = keyOf(addDays(t, -1));
  const missingYesterday = !state.days[yk] && startKey() <= yk;

  el.innerHTML = `
    <header class="top">
      ${avatarHTML(state.pet)}
      <div class="titles"><p class="date">${fmtLong(t)}</p><h1>${esc(state.pet.name)}</h1></div>
      <a class="help-btn" href="#pomoc">${ICON.help}<span>Pomoc</span></a>
    </header>

    <section class="card">
      <h2 class="question">Jak minął dzisiejszy dzień?</h2>
      <div class="rater-slot"></div>
      <details class="explain">
        <summary>Nie wiesz, co wybrać?</summary>
        <div class="prose">${HOW_TO_RATE}</div>
      </details>
    </section>

    ${missingYesterday ? `
    <section class="soft">
      <p>Brakuje wpisu z wczoraj. Możesz go dodać teraz.</p>
      <button type="button" class="btn" data-open-day="${yk}">Dodaj wczorajszy dzień</button>
    </section>` : ''}

    ${firstStepsHTML()}
    ${backupNudgeHTML()}
    ${reviewCardHTML()}

    <section class="section center">
      <h2 class="h3">Ostatnie 7 dni</h2>
      <div class="week-slot">${weekStrip(t)}</div>
      <p class="muted small">Stuknij dzień, żeby dodać albo zmienić wpis. Cały miesiąc jest w zakładce Kalendarz.</p>
    </section>

    ${disclaimer()}`;

  mountRater($('.rater-slot', el), k, { onChange: () => { $('.week-slot', el).innerHTML = weekStrip(t); } });
}

/* ---------- Kalendarz ---------- */

let calMonth = null;

function renderKalendarz() {
  const el = $('#view-kalendarz');
  const t = today(), tk = keyOf(t), start = startKey();
  if (!calMonth) calMonth = new Date(t.getFullYear(), t.getMonth(), 1);
  const y = calMonth.getFullYear(), m = calMonth.getMonth();
  const offset = (new Date(y, m, 1).getDay() + 6) % 7;
  const dim = new Date(y, m + 1, 0).getDate();
  const isCurrent = y === t.getFullYear() && m === t.getMonth();
  const prevMonthEnd = keyOf(new Date(y, m, 0));
  const canPrev = prevMonthEnd >= start;

  const cells = WD_HEAD.map(w => `<div class="wdh" aria-hidden="true">${w}</div>`);
  for (let i = 0; i < offset; i++) cells.push('<div></div>');
  const monthKeys = [];
  for (let i = 1; i <= dim; i++) {
    const k = keyOf(new Date(y, m, i));
    if (k <= tk) monthKeys.push(k);
    cells.push(dayCell(k, start, tk));
  }
  padRow(cells);
  const c = countKeys(monthKeys, start);

  el.innerHTML = `
    <header class="stack" style="gap:6px">
      <h1>Kalendarz</h1>
      <p class="lead">Stuknij dowolny dzień, żeby dodać albo zmienić wpis. Brakujące dni da się uzupełnić w każdej chwili.</p>
    </header>
    <section class="card">
      <div class="cal-head">
        <button type="button" class="icon-btn" data-cal="-1" aria-label="Poprzedni miesiąc" ${canPrev ? '' : 'disabled'}>${ICON.left}</button>
        <h2 aria-live="polite">${MONTHS[m]} ${y}</h2>
        <button type="button" class="icon-btn" data-cal="1" aria-label="Następny miesiąc" ${isCurrent ? 'disabled' : ''}>${ICON.right}</button>
      </div>
      <div class="cal">${cells.join('')}</div>
      <div class="legend" aria-hidden="true">
        ${RATINGS.map(r => `<span>${W[r.id]}${r.label.toLowerCase()}</span>`).join('')}
        <span><span class="dot"></span>jest słowo</span>
      </div>
    </section>
    ${monthKeys.length ? `<section class="card"><h2 class="h3 center">W ${MONTHS_LOC[m]}</h2>${statTiles(c)}</section>` : ''}`;
}

/* ---------- Podsumowanie ---------- */

function notesBlock(keys) {
  const withNotes = keys.filter(k => state.days[k] && state.days[k].note).reverse();
  if (!withNotes.length) return '';
  return `<section class="card">
    <h2>Słowa z ostatnich 30 dni</h2>
    <ul class="notes">${withNotes.map(k => {
      const e = state.days[k], d = parseKey(k);
      return `<li><button type="button" data-open-day="${k}">${W[e.r]}
        <span class="d">${fmtDay(d)}, ${WD_SHORT[d.getDay()].toLowerCase()}</span>
        <span class="t">${esc(e.note)}</span></button></li>`;
    }).join('')}</ul>
  </section>`;
}

function renderPodsumowanie() {
  const el = $('#view-podsumowanie');
  const t = today(), start = startKey();
  const k30 = rangeKeys(t, 30), k14 = k30.slice(-14);
  const prev14 = rangeKeys(addDays(t, -14), 14);
  const showPrev = prev14.some(k => state.days[k]);
  const weeks = Object.keys(state.reviews).sort().slice(-6);
  const doneNow = !!state.reviews[keyOf(mondayOf(t))];

  el.innerHTML = `
    <header class="stack" style="gap:6px">
      <h1>Podsumowanie</h1>
      <p class="lead">Ile było dni dobrych, takich sobie i złych w ostatnich tygodniach.</p>
    </header>
    ${periodBlock('Ostatnie 14 dni', k14, start)}
    ${periodBlock('Ostatnie 30 dni', k30, start)}
    ${showPrev ? periodBlock('Wcześniejsze 14 dni', prev14, start, 'Dla porównania z ostatnimi dwoma tygodniami.') : ''}
    ${notesBlock(k30)}
    <section class="card">
      <div class="section-title">${ICON.heart}<h2>Ulubione rzeczy</h2></div>
      ${weeks.length
        ? reviewTable(weeks) + '<p class="hint">Każda kolumna odpowiada jednemu tygodniowi i ma datę jego poniedziałku.</p>'
        : '<p class="prose">Nie ma jeszcze żadnego przeglądu. Pierwszy możesz zrobić od razu.</p>'}
      ${state.pet.loves.length ? `<a class="btn ${doneNow ? '' : 'primary'}" href="#tydzien">${doneNow ? 'Popraw przegląd tygodnia' : 'Zrób przegląd tygodnia'}</a>` : ''}
    </section>
    <section class="soft">
      ${illustration('weterynarz')}
      <div class="section-title">${ICON.doc}<h2 class="h3">Dla weterynarza</h2></div>
      <p>Strona z ostatnimi 30 dniami, gotowa do wydruku albo do pokazania w telefonie.</p>
      <a class="btn primary" href="#druk">Przygotuj stronę</a>
    </section>`;
}

/* ---------- Przegląd tygodnia ---------- */

function renderTydzien() {
  const el = $('#view-tydzien');
  const mon = mondayOf(today()), wk = keyOf(mon), sun = addDays(mon, 6);
  const existing = state.reviews[wk];
  const loves = state.pet.loves;
  const back = previousView && previousView !== 'tydzien' ? previousView : 'dzis';

  if (!loves.length) {
    el.innerHTML = `<header class="stack"><h1>Ulubione rzeczy</h1></header>
      <section class="card"><p>Najpierw wpisz ulubione rzeczy w profilu.</p><a class="btn" href="#wiecej/profil">Przejdź do profilu</a></section>`;
    return;
  }
  const val = t => { const it = existing && existing.items.find(i => i.t === t); return it ? it.v : null; };

  el.innerHTML = `
    <a class="back" href="#${back}">${ICON.left}Wróć</a>
    ${illustration('tydzien')}
    <header class="stack" style="gap:6px">
      <h1>Ulubione rzeczy</h1>
      <p class="muted">Tydzień ${fmtDay(mon)} – ${fmtDay(sun)}</p>
    </header>
    <p class="prose center">Przy każdej rzeczy zaznacz, czy ostatnio nadal się zdarza. Odpowiedzi zostają w notatkach i pomagają zauważyć zmiany.</p>
    <form class="card" id="review-form">
      <div>
      ${loves.map((t, i) => `
        <fieldset class="love">
          <legend>${esc(t)}</legend>
          <div class="seg">
            <label><input class="yes" type="radio" name="l${i}" value="tak" ${val(t) === true ? 'checked' : ''}><span>Tak, nadal</span></label>
            <label><input class="no" type="radio" name="l${i}" value="nie" ${val(t) === false ? 'checked' : ''}><span>Ostatnio nie</span></label>
          </div>
        </fieldset>`).join('')}
      </div>
      <button class="btn primary wide" type="submit">Zapisz</button>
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
    if (save()) go(back);
  });
}

/* ---------- Więcej ---------- */

function renderWiecej() {
  const el = $('#view-wiecej');
  const last = state.lastExport ? fmtDate(new Date(state.lastExport)) : null;
  el.innerHTML = `
    <header class="stack" style="gap:6px">
      <h1>Więcej</h1>
      <p class="lead">Profil, przypomnienie, kopia notatek i pomoc.</p>
    </header>

    <section class="card" id="profil">
      <div class="section-title">${ICON.paw}<h2>Profil</h2></div>
      ${profileFormHTML(state.pet, 'Zapisz zmiany')}
    </section>

    <section class="card" id="przypomnienie">
      ${illustration('wieczor')}
      <div class="section-title">${ICON.bell}<h2>Wieczorne przypomnienie</h2></div>
      <p>Przypomnienie trafia do kalendarza w telefonie jako codzienne wydarzenie o wybranej godzinie.</p>
      <label class="field"><span class="label">O której godzinie?</span><input type="time" id="rem-time" value="${esc(state.reminder)}"></label>
      <button type="button" class="btn primary" data-action="ics">${ICON.calendar}Dodaj przypomnienie do kalendarza</button>
      <div class="soft">${reminderHelp()}</div>
      <p class="hint">Zwykły codzienny alarm w telefonie też się sprawdzi.</p>
    </section>

    <section class="card" id="ekran">
      <div class="section-title">${ICON.phone}<h2>Ikona na ekranie telefonu</h2></div>
      <p>Z ikoną na ekranie aplikacja otwiera się jak każda inna i działa bez internetu.</p>
      ${installHelp()}
    </section>

    <section class="card" id="weterynarz">
      <div class="section-title">${ICON.doc}<h2>Dla weterynarza</h2></div>
      <p>Strona z ostatnimi 30 dniami, gotowa do wydruku albo do pokazania w telefonie.</p>
      <a class="btn" href="#druk">Przygotuj stronę</a>
    </section>

    <section class="card" id="kopia">
      <div class="section-title">${ICON.download}<h2>Kopia notatek</h2></div>
      <p>Notatki są zapisane wyłącznie w przeglądarce, w której je wpisujesz. Po zmianie telefonu albo wyczyszczeniu danych przeglądarki znikną. Kopia mieści się w jednym pliku, który możesz wysłać sobie mailem albo zapisać na Dysku.</p>
      <p class="hint">${last ? `Ostatnia kopia: ${last}.` : 'Nie zapisano jeszcze żadnej kopii.'}</p>
      <div class="row">
        <button type="button" class="btn" data-action="export">${ICON.download}Zapisz kopię</button>
        <label class="btn">${ICON.upload}Wczytaj kopię<input type="file" accept=".json,application/json" hidden data-import></label>
      </div>
    </section>

    <a class="btn wide" href="#pomoc">${ICON.help}Pytania i pomoc</a>

    <section class="soft" id="o-aplikacji">
      <h2 class="h3">O aplikacji</h2>
      <p>Sunny Spot zbiera notatki do rozmowy z weterynarzem. Pokazuje wyłącznie twoje wpisy, bez progów i punktów.</p>
      ${vetNote('left')}
      <p class="hint">Działa bez internetu i bez zakładania konta.</p>
      <button type="button" class="btn danger" data-action="wipe">Usuń wszystkie notatki z telefonu</button>
    </section>`;

  bindProfileForm(el, form => { $('.saved', form).textContent = 'Zapisane.'; });
  $('#rem-time', el).addEventListener('change', e => {
    if (/^\d{2}:\d{2}$/.test(e.target.value)) { state.reminder = e.target.value; save(); }
  });
}

/* ---------- Pomoc ---------- */

function renderPomoc() {
  const el = $('#view-pomoc');
  el.innerHTML = `
    ${state.pet ? '' : `<a class="back" href="#witaj">${ICON.left}Wróć</a>`}
    ${illustration('pomoc')}
    <header class="stack" style="gap:6px">
      <h1>Pomoc</h1>
      <p class="lead">Stuknij pytanie, żeby zobaczyć odpowiedź.</p>
    </header>

    <div class="faq">
      <details id="po-co"><summary>Po co zapisywać dni?</summary><div class="answer prose">
        <p>Kiedy zwierzę jest stare albo chore, dni zlewają się ze sobą. Pamięć podsuwa ostatni trudny wieczór albo jeden dobry poranek i cały obraz się zaciera.</p>
        <p>Krótki wpis co wieczór pozwala po kilku tygodniach zobaczyć, jak było naprawdę. Z notatkami w ręku łatwiej rozmawiać z weterynarzem i z bliskimi.</p>
      </div></details>

      <details id="ocena"><summary>Jak ocenić dzień?</summary><div class="answer prose">${HOW_TO_RATE}</div></details>

      <details id="slowo"><summary>Co wpisać jako jedno słowo?</summary><div class="answer prose">
        <p>Coś, co zapamiętasz z dnia, na przykład apetyt, spacer, wymioty, kaszel albo schody.</p>
        <p>Słowo nie jest obowiązkowe. Ostatnio użyte słowa pojawiają się pod polem, żeby nie trzeba było pisać ich od nowa.</p>
      </div></details>

      <details id="zapomnienie"><summary>Co, jeśli zapomnę o wpisie?</summary><div class="answer prose">
        <p>Otwórz Kalendarz i stuknij brakujący dzień. Każdy miniony dzień da się uzupełnić.</p>
        <p>Jeśli brakuje wpisu z wczoraj, ekran Dziś przypomni o nim sam.</p>
      </div></details>

      <details id="zmiana"><summary>Czy mogę zmienić albo usunąć wpis?</summary><div class="answer prose">
        <p>Tak, w każdej chwili. Stuknij dzień w kalendarzu albo na pasku ostatnich 7 dni i wybierz inną pogodę dnia. Przycisk „Usuń wpis” kasuje go całkiem.</p>
      </div></details>

      <details id="tydzien-pomoc"><summary>Na czym polega przegląd ulubionych rzeczy?</summary><div class="answer prose">
        <p>Raz w tygodniu zaznaczasz, które z pięciu ulubionych rzeczy nadal się zdarzają. Przegląd pomaga zauważyć zmiany, które łatwo przeoczyć z dnia na dzień.</p>
        <p>Ulubione rzeczy możesz zmienić w zakładce Więcej, w profilu.</p>
      </div></details>

      <details id="weterynarz-pomoc"><summary>Jak pokazać notatki weterynarzowi?</summary><div class="answer prose">
        <p>W zakładce Podsumowanie stuknij „Przygotuj stronę”. Powstanie jedna strona z ostatnimi 30 dniami.</p>
        <p>Możesz pokazać ją na telefonie w gabinecie, wydrukować albo zapisać jako PDF i wysłać mailem. Przycisk „Drukuj lub PDF” otwiera okno drukowania, w którym da się też zapisać plik PDF.</p>
      </div></details>

      <details id="gdzie"><summary>Gdzie są moje notatki i kto je widzi?</summary><div class="answer prose">
        <p>Wyłącznie w telefonie, w przeglądarce, w której je wpisujesz. Aplikacja nie ma konta ani serwera i nigdzie nie wysyła danych. Notatki widzisz tylko ty.</p>
      </div></details>

      <details id="telefon"><summary>Co, jeśli zmienię telefon albo wyczyszczę przeglądarkę?</summary><div class="answer prose">
        <p>Notatki znikną, jeśli nie masz kopii. W zakładce Więcej stuknij „Zapisz kopię”. Plik możesz wysłać sobie mailem albo zapisać na Dysku.</p>
        <p>Na nowym telefonie otwórz aplikację i wybierz „Wczytaj kopię”.</p>
      </div></details>

      <details id="ekran-pomoc"><summary>Jak dodać aplikację do ekranu telefonu?</summary><div class="answer">${installHelp()}</div></details>

      <details id="przypomnienie-pomoc"><summary>Jak ustawić wieczorne przypomnienie?</summary><div class="answer">
        <p>W zakładce Więcej wybierz godzinę przypomnienia.</p>
        ${reminderHelp()}
        <p class="hint">Zwykły codzienny alarm w telefonie też się sprawdzi.</p>
      </div></details>

      <details id="czas"><summary>Czy aplikacja powie mi, kiedy nadejdzie czas?</summary><div class="answer prose">
        <p>Nie. Aplikacja celowo nie liczy punktów i nie ma progów.</p>
        <p>Decyzje o leczeniu i o pożegnaniu podejmuje się razem z weterynarzem, z całą wiedzą o zwierzęciu, której żadna aplikacja nie ma. Notatki pomagają tylko zobaczyć ostatnie tygodnie wyraźniej.</p>
      </div></details>

      <details id="trudno"><summary>Kiedy jest bardzo ciężko</summary><div class="answer prose">
        <p>Opieka nad chorym zwierzęciem męczy, a smutek przychodzi na długo przed pożegnaniem.</p>
        <p>Jeden wpis wieczorem wystarczy. Pominięty dzień można uzupełnić później albo zostawić pusty.</p>
      </div></details>
    </div>

    ${disclaimer()}`;
}

/* ---------- Strona dla weterynarza ---------- */

function renderDruk() {
  const el = $('#view-druk');
  const t = today(), start = startKey();
  const k30 = rangeKeys(t, 30), k14 = k30.slice(-14);
  const c30 = countKeys(k30, start), c14 = countKeys(k14, start);
  const firstKey = k30[0];
  const weeks = Object.keys(state.reviews).sort().filter(w => keyOf(addDays(parseKey(w), 6)) >= firstKey);
  const pet = state.pet;

  const sumRow = (label, c) => `<tr><th scope="row">${label}</th>${RATINGS.map(r => `<td class="num">${c[r.id]}</td>`).join('')}<td class="num">${c.none}</td></tr>`;
  const dayRow = k => {
    const d = parseKey(k), e = state.days[k];
    const pre = !e && k < start;
    return `<tr${pre ? ' class="pre"' : ''}><td>${fmtNum(d)} <span class="wk">${WD_SHORT[d.getDay()].toLowerCase()}</span></td>
      <td class="o">${e ? W[e.r] + R[e.r].label.toLowerCase() : pre ? '' : '–'}</td>
      <td>${e && e.note ? esc(e.note) : ''}</td></tr>`;
  };
  const dayTable = keys => `<table class="dl"><thead><tr><th>Data</th><th>Dzień</th><th>Słowo</th></tr></thead><tbody>${keys.map(dayRow).join('')}</tbody></table>`;

  el.innerHTML = `
    <div class="print-actions no-print">
      <a class="btn" href="#${previousView && previousView !== 'druk' ? previousView : 'podsumowanie'}">${ICON.left}Wróć</a>
      <button type="button" class="btn primary" data-action="print">${ICON.printer}Drukuj lub PDF</button>
    </div>
    <p class="hint no-print">Podgląd strony dla weterynarza. W telefonie po stuknięciu „Drukuj lub PDF” wybierz „Zapisz jako PDF” albo udostępnij stronę.</p>
    <article class="sheet-page">
      <div class="head">
        ${pet.photo ? `<img src="${pet.photo}" alt="">` : ''}
        <div>
          <h1>${esc(pet.name)}</h1>
          <p class="meta">${pet.species === 'kot' ? 'Kot' : 'Pies'} · ostatnie 30 dni, ${fmtRange(k30)} · sporządzono ${fmtDate(t)}</p>
        </div>
      </div>
      <p class="note">Każdego wieczoru opiekun zapisuje, czy dzień był dobry, taki sobie czy zły, czasem z jednym słowem. Zapis obejmuje wyłącznie obserwacje opiekuna.</p>
      ${start > firstKey ? `<p>Notatki prowadzone od ${fmtDate(parseKey(start))}.</p>` : ''}

      <h2>Podsumowanie</h2>
      <table>
        <thead><tr><th>Okres</th>${RATINGS.map(r => `<th class="num">${cap(r.many)}</th>`).join('')}<th class="num">Bez wpisu</th></tr></thead>
        <tbody>${sumRow('Ostatnie 14 dni', c14)}${sumRow('Ostatnie 30 dni', c30)}</tbody>
      </table>

      <h2>Dzień po dniu</h2>
      <div class="two-col">${dayTable(k30.slice(0, 15))}${dayTable(k30.slice(15))}</div>

      <h2>Czy ulubione rzeczy nadal się zdarzają?</h2>
      ${weeks.length ? reviewTable(weeks) + '<p class="wk">Kolumny odpowiadają tygodniom, podpisanym datą poniedziałku. Kreska oznacza brak odpowiedzi.</p>'
        : `<p>Ulubione rzeczy: ${pet.loves.map(esc).join(', ') || 'nie wpisano'}. W ostatnich 30 dniach nie było przeglądu tygodniowego.</p>`}

      <h2>Pytania i uwagi do wizyty</h2>
      <div class="lines"><div></div><div></div><div></div><div></div></div>
    </article>`;
}

const RENDER = {
  witaj: renderWitaj,
  start: renderStart,
  dzis: renderDzis,
  kalendarz: renderKalendarz,
  podsumowanie: renderPodsumowanie,
  tydzien: renderTydzien,
  wiecej: renderWiecej,
  pomoc: renderPomoc,
  druk: renderDruk,
};

/* ---------- Pliki: przypomnienie .ics, kopia, wczytanie ---------- */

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
  const input = $('#rem-time');
  if (input && /^\d{2}:\d{2}$/.test(input.value)) { state.reminder = input.value; }
  const [hh, mm] = state.reminder.split(':');
  const t = today();
  const dtStart = `${t.getFullYear()}${pad(t.getMonth() + 1)}${pad(t.getDate())}T${hh}${mm}00`;
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const url = location.href.split('#')[0];
  const web = url.startsWith('http');
  const title = `Wpis dnia: ${state.pet.name}`;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Sunny Spot//PL',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:sunny-spot-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@lokalnie`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${dtStart}`,
    'DURATION:PT5M',
    'RRULE:FREQ=DAILY',
    `SUMMARY:${icsText(title)}`,
    `DESCRIPTION:${icsText('Jak minął dzień? Wpis w aplikacji Sunny Spot zajmie chwilę.' + (web ? '\n' + url : ''))}`,
    ...(web ? [`URL:${url}`] : []),
    'TRANSP:TRANSPARENT',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${icsText(title)}`,
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  download(lines.map(icsFold).join('\r\n') + '\r\n', 'przypomnienie-sunny-spot.ics', 'text/calendar;charset=utf-8');
  state.ui.reminderAdded = true;
  save();
}

async function exportJSON() {
  // Kopie z czasów pierwszej nazwy mają app: 'dobre-dni-zle-dni'. Wczytywanie nie sprawdza tego pola, więc działają dalej.
  const text = JSON.stringify({ ...state, app: 'sunny-spot', exportedAt: new Date().toISOString() }, null, 2);
  const name = `sunny-spot-${slug(state.pet ? state.pet.name : '')}-${keyOf(today())}.json`;
  const done = () => {
    state.lastExport = new Date().toISOString();
    state.ui.backupNudgeAt = state.lastExport;
    save();
    rerender();
  };
  if (IS_MOBILE && navigator.canShare) {
    const file = new File([text], name, { type: 'application/json' });
    if (navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: 'Kopia notatek: ' + (state.pet ? state.pet.name : '') });
        done();
      } catch (e) {
        if (e && e.name !== 'AbortError') { download(text, name, 'application/json'); done(); }
      }
      return;
    }
  }
  download(text, name, 'application/json');
  done();
}

function importFile(file) {
  const reader = new FileReader();
  reader.onload = () => {
    let s = null;
    try { s = validate(JSON.parse(reader.result)); } catch (e) { s = null; }
    if (!s || !s.pet) { alert('Wybrany plik nie wygląda na kopię notatek.'); return; }
    const n = Object.keys(s.days).length;
    const msg = state.pet
      ? `Wczytać kopię (${s.pet.name}, wpisów: ${n})? Obecne notatki w telefonie zostaną zastąpione kopią.`
      : `Wczytać kopię (${s.pet.name}, wpisów: ${n})?`;
    if (!confirm(msg)) return;
    state = s;
    calMonth = null;
    if (save()) { requestPersistence(); go('dzis'); }
  };
  reader.onerror = () => alert('Nie udało się odczytać pliku.');
  reader.readAsText(file);
}

async function doInstall() {
  if (!installPrompt) return;
  const p = installPrompt;
  installPrompt = null;
  p.prompt();
  try { await p.userChoice; } catch (e) { /* bez znaczenia */ }
  rerender();
}

/* ---------- Zdarzenia ---------- */

const ACTIONS = {
  'hide-first-steps': () => { state.ui.firstStepsHidden = true; save(); rerender(); },
  'snooze-backup': () => { state.ui.backupNudgeAt = new Date().toISOString(); save(); rerender(); },
  export: exportJSON,
  ics: downloadICS,
  install: doInstall,
  print: () => window.print(),
  wipe: () => {
    if (!confirm('Usunąć wszystkie notatki z telefonu? Usunięcia nie da się cofnąć. Jeśli chcesz je zachować, najpierw zapisz kopię.')) return;
    localStorage.removeItem(STORE_KEY);
    state = blank();
    calMonth = null;
    go('witaj');
  },
};

document.addEventListener('click', e => {
  const day = e.target.closest('[data-open-day]');
  if (day && !day.disabled) { openDay(day.dataset.openDay); return; }
  const cal = e.target.closest('[data-cal]');
  if (cal && !cal.disabled) {
    calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + Number(cal.dataset.cal), 1);
    renderKalendarz();
    return;
  }
  const act = e.target.closest('[data-action]');
  if (act && ACTIONS[act.dataset.action]) ACTIONS[act.dataset.action]();
});

document.addEventListener('change', e => {
  if (e.target.matches('[data-import]') && e.target.files && e.target.files[0]) {
    importFile(e.target.files[0]);
    e.target.value = '';
  }
});

window.addEventListener('hashchange', route);

window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  installPrompt = e;
  if (['dzis', 'witaj', 'pomoc'].includes(currentView)) rerender();
});
window.addEventListener('appinstalled', () => { installPrompt = null; rerender(); });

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

// Na komputerze dewelopera (localhost) bez service workera, żeby zmiany było widać od razu.
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && location.hostname !== 'localhost') {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

/* ---------- Start ---------- */

(function init() {
  const main = $('#app');
  main.insertAdjacentHTML('beforeend', VIEWS.map(v => `<section id="view-${v}" class="view" hidden></section>`).join(''));
  $('#tabs').innerHTML = [
    ['dzis', 'Dziś', ICON.home],
    ['kalendarz', 'Kalendarz', ICON.calendar],
    ['podsumowanie', 'Podsumowanie', ICON.notebook],
    ['wiecej', 'Więcej', ICON.more],
  ].map(([id, label, icon]) => `<a href="#${id}" data-tab="${id}">${icon}<span>${label}</span></a>`).join('');
  route();
})();
