/* ============================================================
   Ghar Poshan — UI
   (from _template-pwa-sheets: login, nav, sync, More, PIN and logins
   are the proven Loan CRM code; Home / Family / forms are Ghar Poshan's)
   ============================================================ */
(function () {
'use strict';

const $  = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));

/* ---------------------------------------------- helpers */
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function inr(n) {
  n = Number(n) || 0;
  if (n >= 10000000) return '₹' + (n / 10000000).toFixed(n % 10000000 === 0 ? 0 : 2) + ' Cr';
  if (n >= 100000)   return '₹' + (n / 100000).toFixed(n % 100000 === 0 ? 0 : 2) + ' L';
  return '₹' + n.toLocaleString('en-IN');
}
const inrFull = n => '₹' + (Number(n) || 0).toLocaleString('en-IN');

const todayStr = () => todayISO();
function daysFrom(dateStr) {
  if (!dateStr) return null;
  const a = new Date(String(dateStr).slice(0, 10) + 'T00:00:00');
  const b = new Date(todayStr() + 'T00:00:00');
  if (isNaN(a)) return null;
  return Math.round((a - b) / 86400000);
}
function prettyDate(d) {
  if (!d) return '—';
  const n = daysFrom(d);
  if (n === 0) return 'Today';
  if (n === 1) return 'Tomorrow';
  if (n === -1) return 'Yesterday';
  const dt = new Date(String(d).slice(0, 10) + 'T00:00:00');
  if (isNaN(dt)) return d;
  const sameYear = dt.getFullYear() === new Date().getFullYear();
  return dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: sameYear ? undefined : '2-digit' });
}
function longDate(d) {
  const dt = d ? new Date(String(d).slice(0, 10) + 'T00:00:00') : new Date();
  return dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
}
function prettyTime(iso) {
  const dt = new Date(iso);
  if (isNaN(dt)) return '';
  return dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) + ' · ' +
         dt.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
}
const initials = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const sum = (arr, k = 'amount') => arr.reduce((s, x) => s + (Number(x[k]) || 0), 0);

const ICON = {
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
  cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
  chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="m9 18 6-6-6-6"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/></svg>',
  sheet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
  key: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="4.5"/><path d="m11 12 8-8 3 3-3 3-2-2-2 2"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/></svg>',
  inbox: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.4 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.4-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.8 1.1z"/></svg>',
  cloud: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 10h-1.3A7 7 0 1 0 5 16"/><path d="M12 12v9M8 17l4 4 4-4"/></svg>'
};

/* ---------------------------------------------- toast */
let toastT;
function toast(msg, kind) {
  const t = $('#toast');
  t.textContent = msg;
  t.className = 'toast on' + (kind ? ' ' + kind : '');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.className = 'toast', 2600);
}

/* ---------------------------------------------- bottom sheet */
let sheetLocked = false;
function openSheet(html, locked) {
  sheetLocked = !!locked;
  $('#sheetBody').innerHTML = html;
  $('#sheet').scrollTop = 0;
  $('#sheetBg').classList.add('on');
  $('#sheet').classList.add('on');
}
function closeSheet() {
  sheetLocked = false;
  $('#sheetBg').classList.remove('on');
  $('#sheet').classList.remove('on');
}
$('#sheetBg').addEventListener('click', () => { if (!sheetLocked) closeSheet(); });

/* ============================================================
   LOGIN
   ============================================================ */
let pin = '';
function renderPinpad() {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'];
  $('#pinPad').innerHTML = keys.map(k =>
    k === '' ? '<span></span>' : `<button data-k="${k}">${k}</button>`).join('');
  $('#pinPad').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const k = b.dataset.k;
    if (k === '⌫') pin = pin.slice(0, -1);
    else if (pin.length < 6) pin += k;
    drawDots();
    if (navigator.vibrate) navigator.vibrate(8);
  };
  drawDots();
}
function drawDots() {
  $('#pinDots').innerHTML = Array.from({ length: 6 },
    (_, i) => `<span class="pindot${i < pin.length ? ' on' : ''}"></span>`).join('');
}

async function doLogin() {
  const u = $('#loginUser').value.trim();
  const btn = $('#loginBtn');
  $('#loginMsg').textContent = '';
  if (!u) { $('#loginMsg').textContent = 'Enter your username.'; return; }
  if (pin.length < 4) { $('#loginMsg').textContent = 'Enter your 4-digit PIN.'; return; }
  if (!Store.configured()) { $('#loginMsg').textContent = 'API_URL is not set in js/config.js yet.'; return; }
  btn.disabled = true; btn.innerHTML = '<span class="spinner"></span>';
  try {
    const typed = pin;
    const r = await Store.login(u, pin);
    pin = ''; drawDots();
    await enterApp();
    if (r.mustChangePin) changePin(typed);
  } catch (err) {
    // Chrome says "Failed to fetch", Safari "Load failed", Firefox "NetworkError…"
    const network = err instanceof TypeError || /fetch|load failed|network/i.test(err.message);
    $('#loginMsg').textContent = network
      ? 'Cannot reach the server (' + err.message + '). Tap "Run connection check" below.'
      : err.message;
    $('#netCheckBtn').classList.toggle('hidden', !network);
    pin = ''; drawDots();
  } finally {
    btn.disabled = false; btn.textContent = 'Sign in';
  }
}
$('#loginBtn').addEventListener('click', doLogin);

// Step-by-step test of the path to the Apps Script server, so a failing phone can
// show which hop breaks. Sends no PIN or token — only the public "ping".
async function connectionCheck() {
  const out = $('#netCheck');
  out.classList.remove('hidden');
  const lines = [];
  const show = () => { out.textContent = lines.join('\n'); };
  const step = async (label, fn) => {
    lines.push('… ' + label); show();
    const t0 = Date.now();
    try { const r = await fn(); lines[lines.length - 1] = '✔ ' + label + ' — ' + r + ' (' + (Date.now() - t0) + ' ms)'; }
    catch (e) { lines[lines.length - 1] = '✘ ' + label + ' — ' + (e.name || 'Error') + ': ' + e.message + ' (' + (Date.now() - t0) + ' ms)'; }
    show();
  };
  lines.push('App v' + CFG.VERSION + ' · online: ' + navigator.onLine + ' · ' + (matchMedia('(display-mode: standalone)').matches ? 'installed app' : 'browser tab'));
  lines.push(navigator.userAgent);
  lines.push('Server: …' + String(CFG.API_URL).slice(-16));
  await step('Read server (GET)', async () => {
    const r = await fetch(CFG.API_URL, { method: 'GET', redirect: 'follow', cache: 'no-store' });
    const t = await r.text(); return r.status + ' ' + t.slice(0, 40);
  });
  await step('Send to server (POST ping)', async () => {
    const r = await fetch(CFG.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'ping' }), redirect: 'follow', cache: 'no-store' });
    const t = await r.text(); return r.status + ' ' + t.slice(0, 40);
  });
  lines.push('', 'Take a screenshot of this box and send it to support.');
  show();
}
$('#netCheckBtn').addEventListener('click', connectionCheck);
$('#loginUser').addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
document.addEventListener('keydown', e => {
  if ($('#login').classList.contains('hidden')) return;
  if (document.activeElement === $('#loginUser')) return;
  if (/^\d$/.test(e.key) && pin.length < 6) { pin += e.key; drawDots(); }
  if (e.key === 'Backspace') { pin = pin.slice(0, -1); drawDots(); }
  if (e.key === 'Enter') doLogin();
});

