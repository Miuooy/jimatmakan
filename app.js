'use strict';

/* =========================================================
   JimatMakan — plain JavaScript, no framework, no backend.
   Everything in the SAMPLE DATA section is made up for a demo.
   Only the user's choices are kept, in this browser's
   localStorage. No personal data is asked for or sent.
   ========================================================= */

/* =========================================================
   SAMPLE DATA — edit freely
   ========================================================= */

// ---------- Places on the UMS main campus ----------
const PLACES = [
  { id: 'FKI',  name: 'FKI',  sub: 'Computing & Informatics', group: 'campus' },
  { id: 'FKJ',  name: 'FKJ',  sub: 'Engineering',             group: 'campus' },
  { id: 'FPEP', name: 'FPEP', sub: 'Business & Economics',    group: 'campus' },
  { id: 'FSSA', name: 'FSSA', sub: 'Science & Natural Resources', group: 'campus' },
  { id: 'FSSK', name: 'FSSK', sub: 'Social Sciences & Humanities', group: 'campus' },
  { id: 'LIB',  name: 'Library', sub: 'Main library',         group: 'campus' },
  { id: 'KTM',  name: 'Kolej Tun Mustapha', sub: 'Residential college', group: 'college' },
  { id: 'KTF',  name: 'Kolej Tun Fuad',     sub: 'Residential college', group: 'college' },
  { id: 'KTPAR', name: 'Kolej Tun Pengiran Ahmad Raffae', sub: 'Residential college', group: 'college' },
];

// ---------- Walking minutes between places (ESTIMATES) ----------
// Read as WALK[from][to]. The table must be symmetric.
// Same place = 2 min (walking to the cafe inside the area).
const WALK_ORDER = ['FKI', 'FKJ', 'FPEP', 'FSSA', 'FSSK', 'LIB', 'KTM', 'KTF', 'KTPAR'];
const WALK_TABLE = [
  //FKI FKJ FPEP FSSA FSSK LIB KTM KTF KTPAR
  [  2,  6,  9,   8,  10,   6, 14, 16, 18 ], // FKI
  [  6,  2, 10,   7,  11,   7, 15, 13, 17 ], // FKJ
  [  9, 10,  2,   9,   5,   5, 12, 15, 14 ], // FPEP
  [  8,  7,  9,   2,  10,   6, 16, 12, 18 ], // FSSA
  [ 10, 11,  5,  10,   2,   5, 11, 16, 13 ], // FSSK
  [  6,  7,  5,   6,   5,   2, 10, 12, 13 ], // LIB
  [ 14, 15, 12,  16,  11,  10,  2,  9,  7 ], // KTM
  [ 16, 13, 15,  12,  16,  12,  9,  2, 11 ], // KTF
  [ 18, 17, 14,  18,  13,  13,  7, 11,  2 ], // KTPAR
];

// ---------- Cafes and opening hours ----------
// Times are 24-hour "HH:MM". A closing time past midnight is written
// as "25:00" (= 1am the next day).
// days: Monday to Thursday. Friday is the same but closed during
//       Friday prayers (12:15pm-2:45pm), unless `fri` is given.
// sat / sun: closed unless given. Use 'same' to copy `days`.
const CAFES = [
  { id: 'c-fki',   name: 'Cafe FKI',   place: 'FKI',
    hours: { days: [['07:30', '17:00']] } },
  { id: 'c-fkj',   name: 'Cafe FKJ',   place: 'FKJ',
    hours: { days: [['07:30', '17:30']], sat: [['08:00', '14:00']] } },
  { id: 'c-fpep',  name: 'Cafe FPEP',  place: 'FPEP',
    hours: { days: [['07:00', '18:00']] } },
  { id: 'c-fssa',  name: 'Cafe FSSA',  place: 'FSSA',
    hours: { days: [['07:30', '16:30']] } },
  { id: 'c-fssk',  name: 'Cafe FSSK',  place: 'FSSK',
    hours: { days: [['07:30', '17:00']], sat: [['08:00', '13:00']] } },
  { id: 'c-lib',   name: 'Library Kiosk', place: 'LIB',
    hours: { days: [['08:00', '22:00']], sat: [['09:00', '17:00']], sun: [['09:00', '17:00']] } },
  { id: 'c-ktm',   name: 'Cafe Kolej Tun Mustapha', place: 'KTM',
    hours: { days: [['07:00', '23:00']], sat: 'same', sun: 'same' } },
  { id: 'c-ktm-n', name: 'Night Stall KTM', place: 'KTM',
    hours: { days: [['19:00', '26:00']], sat: 'same', sun: 'same' } },
  { id: 'c-ktf',   name: 'Cafe Kolej Tun Fuad', place: 'KTF',
    hours: { days: [['07:00', '14:00'], ['17:00', '24:00']], sat: 'same', sun: 'same' } },
  { id: 'c-ktpar', name: 'Cafe Kolej Tun Pengiran Ahmad Raffae', place: 'KTPAR',
    hours: { days: [['06:30', '10:30'], ['11:30', '15:00'], ['18:00', '25:00']], sat: 'same', sun: 'same' } },
];

