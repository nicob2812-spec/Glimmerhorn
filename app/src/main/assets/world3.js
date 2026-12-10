'use strict';
// ================= Ausbau 1.0.19: Kartenausschnitt, Wegsteine, mitwachsende Gegner, Aufträge, Boss-Auftritt =================

// ---------- Gemeinsamer Speicherstand für alle neuen Systeme ----------
const defV19 = () => ({ ways: [], pos: null, camp: null, book: null, res: {}, stash: [], tro: [], ultN: 0, gath: 0, tower: 0 });
me.v19 = defV19();
function applyV19(v) {
  me.v19 = defV19(); if (!v || typeof v !== 'object') return;
  const V = me.v19;
  if (Array.isArray(v.ways)) V.ways = [...new Set(v.ways.filter(n => Number.isInteger(n) && n >= 0 && n < 200))];
  if (Array.isArray(v.pos) && Number.isFinite(v.pos[0]) && Number.isFinite(v.pos[1])) V.pos = [v.pos[0], v.pos[1]];
  if (v.camp && Number.isFinite(v.camp.x) && Number.isFinite(v.camp.y)) V.camp = { x: Math.floor(v.camp.x), y: Math.floor(v.camp.y), lv: clamp(v.camp.lv | 0, 1, 4) };
  if (Array.isArray(v.book)) V.book = v.book.filter(s => typeof s === 'string').slice(0, 4);
  if (Array.isArray(v.stash)) V.stash = v.stash.filter(validItem).slice(0, 60);
  if (Array.isArray(v.tro)) V.tro = [...new Set(v.tro.filter(n => Number.isInteger(n) && n >= 0 && n < 200))];
  for (const k of ['ultN', 'gath', 'tower']) if (Number.isInteger(v[k]) && v[k] >= 0) V[k] = v[k];
}
const _saveData19 = saveData;
saveData = function () {
  const d = _saveData19.apply(this, arguments);
  if (!me.dead) me.v19.pos = scene === 'world' ? [Math.round(me.x * 10) / 10, Math.round(me.y * 10) / 10] : (typeof worldReturn !== 'undefined' && worldReturn ? [worldReturn.x, worldReturn.y] : me.v19.pos);
  d.v19 = me.v19; return d;
};
const _applySave19 = applySave;
applySave = function (s) { const r = _applySave19.apply(this, arguments); applyV19(s && s.v19); return r; };
try { const sv = local.get('save'); if (sv) { applyV19(sv.v19); const p = me.v19.pos; if (p && scene === 'world' && canStand(p[0], p[1])) { me.x = p[0]; me.y = p[1]; pet.x = me.x - 1; pet.y = me.y; } } } catch (e) {}

// ---------- Kleine Karte: Ausschnitt um den Spieler statt der ganzen (jetzt viermal so großen) Welt ----------
const MINI_W = 128, MINI_H = 96;
const _paintMap19 = paintMap;
paintMap = function (g, big) {
  if (big || scene !== 'world') return _paintMap19.apply(this, arguments);
  if (mini.width !== MINI_W || mini.height !== MINI_H) { mini.width = MINI_W; mini.height = MINI_H; }
  const ox = clamp(Math.round(me.x - MINI_W / 2), 0, W - MINI_W), oy = clamp(Math.round(me.y - MINI_H / 2), 0, H - MINI_H);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#16324a'; g.fillRect(0, 0, MINI_W, MINI_H); g.translate(-ox, -oy);
  try { return _paintMap19.apply(this, arguments); } finally { g.restore(); }
};