/* ============================================================
   NAVIGATION
   ============================================================ */
let current = 'home';
function go(screen) {
  current = screen;
  $$('.screen').forEach(s => s.classList.toggle('active', s.id === 's-' + screen));
  $$('.nav button[data-go]').forEach(b => b.classList.toggle('on', b.dataset.go === screen));
  window.scrollTo({ top: 0 });
  render();
}
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]');
  if (g) go(g.dataset.go);
});
window.addEventListener('scroll', () => {
  $$('.topbar').forEach(t => t.classList.toggle('scrolled', window.scrollY > 6));
});

/* ============================================================
   HEALTH LOGIC — built on js/rules.js
   ============================================================ */
const T = window.RULES;
const D = () => Store.data;
const memberById = id => D().members.find(m => m.id === id) || null;
const memberName = id => (memberById(id) || {}).name || '?';
const LEVEL_RANK = { red: 3, amber: 2, ok: 1 };
const worst = arr => arr.reduce((w, x) => (LEVEL_RANK[x] || 0) > (LEVEL_RANK[w] || 0) ? x : w, '');
const fmtNum = n => { n = Number(n); return isNaN(n) ? '' : (Math.round(n * 100) / 100).toLocaleString('en-IN'); };

function addMonths(dateStr, m) {
  const d = new Date(String(dateStr).slice(0, 10) + 'T00:00:00');
  if (isNaN(d)) return '';
  d.setMonth(d.getMonth() + m);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

// Lab values for one member: { testKey: [newest, older, ...] }
function labsByTest(memberId) {
  const out = {};
  D().labs.filter(l => l.memberId === memberId && l.value !== '' && l.value != null).forEach(l => {
    (out[l.test] = out[l.test] || []).push(l);
  });
  Object.values(out).forEach(a => a.sort((x, y) => String(y.date).localeCompare(String(x.date))));
  return out;
}
function judge(lab, m) {
  const t = T.TEST_BY_KEY[lab.test];
  if (!t) return { level: '', msg: '' };
  return t.check(Number(lab.value), m);
}

// Active supplements grouped by nutrient with the day total vs upper limit
function suppTotals(memberId) {
  const m = memberById(memberId);
  const groups = {};
  D().supps.filter(s => s.memberId === memberId && s.status !== 'Stopped').forEach(s => {
    (groups[s.nutrient] = groups[s.nutrient] || []).push(s);
  });
  return Object.keys(groups).map(n => {
    const list = groups[n];
    const total = list.reduce((t, s) => t + T.dailyAmount(s), 0);
    const ul = T.upperLimit(n, m);
    const level = ul == null ? '' : total > ul ? 'red' : total > 0.8 * ul ? 'amber' : 'ok';
    return { nutrient: n, unit: (T.NUT_BY_KEY[n] || {}).unit || '', list, total, ul, level };
  });
}

// Everything that needs attention, for one member or the whole family
function alertsFor(m) {
  const out = [];
  const byTest = labsByTest(m.id);
  Object.keys(byTest).forEach(k => {
    const lab = byTest[k][0], r = judge(lab, m), t = T.TEST_BY_KEY[k];
    if (r.level === 'red' || r.level === 'amber')
      out.push({ level: r.level, member: m, title: (t ? t.label : k) + ' ' + fmtNum(lab.value) + ' ' + (t ? t.unit : ''), msg: r.msg, date: lab.date });
  });
  suppTotals(m.id).forEach(g => {
    if (g.level === 'red') out.push({ level: 'red', member: m, title: g.nutrient + ': ' + fmtNum(g.total) + ' ' + g.unit + '/day', msg: 'Above the safe upper limit of ' + fmtNum(g.ul) + ' ' + g.unit + '/day — drop a product or check with a doctor' });
    else if (g.level === 'amber') out.push({ level: 'amber', member: m, title: g.nutrient + ': ' + fmtNum(g.total) + ' ' + g.unit + '/day', msg: 'Close to the upper limit of ' + fmtNum(g.ul) + ' ' + g.unit + '/day' });
    if (g.list.length > 1) out.push({ level: 'amber', member: m, title: g.nutrient + ' in ' + g.list.length + ' products', msg: 'Same nutrient from more than one product — usually one is enough' });
  });
  D().supps.filter(s => s.memberId === m.id && s.status !== 'Stopped').forEach(s => {
    T.supplementWarnings(s, m).filter(w => w.level === 'red').forEach(w =>
      out.push({ level: 'red', member: m, title: (s.product || s.nutrient), msg: w.msg }));
  });
  return out;
}

// Re-tests: from lab results (by level) and from supplement re-test dates
function retestsFor(m) {
  const out = [];
  const byTest = labsByTest(m.id);
  Object.keys(byTest).forEach(k => {
    const lab = byTest[k][0], r = judge(lab, m), t = T.TEST_BY_KEY[k];
    if (!lab.date || !r.level) return;
    out.push({ member: m, test: t ? t.label : k, due: addMonths(lab.date, T.RETEST_MONTHS[r.level]), why: 'last ' + prettyDate(lab.date) });
  });
  const NUT_TEST = { 'Vitamin D': 'vitd', 'Vitamin B12': 'b12', Iron: 'ferritin', Calcium: 'calcium', 'Folic acid': 'folate' };
  const seen = new Set();
  D().supps.filter(s => s.memberId === m.id && s.status !== 'Stopped' && s.retestDate).forEach(s => {
    // one line per nutrient; skip it if a lab re-test of the same value is already due earlier
    const lab = byTest[NUT_TEST[s.nutrient]];
    if (seen.has(s.nutrient)) return;
    seen.add(s.nutrient);
    if (lab && out.some(r => r.test === T.TEST_BY_KEY[NUT_TEST[s.nutrient]].label && r.due <= s.retestDate)) return;
    out.push({ member: m, test: s.nutrient, due: s.retestDate, why: 'on ' + (s.product || s.nutrient) });
  });
  return out.sort((a, b) => String(a.due).localeCompare(String(b.due)));
}

function memberLevel(m) {
  return worst(alertsFor(m).map(a => a.level)) || (labsByTest(m.id) && Object.keys(labsByTest(m.id)).length ? 'ok' : '');
}

/* ============================================================
   HOME
   ============================================================ */
function renderHome() {
  const u = Store.user || {};
  $('#greetName').textContent = 'Hello, ' + String(u.name || '').split(' ')[0];
  $('#greetSub').textContent = longDate() + (Store.queue.length ? ' · ' + Store.queue.length + ' unsynced' : '');
  $('#homeAvatar').textContent = initials(u.name);
  $('#homeBanner').innerHTML = syncBanner();

  const members = D().members;
  const alerts = members.flatMap(alertsFor).sort((a, b) => LEVEL_RANK[b.level] - LEVEL_RANK[a.level]);
  const reds = alerts.filter(a => a.level === 'red').length;
  const ambers = alerts.filter(a => a.level === 'amber').length;
  const dueSoon = members.flatMap(retestsFor).filter(r => daysFrom(r.due) != null && daysFrom(r.due) <= 30);

  $('#kpiTotal').textContent = !members.length ? 'Start here' : !D().labs.length ? 'Add lab results' : reds ? reds + ' to show a doctor' : ambers ? ambers + ' to improve' : 'All clear';
  $('#kpiNote').textContent = members.length + ' member' + (members.length === 1 ? '' : 's') + ' · ' + D().labs.length + ' lab values · ' + D().supps.filter(s => s.status !== 'Stopped').length + ' supplements';
  $('#kpiChips').innerHTML = members.length ? `
    <div class="hero-chip"><b>${reds}</b><span>red flags</span></div>
    <div class="hero-chip"><b>${ambers}</b><span>to improve</span></div>
    <div class="hero-chip"><b>${dueSoon.length}</b><span>re-tests in 30 days</span></div>` : '';

  const rows = alerts.slice(0, 8).map(alertCard);
  dueSoon.slice(0, 5).forEach(r => rows.push(`<button class="item amber" data-member="${esc(r.member.id)}">
      <div class="body"><div class="r1"><span class="nm">Re-test ${esc(r.test)}</span><span class="pill amber">${esc(dueLabel(r.due))}</span></div>
      <div class="meta">${esc(r.member.name)} · ${esc(r.why)}</div></div></button>`));
  $('#alertList').innerHTML = rows.length ? rows.join('')
    : members.length ? emptyBlock('Nothing urgent', 'Add the latest lab reports to keep this up to date.')
    : emptyBlock('Add your family', 'Tap + to add each family member, then their lab results and supplements.');
  $('#homeList').innerHTML = members.map(memberCard).join('');
}

function dueLabel(due) {
  const n = daysFrom(due);
  if (n == null) return '';
  if (n < 0) return 'overdue ' + (-n) + 'd';
  if (n === 0) return 'today';
  return 'in ' + n + 'd';
}

function alertCard(a) {
  return `<button class="item ${a.level}" data-member="${esc(a.member.id)}">
    <div class="body">
      <div class="r1"><span class="nm">${esc(a.title)}</span><span class="pill ${a.level}">${a.level === 'red' ? 'Doctor' : 'Improve'}</span></div>
      <div class="meta" style="white-space:normal">${esc(a.member.name)} · ${esc(a.msg)}</div>
    </div></button>`;
}

function memberCard(m) {
  const lvl = memberLevel(m);
  const age = T.ageOf(m);
  const n = alertsFor(m).length;
  const tag = lvl === 'red' ? '<span class="pill red">See doctor</span>' : lvl === 'amber' ? '<span class="pill amber">' + n + ' to improve</span>'
    : lvl === 'ok' ? '<span class="pill ok">OK</span>' : '<span class="pill grey">No tests yet</span>';
  const labs = Object.keys(labsByTest(m.id)).length;
  const sup = D().supps.filter(s => s.memberId === m.id && s.status !== 'Stopped').length;
  return `<button class="item ${lvl}" data-member="${esc(m.id)}">
    <div class="ini">${esc(initials(m.name))}</div>
    <div class="body">
      <div class="r1"><span class="nm">${esc(m.name)}</span>${tag}</div>
      <div class="meta">${esc([m.relation, age != null ? age + ' y' : '', m.diet].filter(Boolean).join(' · '))}</div>
      <div class="r3"><span>${labs} test${labs === 1 ? '' : 's'}</span><span>${sup} supplement${sup === 1 ? '' : 's'}</span></div>
    </div></button>`;
}

/* ============================================================
   FAMILY
   ============================================================ */
function renderFamily() {
  const order = { Self: 1, Spouse: 2, Child: 3, Parent: 4, 'Parent-in-law': 5, Other: 6 };
  const list = D().members.slice().sort((a, b) => (order[a.relation] || 9) - (order[b.relation] || 9) || String(a.name).localeCompare(b.name));
  $('#memberList').innerHTML = list.length ? list.map(memberCard).join('')
    : (Store.syncing ? syncBanner() : emptyBlock('No family members', 'Tap + to add the first one.'));
}

document.addEventListener('click', e => {
  const it = e.target.closest('[data-member]');
  if (it && !e.target.closest('[data-act]')) openMember(it.dataset.member);
});

function emptyBlock(t, p) { return `<div class="empty">${ICON.inbox}<b>${esc(t)}</b><p>${esc(p)}</p></div>`; }
function kv(k, v) { return `<div class="kv"><span class="k">${esc(k)}</span><span class="v">${esc(v)}</span></div>`; }

/* ---------------- member page ---------------- */
function openMember(id) {
  const m = memberById(id);
  if (!m) return;
  const age = T.ageOf(m);
  const byTest = labsByTest(m.id);
  const meds = T.medicineNotes(m);

  const labRows = T.TESTS.filter(t => byTest[t.key]).map(t => {
    const [last, prev] = byTest[t.key];
    const r = judge(last, m);
    const trend = prev ? ' · was ' + fmtNum(prev.value) + ' (' + prettyDate(prev.date) + ')' : '';
    return `<div class="lrow tap" data-act="lab" data-id="${esc(last.id)}">
      <div class="lt"><b>${esc(t.label)} <span class="pill ${r.level}">${r.level === 'red' ? 'Doctor' : r.level === 'amber' ? 'Improve' : 'OK'}</span></b><span>${esc(r.msg)}${esc(trend)}</span></div>
      <div class="lv"><b>${esc(fmtNum(last.value))}</b><span>${esc(t.unit)} · ${esc(prettyDate(last.date))}</span></div></div>`;
  }).join('');

  const totals = suppTotals(m.id);
  const suppRows = totals.map(g => {
    const pct = g.ul ? Math.min(100, Math.round(g.total / g.ul * 100)) : 0;
    const items = g.list.map(s => {
      const warn = T.supplementWarnings(s, m);
      return `<div class="lrow tap" data-act="supp" data-id="${esc(s.id)}">
        <div class="lt"><b>${esc(s.product || s.nutrient)}</b>
          <span>${esc(fmtNum(s.dose) + ' ' + g.unit + ' × ' + (s.servings || 1) + ' · ' + (s.frequency || 'Daily') + (s.status === 'Planned' ? ' · planned' : ''))}${s.reason ? ' · ' + esc(s.reason) : ''}</span>
          ${warn.map(w => `<span class="pill ${w.level}" style="margin-top:4px;white-space:normal">${esc(w.msg)}</span>`).join('')}</div>
        <div class="lv">${s.retestDate ? `<span>re-test</span><b style="font-size:12px">${esc(prettyDate(s.retestDate))}</b>` : ''}</div></div>`;
    }).join('');
    return `<div class="card" style="margin-top:10px">
      <div style="display:flex;align-items:baseline;gap:8px"><b style="flex:1">${esc(g.nutrient)}</b>
        <span style="font-size:13px;font-weight:700">${esc(fmtNum(g.total))} ${esc(g.unit)}/day</span></div>
      ${g.ul != null ? `<div class="bar"><i class="${g.level}" style="width:${pct}%"></i></div>
        <div style="font-size:11.5px;color:var(--text-3);margin-top:4px">${pct}% of the safe upper limit (${esc(fmtNum(g.ul))} ${esc(g.unit)}/day for age ${age})</div>`
        : `<div style="font-size:11.5px;color:var(--text-3);margin-top:4px">${esc((T.NUT_BY_KEY[g.nutrient] || {}).note || 'No upper limit set')}</div>`}
      ${g.level === 'red' ? '<div class="note-box red">Over the safe limit. Stop one product, or check with a doctor before continuing.</div>' : ''}
      ${items}</div>`;
  }).join('');

  const stopped = D().supps.filter(s => s.memberId === m.id && s.status === 'Stopped');
  const retests = retestsFor(m).slice(0, 6);

  openSheet(`
    <h3>${esc(m.name)}</h3>
    <p class="sub">${esc([m.relation, age != null ? age + ' years' : '', m.sex === 'F' ? 'Female' : m.sex === 'M' ? 'Male' : '', m.diet, m.pregnancy && m.pregnancy !== 'No' ? m.pregnancy : '', m.lives === 'Other city' ? 'lives in another city' : ''].filter(Boolean).join(' · '))}</p>
    ${m.conditions || m.medicines ? `<div class="card">${m.conditions ? kv('Conditions', m.conditions) : ''}${m.medicines ? kv('Medicines', m.medicines) : ''}</div>` : ''}
    ${meds.map(t => `<div class="note-box">💊 ${esc(t)}</div>`).join('')}

    <div class="card-title" style="margin:18px 0 8px">Lab results</div>
    <div class="card">${labRows || '<div style="font-size:13.5px;color:var(--text-2)">No results yet. See docs/Which tests to take.md for what to book.</div>'}</div>
    <button class="btn ghost sm" data-act="addlab" data-id="${esc(m.id)}" style="margin-top:10px">+ Add lab results</button>

    <div class="card-title" style="margin:20px 0 0">Supplements</div>
    ${suppRows || '<div class="card" style="margin-top:10px;font-size:13.5px;color:var(--text-2)">None recorded. Add everything they take, even tonics and gummies.</div>'}
    ${stopped.length ? `<div style="font-size:12.5px;color:var(--text-3);margin-top:8px">Stopped: ${stopped.map(s => `<span class="link" data-act="supp" data-id="${esc(s.id)}" style="cursor:pointer;text-decoration:underline">${esc(s.product || s.nutrient)}</span>`).join(', ')}</div>` : ''}
    <button class="btn ghost sm" data-act="addsupp" data-id="${esc(m.id)}" style="margin-top:10px">+ Add supplement</button>

    ${retests.length ? `<div class="card-title" style="margin:20px 0 8px">Next tests</div><div class="card">${retests.map(r =>
      `<div class="lrow"><div class="lt"><b>${esc(r.test)}</b><span>${esc(r.why)}</span></div><div class="lv"><b style="font-size:13px">${esc(prettyDate(r.due))}</b><span>${esc(dueLabel(r.due))}</span></div></div>`).join('')}</div>` : ''}

    <button class="btn" data-act="editmember" data-id="${esc(m.id)}" style="margin-top:20px">${ICON.edit} Edit ${esc(m.name)}</button>
    <button class="btn ghost" data-act="delmember" data-id="${esc(m.id)}" style="margin-top:10px;color:var(--danger)">${ICON.trash} Delete</button>
    <p class="disclaimer">Draft safety values — not a diagnosis. Show red results to a doctor.</p>
  `);
}

document.addEventListener('click', e => {
  const a = e.target.closest('[data-act]'); if (!a) return;
  const id = a.dataset.id, act = a.dataset.act;
  if (act === 'addlab') { closeSheet(); openLabForm(id); }
  if (act === 'addsupp') { closeSheet(); openSuppForm(null, id); }
  if (act === 'editmember') { closeSheet(); openMemberForm(id); }
  if (act === 'lab') { closeSheet(); openLabEdit(id); }
  if (act === 'supp') { closeSheet(); openSuppForm(id); }
  if (act === 'delmember') {
    const m = memberById(id);
    if (!m || !confirm('Delete ' + m.name + ' and all their lab results and supplements?')) return;
    D().labs.filter(l => l.memberId === id).forEach(l => Store.remove('labs', l.id));
    D().supps.filter(s => s.memberId === id).forEach(s => Store.remove('supps', s.id));
    Store.remove('members', id);
    closeSheet(); toast('Deleted', 'ok'); render();
  }
  if (act === 'pick') {
    closeSheet();
    if (id === 'member') openMemberForm(null);
    if (!D().members.length && id !== 'member') { toast('Add a family member first', 'err'); openMemberForm(null); return; }
    if (id === 'lab') openLabForm(null);
    if (id === 'supp') openSuppForm(null, null);
  }
});

/* ============================================================
   FORMS — one full-screen form, three kinds
   ============================================================ */
let formSave = null;
function showForm(title, html, onSave) {
  $('#formTitle').textContent = title;
  $('#formBody').innerHTML = html;
  formSave = onSave;
  $('#form').classList.add('on');
  $('#form').scrollTop = 0;
}
function closeForm() { $('#form').classList.remove('on'); }
$('#formClose').addEventListener('click', closeForm);
$('#formSave').addEventListener('click', () => {
  if (formSave && formSave() !== false) { closeForm(); render(); }
});
function saved() { toast(navigator.onLine ? 'Saved' : 'Saved on this phone — will sync', 'ok'); }

const sel = (id, opts, val, extra = '') => `<select id="${id}" ${extra}>${opts.map(o => {
  const [v, t] = Array.isArray(o) ? o : [o, o];
  return `<option value="${esc(v)}"${String(v) === String(val) ? ' selected' : ''}>${esc(t)}</option>`;
}).join('')}</select>`;
const num = (id, val, ph = '', extra = '') => `<input id="${id}" type="number" inputmode="decimal" step="any" value="${esc(val === '' || val == null ? '' : val)}" placeholder="${ph}" ${extra}>`;
const memberOpts = () => D().members.map(m => [m.id, m.name]);
const v = id => $(id).value.trim();

$('#addBtn').addEventListener('click', () => openSheet(`
  <h3>Add</h3>
  <div class="choice">
    <button class="btn ghost" data-act="pick" data-id="lab">🧪 Lab results from a report</button>
    <button class="btn ghost" data-act="pick" data-id="supp">💊 A supplement someone takes</button>
    <button class="btn ghost" data-act="pick" data-id="member">👤 A family member</button>
  </div>`));

/* ---------------- member ---------------- */
function openMemberForm(id) {
  const m = Object.assign({ id: '', name: '', relation: 'Self', birthYear: '', sex: 'M', diet: 'Veg', pregnancy: 'No', conditions: '', medicines: '', lives: 'Same home', notes: '' },
    id ? memberById(id) : {});
  showForm(id ? 'Edit member' : 'New family member', `
    <div class="field"><label>Name *</label><input id="mName" value="${esc(m.name)}" placeholder="e.g. Papa"></div>
    <div class="row2">
      <div class="field"><label>Relation</label>${sel('mRel', ['Self', 'Spouse', 'Child', 'Parent', 'Parent-in-law', 'Other'], m.relation)}</div>
      <div class="field"><label>Year of birth *</label>${num('mBirth', m.birthYear, 'e.g. 1958')}</div>
    </div>
    <div class="row2">
      <div class="field"><label>Sex</label>${sel('mSex', [['M', 'Male'], ['F', 'Female']], m.sex)}</div>
      <div class="field"><label>Diet</label>${sel('mDiet', ['Veg', 'Egg', 'Non-veg', 'Jain', 'Vegan'], m.diet)}</div>
    </div>
    <div class="row2">
      <div class="field"><label>Pregnancy</label>${sel('mPreg', ['No', 'Planning', 'Pregnant', 'Breastfeeding'], m.pregnancy || 'No')}</div>
      <div class="field"><label>Lives</label>${sel('mLives', ['Same home', 'Other city'], m.lives)}</div>
    </div>
    <div class="field"><label>Health conditions</label><input id="mCond" value="${esc(m.conditions)}" placeholder="e.g. Type 2 diabetes, thyroid, BP"></div>
    <div class="field"><label>Regular medicines</label><textarea id="mMeds" rows="2" placeholder="e.g. Metformin 500, Thyronorm 50, Pantoprazole">${esc(m.medicines)}</textarea></div>
    <div class="field"><label>Notes</label><textarea id="mNotes" rows="2">${esc(m.notes)}</textarea></div>
  `, () => {
    const rec = Object.assign({}, m, {
      name: v('#mName'), relation: v('#mRel'), birthYear: Number(v('#mBirth')) || '', sex: v('#mSex'), diet: v('#mDiet'),
      pregnancy: v('#mPreg'), lives: v('#mLives'), conditions: v('#mCond'), medicines: v('#mMeds'), notes: v('#mNotes')
    });
    if (!rec.name) { toast('Name is required', 'err'); return false; }
    const y = new Date().getFullYear();
    if (!rec.birthYear || rec.birthYear < y - 110 || rec.birthYear > y) { toast('Enter a valid year of birth', 'err'); return false; }
    if (rec.sex === 'M') rec.pregnancy = 'No';
    Store.save('members', rec); saved();
  });
}

/* ---------------- lab results: many tests from one report ---------------- */
function openLabForm(memberId) {
  const groups = [...new Set(T.TESTS.map(t => t.group))];
  showForm('Lab results', `
    <div class="row2">
      <div class="field"><label>Family member</label>${sel('lMember', memberOpts(), memberId || (D().members[0] || {}).id)}</div>
      <div class="field"><label>Report date</label><input id="lDate" type="date" value="${todayStr()}"></div>
    </div>
    <p style="font-size:13px;color:var(--text-2);margin:0 0 4px">Type only the values on this report; leave the rest blank. Check the unit matches the report.</p>
    <div class="labgrid">${groups.map(g => `<div class="grp">${esc(g)}</div>` + T.TESTS.filter(t => t.group === g).map(t => `
      <div class="field"><label>${esc(t.label)} <span class="unit">${esc(t.unit)}</span></label>${num('lv_' + t.key, '')}</div>`).join('')).join('')}</div>
    <div class="field"><label>Lab / notes</label><input id="lNotes" placeholder="e.g. Tata 1mg, fasting"></div>
  `, () => {
    const memberId2 = v('#lMember'), date = v('#lDate'), notes = v('#lNotes');
    if (!memberId2 || !date) { toast('Pick the member and the report date', 'err'); return false; }
    let n = 0;
    T.TESTS.forEach(t => {
      const raw = v('#lv_' + t.key);
      if (raw === '') return;
      Store.save('labs', { memberId: memberId2, date, test: t.key, value: Number(raw), notes }); n++;
    });
    if (!n) { toast('Enter at least one value', 'err'); return false; }
    saved();
    setTimeout(() => openMember(memberId2), 50);
  });
}

function openLabEdit(id) {
  const l = D().labs.find(x => x.id === id); if (!l) return;
  const t = T.TEST_BY_KEY[l.test] || { label: l.test, unit: '' };
  showForm('Edit result', `
    <div class="field"><label>Family member</label>${sel('eMember', memberOpts(), l.memberId)}</div>
    <div class="row2">
      <div class="field"><label>Test</label>${sel('eTest', T.TESTS.map(x => [x.key, x.label + ' (' + x.unit + ')']), l.test)}</div>
      <div class="field"><label>Date</label><input id="eDate" type="date" value="${esc(l.date)}"></div>
    </div>
    <div class="field"><label>Value</label>${num('eVal', l.value)}</div>
    <div class="field"><label>Notes</label><input id="eNotes" value="${esc(l.notes)}"></div>
    <button class="btn ghost" id="eDel" style="color:var(--danger);margin-top:8px">${ICON.trash} Delete this result</button>
  `, () => {
    const val = v('#eVal');
    if (val === '') { toast('Enter a value', 'err'); return false; }
    Store.save('labs', Object.assign({}, l, { memberId: v('#eMember'), test: v('#eTest'), date: v('#eDate'), value: Number(val), notes: v('#eNotes') }));
    saved();
  });
  $('#eDel').onclick = () => {
    if (!confirm('Delete this ' + t.label + ' result?')) return;
    Store.remove('labs', id); closeForm(); toast('Deleted', 'ok'); render();
  };
}

/* ---------------- supplement ---------------- */
function openSuppForm(id, memberId) {
  const s = Object.assign({ id: '', memberId: memberId || (D().members[0] || {}).id, nutrient: 'Vitamin D', product: '', dose: '', servings: 1, frequency: 'Daily',
    status: 'Taking', reason: '', startDate: todayStr(), retestDate: addMonths(todayStr(), 3), notes: '' }, id ? D().supps.find(x => x.id === id) : {});
  showForm(id ? 'Edit supplement' : 'New supplement', `
    <div class="field"><label>Family member</label>${sel('sMember', memberOpts(), s.memberId)}</div>
    <div class="row2">
      <div class="field"><label>Nutrient</label>${sel('sNut', T.NUTRIENTS.map(n => n.key), s.nutrient)}</div>
      <div class="field"><label>Status</label>${sel('sStatus', ['Taking', 'Planned', 'Stopped'], s.status)}</div>
    </div>
    <div class="field"><label>Product name</label><input id="sProd" value="${esc(s.product)}" placeholder="e.g. Uprise D3 60K, Neurobion Forte"></div>
    <div class="row2">
      <div class="field"><label>Amount per tablet/serving <span class="unit" id="sUnit"></span></label>${num('sDose', s.dose, 'from the label')}</div>
      <div class="field"><label>Tablets each time</label>${num('sServ', s.servings, '1')}</div>
    </div>
    <div class="field"><label>How often</label>${sel('sFreq', ['Daily', 'Weekly', 'Monthly'], s.frequency)}</div>
    <div id="sCheck"></div>
    <div class="field"><label>Why (reason)</label><input id="sReason" value="${esc(s.reason)}" placeholder="e.g. B12 182, vegetarian"></div>
    <div class="row2">
      <div class="field"><label>Started</label><input id="sStart" type="date" value="${esc(s.startDate)}"></div>
      <div class="field"><label>Re-test on</label><input id="sRetest" type="date" value="${esc(s.retestDate)}"></div>
    </div>
    <div class="field"><label>Notes</label><input id="sNotes" value="${esc(s.notes)}" placeholder="e.g. prescribed by Dr …, 8 weeks"></div>
    ${id ? `<button class="btn ghost" id="sDel" style="color:var(--danger);margin-top:8px">${ICON.trash} Delete</button>` : ''}
  `, () => {
    const rec = Object.assign({}, s, readSupp());
    if (!rec.memberId) { toast('Pick a family member', 'err'); return false; }
    if (rec.nutrient !== 'Other' && !(Number(rec.dose) > 0)) { toast('Enter the amount from the label', 'err'); return false; }
    Store.save('supps', rec); saved();
    setTimeout(() => openMember(rec.memberId), 50);
  });
  const readSupp = () => ({ memberId: v('#sMember'), nutrient: v('#sNut'), status: v('#sStatus'), product: v('#sProd'),
    dose: v('#sDose') === '' ? '' : Number(v('#sDose')), servings: v('#sServ') === '' ? 1 : Number(v('#sServ')), frequency: v('#sFreq'),
    reason: v('#sReason'), startDate: v('#sStart'), retestDate: v('#sRetest'), notes: v('#sNotes') });

  // live check: total for this nutrient incl. this product vs the upper limit
  const check = () => {
    const cur = Object.assign({ id: s.id || '_new' }, readSupp());
    const m = memberById(cur.memberId);
    const n = T.NUT_BY_KEY[cur.nutrient] || {};
    $('#sUnit').textContent = n.unit || '';
    const others = D().supps.filter(x => x.memberId === cur.memberId && x.nutrient === cur.nutrient && x.status !== 'Stopped' && x.id !== s.id);
    const total = others.reduce((t, x) => t + T.dailyAmount(x), 0) + (cur.status === 'Stopped' ? 0 : T.dailyAmount(cur));
    const ul = T.upperLimit(cur.nutrient, m);
    const warns = T.supplementWarnings(cur, m);
    let html = '';
    if (ul != null && total > 0) {
      const lvl = total > ul ? 'red' : total > 0.8 * ul ? 'amber' : 'ok';
      html += `<div class="note-box${lvl === 'red' ? ' red' : ''}"><b>${esc(fmtNum(total))} ${esc(n.unit)}/day</b> of ${esc(cur.nutrient)} in total${others.length ? ' (with ' + others.length + ' other product' + (others.length > 1 ? 's' : '') + ')' : ''} · safe upper limit ${esc(fmtNum(ul))} ${esc(n.unit)}/day
        <div class="bar"><i class="${lvl}" style="width:${Math.min(100, Math.round(total / ul * 100))}%"></i></div></div>`;
    }
    warns.forEach(w => { html += `<div class="note-box${w.level === 'red' ? ' red' : ''}">${esc(w.msg)}</div>`; });
    if (n.note) html += `<div class="note-box">${esc(n.note)}</div>`;
    $('#sCheck').innerHTML = html;
  };
  ['#sMember', '#sNut', '#sStatus', '#sDose', '#sServ', '#sFreq'].forEach(k => {
    $(k).addEventListener('input', check); $(k).addEventListener('change', check);
  });
  check();
  if (id) $('#sDel').onclick = () => {
    if (!confirm('Delete this supplement? (Use Status → Stopped to keep the history.)')) return;
    Store.remove('supps', id); closeForm(); toast('Deleted', 'ok'); render();
  };
}

/* ============================================================
   MORE
   ============================================================ */
function renderMore() {
  const u = Store.user || {};
  $('#moreAvatar').textContent = initials(u.name);
  $('#moreName').textContent = u.name || '—';
  $('#moreRole').textContent = (u.role || 'Staff') + ' · @' + (u.username || '');
  $('#verLabel').textContent = CFG.APP_NAME + ' v' + CFG.VERSION +
    (Store.lastSync ? ' · synced ' + prettyTime(Store.lastSync) : '');

  const isAdmin = u.role === 'Admin';
  const dark = document.documentElement.dataset.theme === 'dark';
  const items = [
    { k: 'sync', i: ICON.cloud, t: 'Sync now', s: Store.queue.length ? Store.queue.length + ' pending change(s)' : 'Everything is up to date' },
    { k: 'export', i: ICON.down, t: 'Export lab results', s: 'CSV of every lab value, for the doctor' },
    isAdmin ? { k: 'staff', i: ICON.users, t: 'Logins & PINs', s: Store.users.length + ' login' + (Store.users.length === 1 ? '' : 's') } : null,
    { k: 'pin', i: ICON.key, t: 'Change my PIN', s: 'Keep your account secure' },
    { k: 'theme', i: ICON.moon, t: 'Dark mode', s: dark ? 'On' : 'Follows your phone', toggle: dark },
    isAdmin && CFG.SHEET_URL ? { k: 'sheet', i: ICON.sheet, t: 'Open Google Sheet', s: 'The database behind this app' } : null
  ].filter(Boolean);

  $('#moreMenu').innerHTML = items.map(it => `
    <button class="listrow" data-more="${it.k}" style="width:100%">
      <div class="ic">${it.i}</div>
      <div class="tx"><b>${esc(it.t)}</b><span>${esc(it.s)}</span></div>
      ${it.toggle === undefined ? `<span class="arrow">${ICON.chev}</span>` : `<span class="switch${it.toggle ? ' on' : ''}"></span>`}
    </button>`).join('');
}

document.addEventListener('click', async e => {
  const m = e.target.closest('[data-more]'); if (!m) return;
  const k = m.dataset.more;
  if (k === 'sync') { await doSync(); }
  if (k === 'export') exportCSV();
  if (k === 'staff') editStaff();
  if (k === 'pin') changePin();
  if (k === 'sheet') window.open(CFG.SHEET_URL, '_blank');
  if (k === 'theme') {
    const dark = document.documentElement.dataset.theme === 'dark';
    document.documentElement.dataset.theme = dark ? 'light' : 'dark';
    try { localStorage.setItem(LS.THEME, dark ? 'light' : 'dark'); } catch (err) {}
    renderMore();
  }
});

/* ---------------- logins & PINs (Admin) ---------------- */
function editStaff() {
  const users = JSON.parse(JSON.stringify(Store.users));
  const baseline = users.map(u => u.username);
  openSheet(`
    <h3>Logins & PINs</h3>
    <p class="sub">Usernames that can open this app. Keep at least one Admin. A PIN you set here is temporary — the person must choose their own the first time they sign in.</p>
    <div id="staffList">${users.map(u => staffRow(u, false)).join('')}</div>
    <button class="btn ghost sm" id="addStaff" style="margin-top:6px">+ Add login</button>
    <button class="btn" id="saveStaff" style="margin-top:14px">Save logins</button>
  `);
  $('#addStaff').onclick = () => $('#staffList').insertAdjacentHTML('beforeend',
    staffRow({ username: '', name: '', role: 'Staff', active: true }, true));
  $('#staffList').addEventListener('click', ev => {
    const d = ev.target.closest('.del');
    if (d) {
      const un = d.closest('.card').querySelector('[data-u]').value.trim().toLowerCase();
      if (un && un === (Store.user || {}).username) { toast('You cannot remove your own login', 'err'); return; }
      d.closest('.card').remove();
    }
    const sw = ev.target.closest('.switch'); if (sw) sw.classList.toggle('on');
  });
  $('#saveStaff').onclick = () => {
    const out = [];
    for (const c of $$('#staffList .card')) {
      const u = {
        username: c.querySelector('[data-u]').value.trim().toLowerCase(),
        name: c.querySelector('[data-n]').value.trim(),
        pin: c.querySelector('[data-p]').value.trim(),
        role: c.querySelector('[data-r]').value,
        active: c.querySelector('.switch').classList.contains('on'),
        isNew: c.dataset.new === '1'
      };
      if (!u.username && !u.name) continue;
      if (!u.username || !u.name) { toast('Every login needs a name and a username', 'err'); return; }
      if (!/^[a-z0-9._-]+$/.test(u.username)) { toast('Username "' + u.username + '": letters and numbers only', 'err'); return; }
      if (u.isNew && !u.pin) { toast('Set a temporary PIN for ' + u.name, 'err'); return; }
      if (u.pin && !/^\d{4,6}$/.test(u.pin)) { toast('PIN for ' + u.name + ' must be 4-6 digits', 'err'); return; }
      if (out.some(x => x.username === u.username)) { toast('Username "' + u.username + '" is used twice', 'err'); return; }
      out.push(u);
    }
    if (!out.some(u => u.role === 'Admin' && u.active)) { toast('Keep at least one active Admin', 'err'); return; }
    Store.saveUsers(out, baseline);
    closeSheet(); toast('Logins saved', 'ok'); render();
  };
}
function staffRow(u, isNew) {
  return `<div class="card" style="margin-bottom:10px" data-new="${isNew ? 1 : 0}">
    <div class="row2">
      <div class="field" style="margin-bottom:8px"><label>Name</label><input data-n value="${esc(u.name)}"></div>
      <div class="field" style="margin-bottom:8px"><label>Username</label><input data-u value="${esc(u.username)}" autocapitalize="none" ${isNew ? '' : 'readonly'}></div>
    </div>
    <div class="row2">
      <div class="field" style="margin-bottom:8px"><label>${isNew ? 'Temporary PIN' : 'Reset PIN'}</label><input data-p inputmode="numeric" maxlength="6" placeholder="${isNew ? '4-6 digits' : 'Leave blank to keep'}"></div>
      <div class="field" style="margin-bottom:8px"><label>Role</label>
        <select data-r><option${u.role !== 'Admin' ? ' selected' : ''}>Staff</option><option${u.role === 'Admin' ? ' selected' : ''}>Admin</option></select></div>
    </div>
    <div style="display:flex;align-items:center;gap:10px">
      <span style="font-size:13px;color:var(--text-2);flex:1">Active${u.mustChangePin ? ' · <em>has a temporary PIN</em>' : ''}</span>
      <span class="switch${u.active !== false ? ' on' : ''}"></span>
      <button class="del" style="width:36px;height:36px;border-radius:11px;background:var(--surface-2);color:var(--danger);display:grid;place-items:center">${ICON.trash}</button>
    </div>
  </div>`;
}

/* ---------------- change PIN ---------------- */
// forcedOld: set when signing in with a temporary PIN — the sheet cannot be dismissed.
function changePin(forcedOld) {
  const forced = typeof forcedOld === 'string';
  openSheet(`
    <h3>${forced ? 'Choose your own PIN' : 'Change PIN'}</h3>
    <p class="sub">${forced ? 'You signed in with a temporary PIN. Pick a new 4 to 6 digit PIN to continue.' : 'Use 4 to 6 digits.'}</p>
    ${forced ? '' : '<div class="field"><label>Current PIN</label><input id="pOld" inputmode="numeric" type="password"></div>'}
    <div class="field"><label>New PIN</label><input id="pNew" inputmode="numeric" type="password" maxlength="6"></div>
    <div class="field"><label>Confirm new PIN</label><input id="pNew2" inputmode="numeric" type="password" maxlength="6"></div>
    <button class="btn" id="pSave">Update PIN</button>
  `, forced);
  $('#pSave').onclick = async () => {
    const o = forced ? forcedOld : $('#pOld').value.trim(), n = $('#pNew').value.trim(), n2 = $('#pNew2').value.trim();
    if (!/^\d{4,6}$/.test(n)) { toast('PIN must be 4-6 digits', 'err'); return; }
    if (n !== n2) { toast('New PINs do not match', 'err'); return; }
    if (n === o) { toast('Pick a PIN different from the old one', 'err'); return; }
    try {
      const r = await Store.api('changePin', { oldPin: o, newPin: n });
      if (r.ok) {
        if (r.token) Store.setSession(r.token, Store.user);
        closeSheet(); toast('PIN updated', 'ok');
      }
      else toast(r.message || 'Could not update PIN', 'err');
    } catch (err) {
      if (String(err.message) === 'SESSION_EXPIRED') { closeSheet(); showLogin(); toast('Session expired, sign in again', 'err'); }
      else toast('Needs internet connection', 'err');
    }
  };
}

/* ---------------- export ---------------- */
function exportCSV() {
  const rows = D().labs.slice().sort((a, b) => memberName(a.memberId).localeCompare(memberName(b.memberId)) || String(b.date).localeCompare(String(a.date)));
  if (!rows.length) { toast('Nothing to export', 'err'); return; }
  const head = ['Member', 'Date', 'Test', 'Value', 'Unit', 'Result', 'Notes'];
  const body = rows.map(l => {
    const t = T.TEST_BY_KEY[l.test] || { label: l.test, unit: '' };
    return [memberName(l.memberId), l.date, t.label, l.value, t.unit, judge(l, memberById(l.memberId)).msg, l.notes];
  });
  const csv = [head, ...body].map(r => r.map(c => '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"').join(',')).join('\n');
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = CFG.STORAGE_PREFIX + '-labs-' + todayStr() + '.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast('CSV downloaded', 'ok');
}
$('#exportBtn').addEventListener('click', exportCSV);

/* ============================================================
   SYNC
   ============================================================ */
// Shown on Home (and in an empty list) so a slow or failed sync is never
// mistaken for "no data".
function syncBanner() {
  if (Store.syncing && !D().members.length) return `<div class="banner sync">${ICON.cloud}Loading… this can take a few seconds.</div>`;
  if (!Store.lastError) return '';
  const when = Store.lastSync ? 'showing data saved ' + prettyTime(Store.lastSync) : 'nothing saved on this phone yet';
  return `<div class="banner offline">${ICON.cloud}Couldn't sync: ${esc(Store.lastError)} — ${when}. Tap ↻ to try again.</div>`;
}

async function doSync() {
  const btn = $('#syncBtn');
  btn.style.opacity = '.5';
  const r = await Store.sync({ full: true });
  btn.style.opacity = '';
  if (r.offline) toast('You are offline — will sync later');
  else if (r.ok) {
    if (r.failed && r.failed.length) toast(r.failed[0], 'err');
    else toast(r.pushed ? 'Synced ' + r.pushed + ' change(s)' : 'Up to date', 'ok');
  }
  else if (r.error === 'SESSION_EXPIRED') { showLogin(); toast('Session expired, sign in again', 'err'); }
  else if (!r.skipped) toast(r.error || 'Sync failed', 'err');
  render();
}
$('#syncBtn').addEventListener('click', doSync);
window.addEventListener('online', () => { toast('Back online — syncing'); doSync(); });
window.addEventListener('offline', () => { toast('Offline — changes saved on this phone'); render(); });

/* ============================================================
   BOOT
   ============================================================ */
function render() {
  if (current === 'home') renderHome();
  if (current === 'family') renderFamily();
  if (current === 'more') renderMore();
}
Store.on(() => { if (!$('#app').classList.contains('hidden')) render(); });

function showLogin() {
  $('#login').classList.remove('hidden');
  $('#app').classList.add('hidden');
}

async function enterApp() {
  $('#login').classList.add('hidden');
  $('#app').classList.remove('hidden');
  go('home');
  const r = await Store.sync({ full: true });   // full load on open picks up hand edits in the Sheet
  if (r.error === 'SESSION_EXPIRED') { showLogin(); toast('Session expired, sign in again', 'err'); return; }
  render();
}

$('#logoutBtn').addEventListener('click', () => {
  if (Store.queue.length && !confirm('You have unsynced changes. Sign out anyway?')) return;
  Store.clearSession();
  showLogin();
});

(function boot() {
  try {
    const th = localStorage.getItem(LS.THEME);
    if (th) document.documentElement.dataset.theme = th;
  } catch (e) {}

  Store.load();
  renderPinpad();

  if (Store.token && Store.user) enterApp();
  else showLogin();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
  // Push pending changes and pull everyone else's every minute while the app is open.
  const bgSync = async () => {
    if (!Store.token || !navigator.onLine || document.hidden) return;
    const r = await Store.sync({ silent: true });
    if (r.error === 'SESSION_EXPIRED') { showLogin(); toast('Session expired, sign in again', 'err'); }
  };
  setInterval(bgSync, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) bgSync(); });
})();

})();