// ---------- Meals (RM) ----------
// rahmah: true = part of the Menu Rahmah low-price meal scheme.
const MEALS = [
  { cafe: 'c-fki',   name: 'Nasi lemak (plain)',            price: 3.00 },
  { cafe: 'c-fki',   name: 'Nasi lemak with fried chicken', price: 6.50 },
  { cafe: 'c-fki',   name: 'Mee goreng',                    price: 4.50 },
  { cafe: 'c-fki',   name: 'Nasi campur (1 dish + veg)',    price: 5.00, rahmah: true },

  { cafe: 'c-fkj',   name: 'Roti canai (2 pcs)',            price: 2.50 },
  { cafe: 'c-fkj',   name: 'Nasi goreng kampung',           price: 5.50 },
  { cafe: 'c-fkj',   name: 'Chicken rice',                  price: 7.00 },
  { cafe: 'c-fkj',   name: 'Nasi campur Rahmah set',        price: 5.00, rahmah: true },

  { cafe: 'c-fpep',  name: 'Mee sup',                       price: 5.00 },
  { cafe: 'c-fpep',  name: 'Nasi ayam penyet',              price: 9.50 },
  { cafe: 'c-fpep',  name: 'Bihun goreng',                  price: 4.00 },
  { cafe: 'c-fpep',  name: 'Nasi lemak sambal sotong',      price: 7.50 },

  { cafe: 'c-fssa',  name: 'Nasi campur (2 dishes + veg)',  price: 7.00 },
  { cafe: 'c-fssa',  name: 'Kuey teow goreng',              price: 5.00 },
  { cafe: 'c-fssa',  name: 'Roti telur',                    price: 3.00 },
  { cafe: 'c-fssa',  name: 'Tuaran mee',                    price: 8.00 },

  { cafe: 'c-fssk',  name: 'Nasi lemak (plain)',            price: 3.00 },
  { cafe: 'c-fssk',  name: 'Mee hoon sup',                  price: 4.50 },
  { cafe: 'c-fssk',  name: 'Nasi kuning with fish',         price: 4.00 },
  { cafe: 'c-fssk',  name: 'Menu Rahmah rice set',          price: 5.00, rahmah: true },

  { cafe: 'c-lib',   name: 'Curry puffs (3 pcs)',           price: 2.50 },
  { cafe: 'c-lib',   name: 'Egg sandwich',                  price: 3.50 },
  { cafe: 'c-lib',   name: 'Nasi lemak (wrapped)',          price: 3.00 },
  { cafe: 'c-lib',   name: 'Chicken wrap',                  price: 6.00 },

  { cafe: 'c-ktm',   name: 'Nasi campur Rahmah set',        price: 5.00, rahmah: true },
  { cafe: 'c-ktm',   name: 'Mee goreng mamak',              price: 6.00 },
  { cafe: 'c-ktm',   name: 'Chicken chop',                  price: 12.00 },
  { cafe: 'c-ktm',   name: 'Nasi goreng ayam',              price: 7.00 },

  { cafe: 'c-ktm-n', name: 'Chicken burger',                price: 5.50 },
  { cafe: 'c-ktm-n', name: 'Maggi soup with egg',           price: 4.00 },
  { cafe: 'c-ktm-n', name: 'Roti john',                     price: 7.00 },
  { cafe: 'c-ktm-n', name: 'Satay set (10 sticks + rice cakes)', price: 11.00 },

  { cafe: 'c-ktf',   name: 'Chicken rice',                  price: 6.50 },
  { cafe: 'c-ktf',   name: 'Nasi lemak with egg',           price: 3.50 },
  { cafe: 'c-ktf',   name: 'Mee bandung',                   price: 7.50 },
  { cafe: 'c-ktf',   name: 'Nasi campur Rahmah set',        price: 5.00, rahmah: true },

  { cafe: 'c-ktpar', name: 'Roti canai + teh tarik set',    price: 4.00 },
  { cafe: 'c-ktpar', name: 'Nasi goreng pattaya',           price: 8.50 },
  { cafe: 'c-ktpar', name: 'Maggi goreng',                  price: 5.50 },
  { cafe: 'c-ktpar', name: 'Tomyam with rice',              price: 10.00 },
].map((m, i) => ({ id: 'm' + (i + 1), ...m }));