// ---------- Gegner wachsen mit: alte Gebiete bleiben eine (kleine) Herausforderung ----------
const OLD_LV = { 0: 1, 1: 3, 2: 6, 3: 7, 4: 9, 5: 12, 6: 16, 7: 6, 8: 10, 9: 13, 10: 10, 11: 3, 12: 5, 13: 22, 14: 20, 15: 21, 16: 5, 17: 6, 18: 8, 19: 8, 20: 10, 21: 12, 22: 13, 23: 15, 24: 17, 25: 17, 26: 18, 27: 20, 28: 10, 29: 11 };
MT.forEach((m, i) => { if (m.lv == null) m.lv = OLD_LV[i] || 10; });
const refHp = l => 30 + 22 * l + .5 * l * l, refDmg = l => 5 + 2.4 * l;
function scaleFor(t) {
  const lv = MT[t].lv, tl = Math.round(ST.lvl * .75);
  if (tl <= lv + 1) return { h: 1, d: 1, tl: lv };
  return { h: Math.min(8, refHp(tl) / refHp(lv)), d: Math.min(5, refDmg(tl) / refDmg(lv)), tl };
}
function applyScale(m) {
  const k = scaleFor(m.t), base = MT[m.t].hp * (m.elite ? 3 : 1), full = m.hp >= m.max;
  const r = m.max ? m.hp / m.max : 1; const old = m.t < T2 ? Math.min(1, ST.lvl / 20) : 0;
  m.max = Math.round(base * k.h * (1 + old * .6)); m.hp = full ? m.max : Math.max(1, r * m.max); m.pw = k.d * (1 + old * .9); m.scLv = ST.lvl; m.lvl = k.tl;
}
const _newMonster19 = newMonster;
newMonster = function (i, s, d, inDungeon) {
  const m = _newMonster19.apply(this, arguments);
  m.pw = 1; m.scLv = 0; m.lvl = MT[m.t].lv;
  if (!inDungeon && scene === 'world') applyScale(m);
  return m;
};
const _simOne19 = simOne;
simOne = function (m, players, dt, now, aggroMul, onAttack) {
  if (scene === 'world' && m.scLv !== ST.lvl && !m.target && m.hp >= m.max && M.get(m.sp) === m) applyScale(m);
  const had = m.target;
  const r = _simOne19.apply(this, arguments);
  if (BOSS(m.t) && m.target === myPeer && had !== myPeer && !m.intro19) { m.intro19 = 1; bossIntro(m); }
  if (BOSS(m.t) && m.target === myPeer) { bossSeen = m; bossSeenAt = now; }
  if (!m.target && m.intro19 && m.hp >= m.max) m.intro19 = 0;
  return r;
};
const _handleKill19 = handleKill;
handleKill = function (msg) {
  const lvB = ST.lvl;
  const r = _handleKill19.apply(this, arguments);
  const mine = msg && (msg.by === myPeer || (Array.isArray(msg.h) && msg.h.includes(myPeer)));
  if (mine && MT[msg.t]) {
    if (scene === 'world') { const k = scaleFor(msg.t); if (k.h > 1.05) gainXp(Math.round(MT[msg.t].xp * (msg.e ? 3 : 1) * (k.h - 1) * .45)); }
    const id = MAT19[msg.t]; if (id && (BOSS(msg.t) || Math.random() < (msg.e ? .9 : .4))) addMat(id, BOSS(msg.t) ? rint(3, 5) : msg.e ? 2 : 1, msg.x, msg.y);
    if (BOSS(msg.t) && msg.t >= T2) { addMat('urkern', msg.t >= T2 + 12 ? 1 : 2, msg.x, msg.y - .5); }
  }
  if (mine && BOSS(msg.t)) { if (!me.v19.tro.includes(msg.t)) { me.v19.tro.push(msg.t); if (typeof TROPHY !== 'undefined' && TROPHY[msg.t]) setTimeout(() => addSys(`Neue Trophäe für dein Lager: ${TROPHY[msg.t]}.`), 1500); } if (bossSeen && bossSeen.t === msg.t) bossSeenAt = 0; bossFanfare(msg); }
  return r;
};

