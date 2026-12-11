'use strict';
// ================= 1.0.20 Grundlage: Spielstand, Hilfen, ruhige Menüs, Chronik-Reiter =================
function defV20() {
  return { kills: {}, seen: {}, marks: 0, split: 0, aren: 0, runes: {}, prof: { berg: 0, angel: 0, koch: 0, schmied: 0 }, rep: {}, wk: null, login: { d: '', n: 0, got: 0 }, spec: {}, bless: null, shr: [], caves: [],
    rec: { abyss: 0, tower: 0, arena: 0, mythic: 0 }, exp: [], res: { t: 0, n: 0, job: {} }, merc: null, leg: {}, cut: {}, dt: {}, aura: 0, dyes: [0, 1, 2, 3], tmap: null, sb: {}, cook: null, news: 0 };
}
me.v20 = defV20();
function applyV20(v) {
  const d = defV20(); me.v20 = d; if (!v || typeof v !== 'object') return;
  for (const k of Object.keys(d)) {
    const a = v[k], b = d[k]; if (a == null) continue;
    if (typeof b === 'number') { if (Number.isFinite(a)) d[k] = a; }
    else if (Array.isArray(b)) { if (Array.isArray(a)) d[k] = a.slice(0, 400); }
    else if (b && typeof b === 'object') { if (typeof a === 'object' && !Array.isArray(a)) d[k] = Object.assign(b, a); }
    else if (typeof a === 'object' || typeof a === typeof b) d[k] = a;
  }
}
const _saveData20 = saveData;
saveData = function () { const d = _saveData20.apply(this, arguments); d.v20 = me.v20; return d; };
const _applySave20 = applySave;
applySave = function (s) { const r = _applySave20.apply(this, arguments); applyV20(s && s.v20); return r; };
try { const sv = local.get('save'); if (sv) { applyV20(sv.v20); if (Array.isArray(sv.inv)) { const extra = sv.inv.filter(validItem).slice(0, INV_MAX); if (extra.length > me.inv.length) me.inv = extra; } } } catch (e) {}