// ---------- Food Bank (used from M5) ----------
const FOOD_BANK = {
  place: 'LIB',
  where: 'Food Bank counter, ground floor next to the Library (sample location)',
  hours: { days: [['10:00', '16:00']] }, // weekdays, closed for Friday prayers
  pack: 'One pack has 1 rice, 1 instant noodles 5-pack, 1 can of sardines and 1 pack of biscuits. One pack per student per day.',
  lowAt: 10, // show "Running low" at or below this quantity
  items: [
    { name: 'Rice (1 kg pack)',          qty: 20, unit: 'packs' },
    { name: 'Instant noodles (5-pack)',  qty: 35, unit: 'packs' },
    { name: 'Canned sardines',           qty: 18, unit: 'cans' },
    { name: 'Bread (loaf)',              qty: 12, unit: 'loaves' },
    { name: 'Eggs (tray of 10)',         qty: 8,  unit: 'trays' },
    { name: 'Biscuits',                  qty: 25, unit: 'packs' },
    { name: 'Malt drink sachets (10)',   qty: 15, unit: 'packs' },
  ],
};

/* =========================================================
   TIME — always Malaysia time (UTC+8), whatever the phone's
   time zone. For testing, add ?time=fri-13:00 or ?time=23:30
   to the address.
   ========================================================= */

const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MYT_OFFSET_MS = 8 * 60 * 60 * 1000;
const PRAYER_BREAK = [toMin('12:15'), toMin('14:45')];

function toMin(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function parseTestTime(search) {
  const raw = new URLSearchParams(search).get('time');
  if (!raw) return null;
  const m = /^(?:(sun|mon|tue|wed|thu|fri|sat)-)?(\d{1,2}):(\d{2})$/i.exec(raw.trim());
  if (!m || +m[2] > 23 || +m[3] > 59) {
    console.warn('JimatMakan: ignoring ?time=' + raw + ' (use e.g. fri-13:00 or 23:30)');
    return null;
  }
  const day = m[1] ? DAY_SHORT.findIndex(d => d.toLowerCase() === m[1].toLowerCase()) : null;
  return { day, min: +m[2] * 60 + +m[3] };
}

const TEST_TIME = parseTestTime(location.search);

/** Current Malaysia time: { day 0=Sun..6=Sat, min since midnight, dateKey, test } */
function malaysiaNow() {
  const myt = new Date(Date.now() + MYT_OFFSET_MS); // read with getUTC* = Malaysia clock
  const now = {
    day: myt.getUTCDay(),
    min: myt.getUTCHours() * 60 + myt.getUTCMinutes(),
    dateKey: myt.toISOString().slice(0, 10),
    test: false,
  };
  if (TEST_TIME) {
    if (TEST_TIME.day != null) now.day = TEST_TIME.day;
    now.min = TEST_TIME.min;
    now.test = true;
  }
  return now;
}

/** 780 -> "1:00pm", 1500 -> "1:00am" */
function fmtClock(min) {
  const m = ((min % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  const mm = String(m % 60).padStart(2, '0');
  if (m === 0) return '12:00 midnight';
  return `${h % 12 || 12}:${mm}${h < 12 ? 'am' : 'pm'}`;
}

function removePrayerBreak(ranges) {
  const [ps, pe] = PRAYER_BREAK;
  const out = [];
  for (const [o, c] of ranges) {
    if (c <= ps || o >= pe) { out.push([o, c]); continue; }
    if (o < ps) out.push([o, ps]);
    if (c > pe) out.push([pe, c]);
  }
  return out;
}

/** Turns { days, fri, sat, sun } into 7 lists of [open, close] minutes, index 0 = Sunday. */
function buildWeek(spec) {
  const conv = r => r.map(([o, c]) => [toMin(o), toMin(c)]).sort((a, b) => a[0] - b[0]);
  const days = conv(spec.days || []);
  const pick = v => (v === 'same' ? days : v ? conv(v) : []);
  const sat = pick(spec.sat);
  const sun = pick(spec.sun);
  const fri = spec.fri ? conv(spec.fri) : removePrayerBreak(days);
  return [sun, days, days, days, days, fri, sat];
}

/**
 * Open or closed right now.
 * Open:   { open: true, closesAt }
 * Closed: { open: false, opensInDays, opensAt } or { open: false, never: true }
 */
function openStatus(week, now) {
  for (const [o, c] of week[now.day]) {
    if (now.min >= o && now.min < c) return { open: true, closesAt: c };
  }
  // Still open from last night (closing time after midnight)?
  for (const [o, c] of week[(now.day + 6) % 7]) {
    if (c > 1440 && now.min + 1440 < c) return { open: true, closesAt: c - 1440 };
  }
  for (let d = 0; d <= 7; d++) {
    for (const [o] of week[(now.day + d) % 7]) {
      if (d > 0 || o > now.min) return { open: false, opensInDays: d, opensAt: o };
    }
  }
  return { open: false, never: true };
}

function statusText(st, now) {
  if (st.open) return 'Open · closes ' + fmtClock(st.closesAt);
  if (st.never) return 'Closed';
  const when = st.opensInDays === 0 ? '' :
    st.opensInDays === 1 ? 'tomorrow ' :
    DAY_SHORT[(now.day + st.opensInDays) % 7] + ' ';
  return 'Closed · opens ' + when + fmtClock(st.opensAt);
}

/* =========================================================
   DATA SET-UP AND CHECKS
   ========================================================= */

for (const c of CAFES) c.week = buildWeek(c.hours);
FOOD_BANK.week = buildWeek(FOOD_BANK.hours);

const cafeById = id => CAFES.find(c => c.id === id) || null;
const placeById = id => PLACES.find(p => p.id === id) || null;

function walkMin(fromPlace, toPlace) {
  return WALK_TABLE[WALK_ORDER.indexOf(fromPlace)][WALK_ORDER.indexOf(toPlace)];
}

// Catch typos when someone edits the sample data. Problems show in the browser console (F12).
(function checkData() {
  const problems = [];
  const n = WALK_ORDER.length;
  if (PLACES.some(p => !WALK_ORDER.includes(p.id))) problems.push('A place is missing from WALK_ORDER');
  if (WALK_TABLE.length !== n || WALK_TABLE.some(r => r.length !== n)) problems.push('WALK_TABLE is not ' + n + 'x' + n);
  else for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    if (WALK_TABLE[i][j] !== WALK_TABLE[j][i]) problems.push(`Walk ${WALK_ORDER[i]}-${WALK_ORDER[j]} differs each way`);
  }
  for (const c of CAFES) if (!placeById(c.place)) problems.push(`Cafe ${c.name}: unknown place ${c.place}`);
  for (const m of MEALS) {
    if (!cafeById(m.cafe)) problems.push(`Meal ${m.name}: unknown cafe ${m.cafe}`);
    if (!(m.price > 0)) problems.push(`Meal ${m.name}: bad price`);
  }
  if (problems.length) console.error('JimatMakan sample data problems:\n' + problems.join('\n'));
})();

/* =========================================================
   SAVED CHOICES (this device only)
   ========================================================= */

const BUDGET_PRESETS = [3, 5, 8, 10];
const BUDGET_MIN = 1;
const BUDGET_MAX = 50;
const STORE_KEY = 'jimatmakan.v1';

function readStore() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY));
    return raw && typeof raw === 'object' ? raw : {};
  } catch (e) {
    return {};
  }
}