// ---------- Neue Materialien ----------
Object.assign(MATS, {
  liane: ['Lianenfaser', '#5fd08a'], prisma: ['Prismasplitter', '#c9a0ff'], eis: ['Ewiges Eis', '#bfeaff'], urkern: ['Urkern', '#ffcf5a'],
  kraut: ['Heilkraut', '#8fd86a'], stein: ['Stein', '#a8a49a'], gold: ['Goldader', '#f2c84a'], pilz: ['Glimmerpilz', '#c58af5'], beere: ['Waldbeere', '#e85a7a'],
});
if (!MATS.holz) MATS.holz = ['Holz', '#b0803f'];
if (!MATS.erz) MATS.erz = ['Erz', '#9aa4b0'];
const MAT19 = {}; for (let i = 0; i < 3; i++) { MAT19[T2 + i] = 'liane'; MAT19[T2 + 3 + i] = 'prisma'; MAT19[T2 + 6 + i] = 'eis'; }
MAT19[T2 + 9] = 'liane'; MAT19[T2 + 10] = 'prisma'; MAT19[T2 + 11] = 'eis'; MAT19[T2 + 12] = 'liane'; MAT19[T2 + 13] = 'prisma'; MAT19[T2 + 14] = 'eis';
Object.assign(MAT19, { 16: 'ork', 17: 'ork', 19: 'kristall', 20: 'kristall', 22: 'schuppe', 23: 'knochen', 25: 'ork', 26: 'seide', 28: 'knochen', 29: 'kroete' });

// ---------- Einzigartige Beute der neuen Bosse ----------
Object.assign(UNIQUES, {
  tzaka: { s: 'g', name: 'Tzakas Reißklauen', b: { atk: 22, crit: 8 } },
  koloss: { s: 's', name: 'Splitterschild des Kolosses', b: { def: 26, hp: 120 } },
  skadi: { s: 'w', name: 'Skadis Frostzahn', b: { atk: 38, crit: 6, spell: 10 } },
  ixal: { s: 'n', name: 'Ixals Sonnenscheibe', b: { spell: 16, mp: 50 } },
  prismen: { s: 'a', name: 'Prismenharnisch', b: { def: 22, hp: 140, mp: 40 } },
  hrim: { s: 'h', name: 'Krone des Gletscherkönigs', b: { def: 18, hp: 160, spell: 8 } },
});
Object.assign(UQ_BIT, { tzaka: 256, koloss: 512, skadi: 1024, ixal: 2048, prismen: 4096, hrim: 8192 });
Object.assign(UNIQUE_OF, { [T2 + 9]: 'tzaka', [T2 + 10]: 'koloss', [T2 + 11]: 'skadi', [T2 + 12]: 'ixal', [T2 + 13]: 'prismen', [T2 + 14]: 'hrim' });

// ---------- Neue Hauptaufträge ----------
const QN0 = QUESTS.length;
QUESTS.push(
  { t: T2, n: 8, title: 'Augen im Dickicht', text: 'Reise über die Südbrücke in den Smaragddschungel und besiege 8 Dschungelpanther.', xp: 4200, gold: 900 },
  { t: T2 + 1, n: 8, title: 'Gift in der Luft', text: 'Besiege 8 Giftspucker im Smaragddschungel. Weiche ihren Geschossen aus.', xp: 4600, gold: 950 },
  { t: T2 + 2, n: 6, title: 'Steinerne Wächter', text: 'Besiege 6 Götzenwächter rund um den Götzentempel im Südwesten des Dschungels.', xp: 5200, gold: 1100 },
  { t: T2 + 12, n: 1, title: 'Die Hohepriesterin', text: 'Besiege Hohepriesterin Ixal im Götzentempel.', xp: 8000, gold: 2000 },
  { t: T2 + 9, n: 1, title: 'König des Dschungels', text: 'Besiege Tzaka den Dschungelkönig auf seiner Lichtung östlich von Lianenheim.', xp: 9000, gold: 2400 },
  { t: T2 + 3, n: 10, title: 'Klickende Scheren', text: 'Reise über die Ostbrücke in die Kristallöde und besiege 10 Kristallkrabbler.', xp: 6500, gold: 1400 },
  { t: T2 + 4, n: 8, title: 'Singende Splitter', text: 'Besiege 8 Splittergeister in der Kristallöde.', xp: 7000, gold: 1500 },
  { t: T2 + 5, n: 6, title: 'Wandelnde Prismen', text: 'Besiege 6 Prismagolems in der Kristallöde.', xp: 8000, gold: 1700 },
  { t: T2 + 13, n: 1, title: 'Herr der tausend Farben', text: 'Besiege den Prismenfürsten im Prismaturm im Nordosten.', xp: 12000, gold: 3000 },
  { t: T2 + 10, n: 1, title: 'Der Koloss erwacht', text: 'Besiege den Kristallkoloss südöstlich von Prismafurt.', xp: 14000, gold: 3400 },
  { t: T2 + 6, n: 10, title: 'Heulen im Schnee', text: 'Reise in die Frostlande im Südosten und besiege 10 Schneewölfe.', xp: 10000, gold: 2000 },
  { t: T2 + 7, n: 8, title: 'Eisiger Zauber', text: 'Besiege 8 Eishexen in den Frostlanden.', xp: 11000, gold: 2200 },
  { t: T2 + 8, n: 6, title: 'Die Yetis vom Gletscher', text: 'Besiege 6 Yetis in den Frostlanden.', xp: 13000, gold: 2600 },
  { t: T2 + 14, n: 1, title: 'Der Gletscherkönig', text: 'Besiege Gletscherkönig Hrim in der Gletscherspalte südwestlich von Eiswacht.', xp: 18000, gold: 4500 },
  { t: T2 + 11, n: 1, title: 'Frostwyrm Skadi', text: 'Besiege den Frostwyrm Skadi auf dem Eisfeld östlich von Eiswacht. Der letzte große Gegner der bekannten Welt.', xp: 24000, gold: 6000 },
);