const V20 = { tick: [], kill: [], recalc: [], day: () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }, week: () => Math.floor((Date.now() / 86400000 + 3) / 7) };
const wrng = (seed) => { let s = (seed * 2654435761) >>> 0; return () => { s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) >>> 0; return ((s ^ (s >>> 13)) >>> 0) / 4294967296; }; };
// Zusatzwerte aus allen 1.0.20-Systemen (Lebensraub, Gold, EP, Dornen, Fundglück, Schaden)
const X20 = { ls: 0, gold: 0, xp: 0, thorn: 0, mf: 0, dmg: 0, cdr: 0 };
const _recalc20 = recalc;
recalc = function () {
  const r = _recalc20.apply(this, arguments);
  for (const k in X20) X20[k] = 0;
  for (const f of V20.recalc) try { f(); } catch (e) {}
  if (X20.gold) CB.gold *= 1 + X20.gold / 100;
  if (X20.xp) CB.xp *= 1 + X20.xp / 100;
  me.hp = Math.min(me.hp, ST.maxHp); me.mp = Math.min(me.mp, ST.maxMp);
  return r;
};
window.atkMul20 = () => 1 + X20.dmg / 100;
const _dealDamage20 = dealDamage;
dealDamage = function (m, mult, opts) {
  const hp0 = me.hp, r = _dealDamage20.call(this, m, mult * (1 + X20.dmg / 100) * (window.dmgVs ? dmgVs(m, opts || {}) : 1), opts);
  if (X20.ls > 0 && !me.dead) me.hp = Math.min(ST.maxHp, me.hp + Math.max(1, Math.round(atkNow() * mult * X20.ls / 100)));
  return r;
};
const _takeDamage20 = takeDamage;
takeDamage = function (d, t) {
  const hp0 = me.hp, r = _takeDamage20.apply(this, arguments);
  if (X20.thorn > 0 && me.hp < hp0) { const m = nearestMonster(2.2); if (m && !m.dead) { const now = performance.now(); if (!m._th || now - m._th > 600) { m._th = now; _dealDamage20(m, X20.thorn / 100, { noCrit: true, col: '#c8ff9a' }); } } }
  return r;
};
// Zeitweilige Gegner in der Welt (Invasionen, geheime Bosse, Nacht-Gegner)
function tmpSpawn(x, y, t, opts) {
  const i = spawns.length; spawns.push({ x, y, t, tmp: 1 });
  const m = newMonster(i, spawns[i], null, false); m.elite = false; m.max = MT[t].hp; m.hp = m.max; if (window.applyScale) try { applyScale(m); } catch (e) {}
  if (opts) { if (opts.hpM) { m.max = Math.round(m.max * opts.hpM); m.hp = m.max; } Object.assign(m, opts); }
  M.set(i, m); return m;
}
function tmpClear(pred) { for (const [k, m] of M) if (spawns[k] && spawns[k].tmp && (!pred || pred(m))) M.delete(k); }
const _handleKill20 = handleKill;
handleKill = function (msg) {
  const m = scene === 'world' ? M.get(msg.m) : (typeof DM !== 'undefined' ? DM.get(msg.m) : null);
  const r = _handleKill20.apply(this, arguments);
  const mine = msg.by === myPeer || (Array.isArray(msg.h) && msg.h.includes(myPeer));
  for (const f of V20.kill) try { f(msg, m, mine); } catch (e) { console.error(e); }
  if (scene === 'world' && spawns[msg.m] && spawns[msg.m].tmp) setTimeout(() => M.delete(msg.m), 0);
  return r;
};
setInterval(() => { if (!$('title').hidden) return; const now = performance.now(); for (const f of V20.tick) try { f(now); } catch (e) { console.error(e); } }, 500);
function freeNear(x, y, r = 3) { for (let k = 0; k < 40; k++) { const a = x + rnd(-r, r), b = y + rnd(-r, r); if (canStand(a, b)) return [a, b]; } return [x, y]; }
function fmtT(ms) { const s = Math.max(0, Math.ceil(ms / 1000)); return s >= 3600 ? `${Math.floor(s / 3600)} h ${Math.floor(s % 3600 / 60)} min` : s >= 60 ? `${Math.floor(s / 60)} min` : `${s} s`; }
function btn20(txt, fn, cls) { const b = el('button', 'btn small' + (cls ? ' ' + cls : ''), txt); b.addEventListener('click', fn); return b; }
function card20(title, sub) { const c = el('div', 'card c20'); if (title) c.append(el('h3', null, title)); if (sub) c.append(el('p', 'muted', sub)); return c; }
function bar20(v, max, txt) { const o = el('div', 'bar20'), i = el('i'); i.style.width = clamp(v / max * 100, 0, 100) + '%'; o.append(i, el('span', null, txt != null ? txt : `${v} / ${max}`)); return o; }
function pay20(cost) { for (const [k, n] of Object.entries(cost)) { if (k === 'gold' ? me.gold < n : k === 'marks' ? me.v20.marks < n : k === 'split' ? me.v20.split < n : k === 'aren' ? me.v20.aren < n : (me.mat[k] || 0) < n) return false; } for (const [k, n] of Object.entries(cost)) { if (k === 'gold') me.gold -= n; else if (k === 'marks') me.v20.marks -= n; else if (k === 'split') me.v20.split -= n; else if (k === 'aren') me.v20.aren -= n; else me.mat[k] -= n; } return true; }
const CUR20 = { gold: 'Gold', marks: 'Elitemarken', split: 'Abgrundsplitter', aren: 'Arenamünzen' };
function cost20(cost) { return Object.entries(cost).map(([k, n]) => `${n} ${CUR20[k] || (MATS[k] ? MATS[k][0] : k)}`).join(', '); }