function writeStore(patch) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ ...readStore(), ...patch }));
  } catch (e) {
    /* Private mode or storage full: the app still works, it just won't remember. */
  }
}

function isValidBudget(n) {
  return typeof n === 'number' && Number.isFinite(n) && n >= BUDGET_MIN && n <= BUDGET_MAX;
}

const saved = readStore();
const state = {
  budget: isValidBudget(saved.budget) ? saved.budget : null,
  place: placeById(saved.place) ? saved.place : null,
};

/* =========================================================
   UI HELPERS
   ========================================================= */

const $ = (sel) => document.querySelector(sel);

function formatRM(n) {
  return 'RM' + (Number.isInteger(n) ? String(n) : n.toFixed(2));
}

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'text') node.textContent = v;
    else if (k === 'class') node.className = v;
    else if (v === true) node.setAttribute(k, '');
    else if (v !== false && v != null) node.setAttribute(k, v);
  }
  for (const c of children) node.append(c);
  return node;
}

function radioOption(name, value, id, labelText, subText, checked) {
  const input = el('input', { type: 'radio', name, value, id, checked });
  const label = el('label', { for: id }, [labelText]);
  if (subText) label.append(el('span', { class: 'sub', text: subText }));
  return el('div', { class: 'option' }, [input, label]);
}

function nowLine(now) {
  return `${DAY_LONG[now.day]}, ${fmtClock(now.min)} (Malaysia time)`;
}

function renderTestBanner() {
  const now = malaysiaNow();
  const banner = $('#test-banner');
  banner.hidden = !now.test;
  if (now.test) {
    $('#test-banner-text').textContent = 'Test time on: ' + nowLine(now);
    $('#test-banner-link').href = location.pathname + location.hash;
  }
}

/* =========================================================
   SCREEN 1: budget + place
   ========================================================= */

function renderStart() {
  const budgetBox = $('#budget-options');
  const isCustom = state.budget != null && !BUDGET_PRESETS.includes(state.budget);

  budgetBox.replaceChildren(
    ...BUDGET_PRESETS.map(v =>
      radioOption('budget', String(v), 'budget-' + v, formatRM(v), null, state.budget === v)),
    radioOption('budget', 'custom', 'budget-custom', 'Other', null, isCustom)
  );

  $('#custom-wrap').hidden = !isCustom;
  $('#custom-budget').value = isCustom ? String(state.budget) : '';

  const makePlace = p =>
    radioOption('place', p.id, 'place-' + p.id, p.name, p.sub, state.place === p.id);
  $('#place-options-campus').replaceChildren(
    ...PLACES.filter(p => p.group === 'campus').map(makePlace));
  $('#place-options-college').replaceChildren(
    ...PLACES.filter(p => p.group === 'college').map(makePlace));
}

function readCustomBudget() {
  const raw = $('#custom-budget').value.trim();
  if (raw === '') return null;
  const n = Math.round(parseFloat(raw) * 100) / 100;
  return isValidBudget(n) ? n : NaN;
}