// ---------- Kreaturen leben auch in den neuen Ländern ----------
if (typeof SPECIES !== 'undefined') for (const s of SPECIES) {
  if (!s.bio || s.leg || s.bio.some(b => b >= 20)) continue;
  if (s.el === 'frost' || (s.el === 'flut' && s.bio.includes(1))) s.bio.push(6);
  if (s.el === 'flora' || (s.el === 'flut' && s.bio.includes(3)) || (s.el === 'schatten' && s.bio.includes(3))) s.bio.push(7);
  if (s.el === 'fels' || s.el === 'licht' || (s.el === 'sturm' && s.bio.includes(2)) || (s.el === 'schatten' && s.bio.includes(4))) s.bio.push(8);
  if (s.el === 'sturm' && s.bio.includes(1)) s.bio.push(6);
  if (s.el === 'glut' && s.bio.includes(2)) s.bio.push(7);
}

// ---------- Wegsteine: kostenlose Schnellreise zwischen allen entdeckten Steinen ----------
const WAYS = [];
(function () {
  const free = (x, y) => inB(x, y) && obj[y * W + x] === O.NONE && !GBLOCK.has(ground[y * W + x]) && ground[y * W + x] !== G.PATH && ground[y * W + x] !== G.PLAZA;
  const place = (cx, cy, rr) => { for (let r = rr; r < rr + 5; r++) for (const [dx, dy] of [[-r, -1], [r, -1], [-r, 1], [r, 1], [-1, -r], [1, r], [-r, -r], [r, r]]) { const x = cx + dx, y = cy + dy; if (free(x, y) && free(x, y + 1)) { obj[y * W + x] = O.WAYSTONE; lights.push({ x: x + .5, y, r: 2.4, flick: false, col: '150,255,220' }); return; } } };
  // alte Lager und Städte bekommen einen Stein dazu
  const has = (c) => { for (let y = c.y - 9; y <= c.y + 9; y++) for (let x = c.x - 9; x <= c.x + 9; x++) if (inB(x, y) && obj[y * W + x] === O.WAYSTONE) return true; return false; };
  CAMPS.forEach(c => { if (!has(c)) place(c.x, c.y, c.town ? 5 : 2); });
  if (!has({ x: CX, y: CY })) place(CX, CY, 6);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (obj[y * W + x] === O.WAYSTONE) {
    let ci = -1, bd = 12; CAMPS.forEach((c, i) => { const d = Math.hypot(c.x - x, c.y - y); if (d < bd) { bd = d; ci = i; } });
    const vil = Math.hypot(CX - x, CY - y) < 12;
    WAYS.push({ x, y, id: vil ? 199 : ci, name: vil ? 'Dorf Glimmerholm' : ci >= 0 ? CAMPS[ci].name : 'Wegstein', b: biome[y * W + x] });
  }
})();
const wayKnown = w => w.id === 199 || me.v19.ways.includes(w.id);
function warpTo(x, y, name) {
  closeModal(); if (typeof closeSheet === 'function') closeSheet(); dismount();
  effects.push({ k: 'pillar', x: me.x, y: me.y, t: performance.now(), col: '150,255,220' });
  const fl = el('div', 'flight way'); fl.textContent = `${name} …`; $('game').append(fl);
  sfx.portal(); path = []; target = null;
  setTimeout(() => { me.x = x; me.y = y; pet.x = me.x - 1; pet.y = me.y; effects.push({ k: 'pillar', x: me.x, y: me.y, t: performance.now(), col: '150,255,220' }); sendPresence(); dirty(); }, 650);
  setTimeout(() => fl.remove(), 1400);
}
function waySpots() {
  const out = WAYS.map(w => ({ name: w.name, sub: ZONE_NAMES[w.b] || '', x: w.x + .5, y: w.y + 1.6, known: wayKnown(w) }));
  if (me.v19.camp) out.unshift({ name: 'Dein Lager', sub: 'Dein eigener Rastplatz', x: me.v19.camp.x + .5, y: me.v19.camp.y + 1.5, known: true, own: true });
  return out;
}
function renderWays() {
  const body = modalFrame('Wegstein');
  const known = waySpots().filter(s => s.known).length, all = WAYS.length + (me.v19.camp ? 1 : 0);
  body.append(el('p', 'muted', `Der Stein summt leise. Du kennst ${known} von ${all} Zielen. Reisen kostet nichts; neue Steine erwachen, sobald du an ihnen vorbeikommst.`));
  const grid = el('div', 'shop-grid');
  for (const d of waySpots().sort((a, b) => (b.known - a.known) || (Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)))) {
    const dist = Math.hypot(d.x - me.x, d.y - me.y), here = dist < 4;
    const b = el('button', 'shop-item way' + (d.own ? ' own' : ''));
    b.append(el('b', null, d.known ? d.name : '???'), el('small', 'muted', d.known ? d.sub : 'Noch nicht entdeckt.'), el('span', null, here ? 'Du bist hier' : d.known ? `${Math.round(dist)} Schritte` : '—'));
    b.disabled = here || !d.known; b.addEventListener('click', () => { if (!b.disabled) warpTo(d.x, d.y, d.name); });
    grid.append(b);
  }
  body.append(grid);
}
const _renderModal19 = renderModal;
renderModal = function () { if (modal === 'ways') return renderWays(); if (modal === 'news19') return; return _renderModal19.apply(this, arguments); };
const _interactables19 = interactables;
interactables = function () {
  const out = _interactables19.apply(this, arguments);
  if (scene === 'world') for (const w of WAYS) if (Math.abs(w.x - me.x) < 4 && Math.abs(w.y - me.y) < 4) out.push({ kind: 'ways', ref: w, x: w.x + .5, y: w.y + 1, label: 'Wegstein' });
  return out;
};
const _doInteract19 = doInteract;
doInteract = function (it) { if (it && it.kind === 'ways') { modal = 'ways'; modalNpc = null; renderModal(); sfx.shrine && sfx.shrine(); return; } return _doInteract19.apply(this, arguments); };
setInterval(() => {
  if (scene !== 'world' || !$('title').hidden) return;
  for (const w of WAYS) if (!wayKnown(w) && Math.hypot(w.x - me.x, w.y - me.y) < 6) {
    me.v19.ways.push(w.id); effects.push({ k: 'pillar', x: w.x + .5, y: w.y + 1, t: performance.now(), col: '150,255,220' });
    toast(`Wegstein erwacht: ${w.name}. Ab jetzt kannst du hierher reisen.`); sfx.shrine && sfx.shrine(); dirty();
  }
}, 900);
// Wegsteine auf der großen Karte
const _paintMapW = paintMap;
paintMap = function (g, big) {
  const r = _paintMapW.apply(this, arguments);
  if (scene === 'world' && big) {
    for (const w of WAYS) { g.fillStyle = wayKnown(w) ? '#7dffd8' : '#3a6a60'; g.fillRect(w.x - 1, w.y - 2, 2, 4); g.fillRect(w.x - 2, w.y - 1, 4, 2); }
    if (me.v19.camp) { g.fillStyle = '#ffffff'; g.fillRect(me.v19.camp.x - 2, me.v19.camp.y - 2, 5, 5); g.fillStyle = '#ff6a3a'; g.fillRect(me.v19.camp.x - 1, me.v19.camp.y - 1, 3, 3); }
  }
  return r;
};