// Anlegen tauscht an Ort und Stelle: die Tasche rutscht nicht mehr durch
equip = function (i) {
  const it = me.inv[i]; if (!it) return;
  const k = targetSlot(it), prev = me.eq[k]; me.eq[k] = it; if (prev) me.inv[i] = prev; else me.inv.splice(i, 1);
  const ratio = me.hp / ST.maxHp; recalc(); me.hp = Math.max(1, Math.round(ratio * ST.maxHp));
  sel = prev ? { where: 'inv', i } : { where: 'eq', k }; renderSheet(); if (modal) renderModal(); sendPresence(); drawPortrait(); dirty(); sfx.coin();
};
let bagFilter = 'all';
const _renderBag20 = renderBag;
renderBag = function (body) {
  _renderBag20.apply(this, arguments);
  try {
    const bag = body.querySelector('.bag'); if (!bag) return;
    const bar = el('div', 'row bagbar');
    bar.append(btn20('Sortieren', () => { me.inv.sort((a, b) => b.r - a.r || b.t - a.t || ITEM_KINDS.indexOf(a.s) - ITEM_KINDS.indexOf(b.s) || itemScore(b) - itemScore(a)); sel = null; dirty(); renderSheet(); }));
    const junk = me.inv.filter(it => it.r === 0 && !it.u && !it.up && !it.lock);
    if (junk.length) { const g = junk.reduce((a, it) => a + Math.ceil(itemValue(it) / 3), 0); bar.append(btn20(`Gewöhnliches verschrotten (${junk.length}) · +${g} Gold`, () => { me.inv = me.inv.filter(it => !junk.includes(it)); me.gold += g; sel = null; sfx.coin(); dirty(); renderSheet(); })); }
    bag.before(bar);
    // feste Höhe für die Details: nichts springt, wenn ein anderes Teil gewählt wird
    const det = body.querySelector('.detail'); if (det) det.classList.add('fix20');
    const it = sel ? (sel.where === 'eq' ? me.eq[sel.k] : me.inv[sel.i]) : null;
    if (it && det) {
      if (window.detailX) detailX(det, it, sel);
      const lk = btn20(it.lock ? 'Gesichert ✓' : 'Sichern', () => { if (it.lock) delete it.lock; else it.lock = 1; dirty(); renderSheet(); }); lk.title = 'Gesicherte Teile werden nie in einem Rutsch verschrottet.';
      const row = det.querySelector('.row'); if (row) row.append(lk);
    }
  } catch (e) { console.error(e); }
};

// ---------- Chronik: ein Reiter für alles Langfristige ----------
const CHRON = [];
window.chronTab = 'woche';
TABS.splice(4, 0, ['chron', 'Chronik']);
function renderChron(body) {
  const nav = el('div', 'row chronnav');
  for (const pg of CHRON) { const b = el('button', 'btn small' + (pg.id === chronTab ? ' gold' : ''), pg.name + (pg.dot && pg.dot() ? ' •' : '')); b.addEventListener('click', () => { window.chronTab = pg.id; renderSheet(); }); nav.append(b); }
  body.append(nav);
  const pg = CHRON.find(p => p.id === chronTab) || CHRON[0]; if (pg) try { pg.render(body); } catch (e) { console.error(e); body.append(el('p', 'muted', 'Diese Seite konnte nicht geladen werden.')); }
}
{
  const _rs = renderSheet;
  renderSheet = function () {
    if (sheet !== 'chron') return _rs.apply(this, arguments);
    const box = $('sheet'); box.hidden = false; box.innerHTML = '';
    const p = el('div', 'panel'), head = el('div', 'panel-head'), tabs = el('div', 'tabs'); tabs.setAttribute('role', 'tablist');
    for (const [k, name] of TABS) { const t = el('button', 'tab', name); t.setAttribute('role', 'tab'); t.setAttribute('aria-selected', String(k === sheet)); t.addEventListener('click', () => openSheet(k)); tabs.append(t); }
    const x = el('button', 'close', '✕'); x.setAttribute('aria-label', 'Schließen'); x.addEventListener('click', closeSheet);
    head.append(tabs, x);
    const body = el('div', 'panel-body'); renderChron(body);
    p.append(head, body); box.append(p);
  };
  const _os = openSheet;
  openSheet = function (tab) { if (tab !== 'chron') return _os.apply(this, arguments); sheet = 'chron'; sheetTab = 'chron'; renderSheet(); };
}
// ---------- Menüs bleiben beim Antippen stehen ----------
{
  const keep = (boxId, fn, keyFn) => function () {
    const box = $(boxId), old = box.querySelector('.panel-body'), key = keyFn(), same = !box.hidden && box.dataset.k === String(key);
    const st = same && old ? old.scrollTop : 0, tabs = box.querySelector('.tabs'), tl = tabs ? tabs.scrollLeft : 0;
    const inner = same ? [...box.querySelectorAll('[data-keep]')].map(e => [e.dataset.keep, e.scrollTop]) : [];
    const r = fn.apply(this, arguments);
    box.dataset.k = String(key);
    const nb = box.querySelector('.panel-body'); if (nb && st) nb.scrollTop = st;
    const nt = box.querySelector('.tabs'); if (nt && tl) nt.scrollLeft = tl;
    for (const [k, v] of inner) { const e = box.querySelector(`[data-keep="${k}"]`); if (e) e.scrollTop = v; }
    return r;
  };
  renderSheet = keep('sheet', renderSheet, () => sheet + ':' + (window.chronTab || ''));
  renderModal = keep('modal', renderModal, () => modal + ':' + (typeof modalNpc !== 'undefined' && modalNpc ? modalNpc.id : ''));
}