function onStartChange(e) {
  const t = e.target;
  $('#start-error').textContent = '';

  if (t.name === 'budget') {
    const custom = t.value === 'custom';
    $('#custom-wrap').hidden = !custom;
    if (custom) {
      $('#custom-budget').focus();
      const n = readCustomBudget();
      state.budget = isValidBudget(n) ? n : null;
    } else {
      state.budget = Number(t.value);
    }
  } else if (t.name === 'place') {
    state.place = t.value;
  }
}

function onCustomInput() {
  $('#start-error').textContent = '';
  const n = readCustomBudget();
  state.budget = isValidBudget(n) ? n : null;
}

function onStartSubmit(e) {
  e.preventDefault();
  const err = $('#start-error');
  const customChosen = $('#budget-custom') && $('#budget-custom').checked;

  if (customChosen) {
    const n = readCustomBudget();
    if (n === null) { err.textContent = 'Type how much you can spend, in RM.'; $('#custom-budget').focus(); return; }
    if (Number.isNaN(n)) {
      err.textContent = `Type an amount from RM${BUDGET_MIN} to RM${BUDGET_MAX}.`;
      $('#custom-budget').focus();
      return;
    }
    state.budget = n;
  }

  if (state.budget == null) { err.textContent = 'Pick your budget first.'; $('#budget-3').focus(); return; }
  if (state.place == null) { err.textContent = 'Pick where you are now.'; $('#place-' + PLACES[0].id).focus(); return; }

  writeStore({ budget: state.budget, place: state.place });
  go('results');
}

/* =========================================================
   SCREEN 2: results — meals you can afford, open now,
   nearest first
   ========================================================= */

const CLOSING_SOON_MIN = 30; // warn if the cafe closes within 30 min of arriving

/** Every meal with its cafe, walking time and whether you can still get there in time. */
function mealOptions(now) {
  return MEALS.map(m => {
    const c = cafeById(m.cafe);
    const walk = walkMin(state.place, c.place);
    const st = openStatus(c.week, now);
    // closesAt and now.min are in the same frame, so the difference is minutes left.
    const minsLeft = st.open ? st.closesAt - now.min : 0;
    return {
      m, c, walk, st,
      reachable: st.open && minsLeft > walk,        // still open when you arrive
      closingSoon: st.open && minsLeft - walk <= CLOSING_SOON_MIN,
    };
  });
}

const byWalkThenPrice = (a, b) =>
  a.walk - b.walk || a.m.price - b.m.price || a.m.name.localeCompare(b.m.name);

const priceText = n => 'RM' + n.toFixed(2);

/** A tappable meal card. showWalk=false hides walk/closing info (used on the cafe page). */
function mealCard(o, showWalk = true) {
  const tags = el('div', { class: 'meal-tags' });
  if (showWalk) tags.append(el('span', { class: 'tag tag-walk', text: `${o.walk} min walk` }));
  if (o.m.rahmah) tags.append(el('span', { class: 'tag tag-rahmah', text: 'Menu Rahmah' }));
  if (showWalk && o.st.open) {
    tags.append(el('span', {
      class: 'meal-close' + (o.closingSoon ? ' is-soon' : ''),
      text: (o.closingSoon ? 'Closes soon: ' : 'Open till ') + fmtClock(o.st.closesAt),
    }));
  }
  tags.append(el('span', { class: 'meal-more', 'aria-hidden': 'true', text: 'Details ›' }));

  return el('li', {}, [
    el('a', { class: 'meal', href: '#meal/' + o.m.id }, [
      el('div', { class: 'meal-top' }, [
        el('div', {}, [
          el('p', { class: 'meal-name', text: o.m.name }),
          el('p', { class: 'meal-cafe', text: o.c.name }),
        ]),
        el('p', { class: 'meal-price', text: priceText(o.m.price) }),
      ]),
      tags,
    ]),
  ]);
}

function foodBankButton(text) {
  return el('button', { type: 'button', class: 'btn btn-secondary', 'data-go': 'foodbank', text });
}