// ---------- Boss-Auftritt und Boss-Leiste (nur während eines Bosskampfs sichtbar) ----------
const BOSS_SUB = {
  6: 'Schrecken der Aschefelder', 7: 'Herrscher allen Glibbers', 8: 'Gebieter der Gruft', 9: 'Herz des Vulkans', 12: 'Mutter der tausend Beine', 13: 'Zorn des Himmels', 14: 'Herrin der Dünen', 15: 'Der Unersättliche',
  18: 'Schrecken der Landstraße', 21: 'Herrin des ewigen Winters', 24: 'Stimme der Schlange', 27: 'Hüter des Sternenturms',
  [T2 + 9]: 'König des Smaragddschungels', [T2 + 10]: 'Berg aus lebendem Kristall', [T2 + 11]: 'Atem des Nordens', [T2 + 12]: 'Dienerin der alten Götzen', [T2 + 13]: 'Herr der tausend Farben', [T2 + 14]: 'Der im Eis thront',
};
let bossSeen = null, bossSeenAt = 0;
const bossEl = el('div', 'bossbar'); bossEl.hidden = true; bossEl.innerHTML = '<b></b><div class="bb"><i></i><u></u><u></u></div>'; $('game').append(bossEl);
const introEl = el('div', 'bossintro'); introEl.hidden = true; introEl.innerHTML = '<div class="bi-top"></div><div class="bi-mid"><b></b><span></span></div><div class="bi-bot"></div>'; $('game').append(introEl);
function bossIntro(m) {
  introEl.querySelector('b').textContent = MT[m.t].name; introEl.querySelector('span').textContent = BOSS_SUB[m.t] || 'Ein mächtiger Gegner';
  introEl.hidden = false; introEl.classList.remove('go'); void introEl.offsetWidth; introEl.classList.add('go');
  shake(6, 500); if (typeof vibrate === 'function') try { vibrate(60); } catch (e) {}
  clearTimeout(bossIntro.t); bossIntro.t = setTimeout(() => { introEl.hidden = true; }, 2300);
}
function bossFanfare(msg) {
  const now = performance.now();
  for (let k = 0; k < 46; k++) { const a = Math.random() * 6.28, v = rnd(1.5, 5.5); parts.push({ k: 'pcoin', x: msg.x, y: msg.y - .6, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2.5, t0: now, life: rnd(.7, 1.3), seed: Math.random(), glow: .5 }); }
  effects.push({ k: 'nova', x: msg.x, y: msg.y, t: now, col: '255,225,140', r: 5 });
  effects.push({ k: 'pillar', x: msg.x, y: msg.y, t: now, col: '255,225,140' });
  const b = $('banner'); $('bannerTitle').textContent = 'Sieg!'; $('bannerSub').textContent = `${MT[msg.t].name} ist gefallen`; b.classList.add('show'); setTimeout(() => b.classList.remove('show'), 3200);
}
setInterval(() => {
  const now = performance.now(), m = bossSeen;
  const on = !!(m && !m.dead && now - bossSeenAt < 6000 && m.hp > 0 && $('title').hidden && !me.dead && Math.hypot(m.x - me.x, m.y - me.y) < 16);
  if (bossEl.hidden === on) bossEl.hidden = !on;
  if (!on) return;
  const nm = MT[m.t].name; const b = bossEl.firstChild; if (b.textContent !== nm) b.textContent = nm;
  bossEl.querySelector('i').style.width = clamp(m.hp / m.max * 100, 0, 100) + '%';
  bossEl.classList.toggle('rage', m.hp / m.max < .34);
}, 120);

// ---------- Erfolge ----------
if (typeof ACH !== 'undefined') ACH.push(
  { id: 'w19a', name: 'Weltenbummler', desc: 'Betritt alle neun Gebiete der Welt.', ok: () => (me.zones & 0x1ff) === 0x1ff, gold: 1500 },
  { id: 'w19b', name: 'Steinflüsterer', desc: 'Erwecke 10 Wegsteine.', ok: () => me.v19.ways.length >= 10, gold: 800 },
  { id: 'w19c', name: 'Herr der Wege', desc: 'Erwecke alle Wegsteine der Welt.', ok: () => WAYS.every(wayKnown), gold: 3000 },
  { id: 'w19d', name: 'Dschungelkönig', desc: 'Besiege Tzaka den Dschungelkönig.', ok: () => me.v19.tro.includes(T2 + 9), gold: 1500 },
  { id: 'w19e', name: 'Kristallbrecher', desc: 'Besiege den Kristallkoloss.', ok: () => me.v19.tro.includes(T2 + 10), gold: 2000 },
  { id: 'w19f', name: 'Wyrmtöter', desc: 'Besiege den Frostwyrm Skadi.', ok: () => me.v19.tro.includes(T2 + 11), gold: 3000 },
  { id: 'w19g', name: 'Tempelräuber', desc: 'Schließe Götzentempel, Prismaturm und Gletscherspalte ab.', ok: () => [8, 9, 10].every(i => me.dclear & (1 << i)), gold: 3000 },
  { id: 'w19h', name: 'Trophäenjäger', desc: 'Besiege 12 verschiedene Bosse.', ok: () => me.v19.tro.length >= 12, gold: 2500 },
);