function renderResults() {
  if (state.budget == null || state.place == null) { go('start', true); return false; }
  const now = malaysiaNow();
  const placeName = placeById(state.place).name;
  $('#results-summary').textContent = `Up to ${formatRM(state.budget)} · near ${placeName}`;
  $('#results-now').textContent = 'Now: ' + nowLine(now);

  const options = mealOptions(now);
  const fits = options.filter(o => o.reachable && o.m.price <= state.budget).sort(byWalkThenPrice);
  const box = $('#results-body');

  if (fits.length) {
    box.replaceChildren(
      el('p', { class: 'count', text: `${fits.length} meal${fits.length > 1 ? 's' : ''} open now, nearest first` }),
      el('ul', { class: 'meal-list' }, fits.map(o => mealCard(o))),
      el('div', { class: 'aside' }, [
        el('p', { text: 'Still too much?' }),
        foodBankButton('See what the Food Bank has today'),
      ]),
    );
    return true;
  }

  // Nothing fits: say so, then offer the cheapest open meal and the Food Bank.
  const open = options.filter(o => o.reachable)
    .sort((a, b) => a.m.price - b.m.price || a.walk - b.walk);
  const parts = [];

  if (open.length) {
    parts.push(
      el('div', { class: 'notice' }, [
        el('p', { class: 'notice-title', text: `Nothing open under ${formatRM(state.budget)} right now.` }),
        el('p', { text: 'The cheapest open meal is:' }),
      ]),
      el('ul', { class: 'meal-list' }, [mealCard(open[0])]),
    );
  } else {
    // Nothing open at all (e.g. Friday prayers, very late at night): show what opens next.
    const next = CAFES
      .map(c => ({ c, walk: walkMin(state.place, c.place), st: openStatus(c.week, now) }))
      .filter(x => !x.st.open && !x.st.never)
      .map(x => ({ ...x, wait: x.st.opensInDays * 1440 + x.st.opensAt - now.min }))
      .sort((a, b) => a.wait - b.wait || a.walk - b.walk)[0];
    parts.push(el('div', { class: 'notice' }, [
      el('p', { class: 'notice-title', text: 'No cafe is open right now.' }),
      next
        ? el('p', { text: `Next to open: ${next.c.name}, ${statusText(next.st, now).replace('Closed · ', '')} (${next.walk} min walk).` })
        : el('p', { text: 'Try again later.' }),
    ]));
  }

  parts.push(
    foodBankButton('See what the Food Bank has today'),
    el('button', { type: 'button', class: 'btn btn-plain', 'data-go': 'start', text: 'Try a different budget or place' }),
  );
  box.replaceChildren(...parts);
  return true;
}

/* =========================================================
   SCREEN: meal + cafe details
   ========================================================= */

const WALK_METRES_PER_MIN = 80; // rough walking speed, for "about 500 m"

function hoursText(ranges) {
  if (!ranges.length) return 'Closed';
  return ranges.map(([o, c]) => `${fmtClock(o)} – ${fmtClock(c)}`).join(', ');
}

function renderMeal(id) {
  if (state.budget == null || state.place == null) { go('start', true); return false; }
  const meal = MEALS.find(m => m.id === id);
  if (!meal) { go('results', true); return false; }

  const now = malaysiaNow();
  const o = mealOptions(now).find(x => x.m.id === id);
  const { c, walk, st } = o;
  const metres = Math.round((walk * WALK_METRES_PER_MIN) / 50) * 50;
  const from = placeById(state.place).name;

  $('#meal-title').textContent = meal.name;
  $('#meal-price').textContent = priceText(meal.price);
  $('#meal-cafe').textContent = c.name;
  $('#meal-rahmah').hidden = !meal.rahmah;
  $('#meal-over').hidden = meal.price <= state.budget;
  $('#meal-over').textContent = `This is over your ${formatRM(state.budget)} budget.`;

  const status = $('#meal-status');
  status.textContent = st.open && !o.reachable
    ? `Closes ${fmtClock(st.closesAt)}: too soon to walk there`
    : statusText(st, now);
  status.className = 'status ' + (o.reachable ? 'is-open' : 'is-closed');

  $('#meal-walk').textContent = walk <= 2
    ? `${walk} min walk: it's at ${from}, where you are.`
    : `${walk} min walk from ${from} (about ${metres} m).`;

  $('#ate-btn').textContent = `I ate this: add ${priceText(meal.price)}`;
  $('#ate-btn').dataset.meal = meal.id;
  $('#ate-msg').textContent = '';
  $('#ate-undo').hidden = true;

  // Other meals at this cafe within budget.
  const others = mealOptions(now)
    .filter(x => x.c.id === c.id && x.m.id !== id && x.m.price <= state.budget)
    .sort((a, b) => a.m.price - b.m.price);
  $('#other-title').textContent = `Other meals here at ${formatRM(state.budget)} or less`;
  $('#other-list').replaceChildren(...others.map(x => mealCard(x, false)));
  $('#other-none').hidden = others.length > 0;

  // Weekly hours, Monday first, today highlighted.
  $('#hours-title').textContent = `${c.name} opening hours`;
  $('#hours-table').replaceChildren(...[1, 2, 3, 4, 5, 6, 0].map(d => {
    const isToday = d === now.day;
    return el('tr', { class: isToday ? 'is-today' : '' }, [
      el('th', { scope: 'row', text: DAY_LONG[d] + (isToday ? ' (today)' : '') }),
      el('td', { text: hoursText(c.week[d]) }),
    ]);
  }));
  return true;
}

/* =========================================================
   SPENT TODAY — a RM10 day, kept on this device only.
   Stores just meal ids and prices. Resets at midnight
   Malaysia time (real date, even with ?time= testing).
   ========================================================= */