// ---------- Einmaliger Hinweis für bestehende Spieler: was neu ist ----------
(function () {
  const KEY = 'glimmer2-news19'; let seen = false; try { seen = localStorage.getItem(KEY) === '1'; } catch (e) {}
  if (seen) return;
  const iv = setInterval(() => {
    if (!$('title').hidden) return; clearInterval(iv);
    try { localStorage.setItem(KEY, '1'); } catch (e) {}
    if (me.xp < 400) return;   // neue Spieler lernen alles unterwegs kennen
    setTimeout(() => {
      if (modal || sheet || me.dead) return;
      const body = modalFrame('Neu in Glimmerholm'); body.classList.add('news19');
      const ul = el('ul');
      for (const [h, t] of [
        ['Die Welt ist viermal so groß', 'Über die Brücken im Osten und Süden erreichst du den Smaragddschungel, die Kristallöde und die Frostlande, mit drei Städten, neuen Gegnern, Bossen und Dungeons.'],
        ['Wegsteine', 'An jedem Lager steht ein Stein. Einmal vorbeigelaufen, reist du kostenlos von Stein zu Stein.'],
        ['Zauberbuch und Ultimate', 'Elf neue Zauber, vier frei belegbare Plätze (Menü, Zauber). Im Kampf lädt sich deine Ultimate auf.'],
        ['Sammeln und bauen', 'Überall liegen Erz, Holz, Kräuter und mehr. Daraus machst du Tränke und Ausrüstung, verstärkst und verzauberst sie und baust dein eigenes Lager mit Kiste und Werkbank (Menü, Karte).'],
        ['Gegner wachsen mit', 'Alte Gebiete bleiben spannend, und Rüstung schützt jetzt weniger stark. Achte auf die Ringe am Boden.'],
      ]) { const li = el('li'); li.append(el('b', null, h + '. '), document.createTextNode(t)); ul.append(li); }
      const ok = el('button', 'btn gold', 'Los geht’s'); ok.addEventListener('click', closeModal);
      body.append(ul, ok); modal = 'news19';
    }, 1800);
  }, 500);
})();

// Wer schon bei den endlosen Kopfgeldern war, beginnt die neue Auftragsreihe am Anfang
try { const sv = local.get('save'); if (sv && !sv.v19 && me.quest && me.quest.i > QN0) me.quest = { i: QN0, n: 0 }; } catch (e) {}