const DAILY_BUDGET = 10;
const toSen = rm => Math.round(rm * 100);

function getSpent() {
  const today = malaysiaNow().dateKey;
  const s = readStore().spent;
  if (!s || s.date !== today || !Array.isArray(s.items)) return { date: today, items: [] };
  return {
    date: today,
    items: s.items.filter(x => x && typeof x.price === 'number' && x.price > 0 && x.price < 1000),
  };
}

function spentTotal(spent) {
  return spent.items.reduce((sum, x) => sum + toSen(x.price), 0) / 100;
}

function addSpent(mealId) {
  const meal = MEALS.find(m => m.id === mealId);
  if (!meal) return;
  const spent = getSpent();
  spent.items.push({ id: meal.id, price: meal.price });
  writeStore({ spent });
  renderSpentBar();
  const left = (toSen(DAILY_BUDGET) - toSen(spentTotal(spent))) / 100;
  $('#ate-msg').textContent = left >= 0
    ? `Added ${priceText(meal.price)}. You have ${priceText(left)} left today.`
    : `Added ${priceText(meal.price)}. You are ${priceText(-left)} over your RM${DAILY_BUDGET} day.`;
  $('#ate-undo').hidden = false;
}

function undoSpent() {
  const spent = getSpent();
  const last = spent.items.pop();
  writeStore({ spent });
  renderSpentBar();
  if (!$('#screen-meal').hidden) {
    $('#ate-msg').textContent = last ? `Removed ${priceText(last.price)}.` : '';
    $('#ate-undo').hidden = true;
  }
}

function renderSpentBar() {
  const spent = getSpent();
  const total = spentTotal(spent);
  const leftSen = toSen(DAILY_BUDGET) - toSen(total);
  $('#spent-total').textContent = priceText(total);
  const left = $('#spent-left');
  left.textContent = leftSen >= 0
    ? `${priceText(leftSen / 100)} left of RM${DAILY_BUDGET}`
    : `${priceText(-leftSen / 100)} over RM${DAILY_BUDGET}`;
  left.classList.toggle('is-over', leftSen < 0);
  $('#spent-fill').style.width = Math.min(100, (total / DAILY_BUDGET) * 100) + '%';
  $('#spent-fill').classList.toggle('is-over', leftSen < 0);
  $('#spent-undo').hidden = spent.items.length === 0;
}

/* =========================================================
   SCREEN: Food Bank today
   The reservation is a SAMPLE: a random code shown on screen
   and kept on this device. Nothing is sent anywhere.
   ========================================================= */

/** "2026-12-03" + 3 days -> "2026-12-06" */
function addDays(dateKey, n) {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

/** The next pickup window: { inDays, dayLabel, from, until } or null. */
function nextPickup(now) {
  const week = FOOD_BANK.week;
  const st = openStatus(week, now);
  if (st.open) return { inDays: 0, dayLabel: 'today', from: null, until: st.closesAt };
  if (st.never) return null;
  const d = (now.day + st.opensInDays) % 7;
  const range = week[d].find(([o]) => o === st.opensAt);
  const dayLabel = st.opensInDays === 0 ? 'today' : st.opensInDays === 1 ? 'tomorrow' : DAY_LONG[d];
  return { inDays: st.opensInDays, dayLabel, from: st.opensAt, until: range[1] };
}

function pickupText(p) {
  if (!p) return 'The Food Bank has no pickup times set.';
  if (p.from == null) return `Pick up today, before ${fmtClock(p.until)}.`;
  return `Pick up ${p.dayLabel}, ${fmtClock(p.from)} – ${fmtClock(p.until)}.`;
}

function getReservation() {
  const r = readStore().reservation;
  const today = malaysiaNow().dateKey;
  // Keep it until the end of its pickup day.
  if (!r || typeof r.code !== 'string' || !(r.until >= today)) return null;
  return r;
}

function makeCode() {
  const n = new Uint32Array(1);
  crypto.getRandomValues(n);
  return 'JM-' + String(n[0] % 10000).padStart(4, '0');
}

function reserve() {
  const now = malaysiaNow();
  const p = nextPickup(now);
  if (!p) return;
  writeStore({
    reservation: { code: makeCode(), until: addDays(now.dateKey, p.inDays), when: pickupText(p) },
  });
  renderReservation();
  $('#reserve-code').focus();
}

function cancelReservation() {
  writeStore({ reservation: null });
  renderReservation();
  $('#reserve-btn').focus();
}

function renderReservation() {
  const r = getReservation();
  $('#reserve-ask').hidden = !!r;
  $('#reserve-done').hidden = !r;
  if (r) {
    $('#reserve-code').textContent = r.code;
    $('#reserve-done-when').textContent = r.when;
  } else {
    const p = nextPickup(malaysiaNow());
    $('#reserve-when').textContent = pickupText(p);
    $('#reserve-btn').hidden = !p;
  }
}

function renderFoodBank() {
  const now = malaysiaNow();
  const week = FOOD_BANK.week;
  const st = openStatus(week, now);
  const openToday = week[now.day].length > 0;
  const laterToday = st.open || st.opensInDays === 0;

  const status = $('#fb-status');
  if (st.open) {
    status.textContent = `Open now · pickup until ${fmtClock(st.closesAt)}`;
  } else if (laterToday) {
    status.textContent = `Closed now · opens again at ${fmtClock(st.opensAt)} today`;
  } else {
    const p = nextPickup(now);
    status.textContent = (openToday ? 'Closed for today' : 'Closed today') +
      (p ? ` · next open ${p.dayLabel} ${fmtClock(p.from)}` : '');
  }
  status.className = 'fb-status ' + (st.open ? 'is-open' : 'is-closed');

  $('#fb-where').textContent = FOOD_BANK.where;
  $('#fb-walk').textContent = state.place
    ? ` (${walkMin(state.place, FOOD_BANK.place)} min walk from ${placeById(state.place).name})`
    : '';
  $('#fb-hours-today').textContent = openToday ? hoursText(week[now.day]) : 'Closed today';

  $('#fb-items-title').textContent = laterToday ? 'Available today' : 'Expected next time it opens';
  $('#fb-items').replaceChildren(...FOOD_BANK.items.map(it => {
    const low = it.qty <= FOOD_BANK.lowAt;
    return el('li', { class: 'fb-item' }, [
      el('span', { class: 'fb-name', text: it.name }),
      el('span', { class: 'fb-qty' + (low ? ' is-low' : ''), text: `${it.qty} ${it.unit}` + (low ? ' · Running low' : '') }),
    ]);
  }));

  $('#fb-pack').textContent = FOOD_BANK.pack;
  renderReservation();

  $('#fb-hours-table').replaceChildren(...[1, 2, 3, 4, 5, 6, 0].map(d => {
    const isToday = d === now.day;
    return el('tr', { class: isToday ? 'is-today' : '' }, [
      el('th', { scope: 'row', text: DAY_LONG[d] + (isToday ? ' (today)' : '') }),
      el('td', { text: hoursText(week[d]) }),
    ]);
  }));
  return true;
}

/* =========================================================
   SCREEN SWITCHING with the URL hash, so the phone's own
   Back button also works.
   ========================================================= */

const SCREENS = {
  start:   { id: 'screen-start',   render: () => { renderStart(); return true; } },
  results: { id: 'screen-results', render: renderResults },
  meal:    { id: 'screen-meal',    render: renderMeal },
  foodbank: { id: 'screen-foodbank', render: renderFoodBank },
};

// Counts moves inside the app, so "Back" can use the browser history
// when there is some, and go to the start screen when there isn't
// (e.g. someone opened a link straight to #foodbank).
let movesInApp = 0;

function goBack() {
  if (movesInApp > 0) history.back();
  else go('start');
}

function go(name, replace = false) {
  const hash = name === 'start' ? '' : '#' + name;
  if (replace) {
    history.replaceState(null, '', location.pathname + location.search + hash);
    showScreen();
  } else if (location.hash !== hash) {
    location.hash = hash || '#start';
  } else {
    showScreen();
  }
}

function showScreen() {
  // "#meal/m12" -> name "meal", param "m12"
  const [name, param] = location.hash.replace('#', '').split('/');
  const screen = SCREENS[name] || SCREENS.start;

  if (screen.render(param) === false) return; // render redirected elsewhere

  renderTestBanner();
  renderSpentBar();
  $('#spent-bar').hidden = screen === SCREENS.start;
  for (const s of Object.values(SCREENS)) {
    document.getElementById(s.id).hidden = s !== screen;
  }
  window.scrollTo(0, 0);
  // Move focus to the screen title so screen readers announce the change.
  const title = document.getElementById(screen.id).querySelector('h1');
  if (title) title.focus({ preventScroll: true });
}

/* =========================================================
   START
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  const form = $('#start-form');
  form.addEventListener('change', onStartChange);
  form.addEventListener('submit', onStartSubmit);
  $('#custom-budget').addEventListener('input', onCustomInput);

  // Any button with data-go="screen" moves between screens.
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (!b) return;
    if (b.dataset.go === 'back') goBack();
    else go(b.dataset.go);
  });

  $('#ate-btn').addEventListener('click', (e) => addSpent(e.currentTarget.dataset.meal));
  $('#ate-undo').addEventListener('click', undoSpent);
  $('#spent-undo').addEventListener('click', undoSpent);
  $('#reserve-btn').addEventListener('click', reserve);
  $('#reserve-cancel').addEventListener('click', cancelReservation);

  window.addEventListener('hashchange', () => { movesInApp++; showScreen(); });
  showScreen();

  // If the app is left open: keep "open now" correct and reset Spent today at midnight.
  setInterval(() => {
    renderSpentBar();
    if (!TEST_TIME && !$('#screen-results').hidden) renderResults();
  }, 60 * 1000);
});
