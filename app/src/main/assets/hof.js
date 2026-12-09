'use strict';
// ================= Glimmerhof (Felder + Kreaturen-Basis), Dorfausbau, Fischerei 2.0, Kreaturen-Ausrüstung, Fusion, Schwarzmarkt, Begleiter im Dungeon =================
const HX = CX - 23, HY = CY + 3, HW = 14, HH = 9;
function defaultHof() { return { np: 4, plots: [], crops: {}, seeds: { weizen: 4, moehre: 2 }, base: { at: 0, st: { feld: { lv: 1, w: [] }, holz: { lv: 1, w: [] }, erz: { lv: 0, w: [] }, kristall: { lv: 0, w: [] }, gold: { lv: 0, w: [] }, dojo: { lv: 0, w: [] } }, buf: {} }, mg: {}, dorf: {}, fd: {}, tour: null, tourD: '', tw: 0, bm: { d: '', sold: [] }, fu: 0, hello: 0 }; }
me.hof = defaultHof();
const _saveDataHof = saveData;
saveData = function () { const d = _saveDataHof.apply(this, arguments); d.hof = me.hof; return d; };
const numH = (v, mx = 1e9) => Number.isFinite(v) && v >= 0 ? Math.min(mx, Math.floor(v)) : 0;
function applyHof(h) {
  me.hof = defaultHof(); if (!h || typeof h !== 'object') return;
  const H2 = me.hof;
  H2.np = clamp(numH(h.np) || 4, 4, 12);
  if (Array.isArray(h.plots)) H2.plots = h.plots.slice(0, 12).map(p => p && CROPS[p.c] && Number.isFinite(p.t) ? { c: p.c, t: p.t } : null);
  for (const k of ['crops', 'seeds']) if (h[k] && typeof h[k] === 'object') for (const id in h[k]) if (CROPS[id]) H2[k][id] = numH(h[k][id], 9999);
  if (h.base && typeof h.base === 'object') {
    H2.base.at = numH(h.base.at, 1e15);
    if (h.base.st) for (const id in STATIONS) { const s = h.base.st[id]; if (s && typeof s === 'object') { H2.base.st[id].lv = clamp(numH(s.lv), 0, 3); H2.base.st[id].w = Array.isArray(s.w) ? s.w.filter(u => Number.isFinite(u)).slice(0, 3) : []; } }
    if (h.base.buf && typeof h.base.buf === 'object') for (const k in h.base.buf) if (/^[a-z]{1,10}$/.test(k)) H2.base.buf[k] = Math.max(0, Number(h.base.buf[k]) || 0);
  }
  if (h.mg && typeof h.mg === 'object') for (const id in h.mg) if (MGEAR[id]) H2.mg[id] = numH(h.mg[id], 99);
  if (h.dorf && typeof h.dorf === 'object') for (const id in h.dorf) if (BUILD[id]) H2.dorf[id] = clamp(numH(h.dorf[id]), 0, 3);
  if (h.fd && typeof h.fd === 'object') for (const id in h.fd) if (Array.isArray(h.fd[id]) && /^[a-z]{1,16}$/.test(id)) H2.fd[id] = [numH(h.fd[id][0], 1e6), Math.max(0, Math.min(999, Number(h.fd[id][1]) || 0))];
  if (typeof h.tourD === 'string') H2.tourD = h.tourD.slice(0, 12);
  H2.tw = numH(h.tw); H2.fu = numH(h.fu); H2.hello = h.hello ? 1 : 0;
  if (h.bm && typeof h.bm.d === 'string') H2.bm = { d: h.bm.d.slice(0, 12), sold: Array.isArray(h.bm.sold) ? h.bm.sold.filter(Number.isInteger).slice(0, 10) : [] };
}
const _applySaveHof = applySave;
applySave = function (s) { const r = _applySaveHof.apply(this, arguments); applyHof(s && s.hof); return r; };

// ---------- Kreaturen: Ausrüstung + Fusion im Spielstand ----------
const MGEAR = {
  kraft: { n: 'Krafthalsband', s: 'h', b: { atk: .12 }, r: 1, d: '+12 % Angriff' },
  panzer: { n: 'Panzerhalsband', s: 'h', b: { def: .15 }, r: 1, d: '+15 % Abwehr' },
  wind: { n: 'Windhalsband', s: 'h', b: { spd: .15 }, r: 1, d: '+15 % Tempo' },
  leben: { n: 'Lebensamulett', s: 'a', b: { hp: .15 }, r: 1, d: '+15 % Leben' },
  weisheit: { n: 'Amulett der Weisheit', s: 'a', b: {}, xp: .35, r: 2, d: '+35 % Erfahrung' },
  drache: { n: 'Drachenhalsband', s: 'h', b: { atk: .22, spd: .08 }, r: 3, d: '+22 % Angriff, +8 % Tempo' },
  stern: { n: 'Sternenamulett', s: 'a', b: { hp: .2, def: .1, atk: .1 }, r: 3, d: '+20 % Leben, +10 % Abwehr und Angriff' },
  schatten: { n: 'Schattenamulett', s: 'a', b: { atk: .18, spd: .14 }, r: 4, d: '+18 % Angriff, +14 % Tempo' },
  krone: { n: 'Alphakrone', s: 'h', b: { atk: .2, def: .2, hp: .2 }, r: 4, d: '+20 % auf Angriff, Abwehr und Leben' },
};
window.cleanMonX = (c, o) => {
  if (c.g && typeof c.g === 'object') { const g = {}; for (const s of ['h', 'a']) if (MGEAR[c.g[s]] && MGEAR[c.g[s]].s === s) g[s] = c.g[s]; if (g.h || g.a) o.g = g; }
  if (c.fx && ELEM[c.fx.el]) o.fx = { el: c.fx.el };
};
window.monStatMod = (c, r) => {
  let m = { hp: 1, atk: 1, def: 1, spd: 1 };
  if (c.g) for (const s of ['h', 'a']) { const g = MGEAR[c.g[s]]; if (g) for (const k in g.b) m[k] += g.b[k]; }
  if (c.fx) for (const k in m) m[k] += .1;
  return { hp: Math.round(r.hp * m.hp), atk: Math.round(r.atk * m.atk), def: Math.round(r.def * m.def), spd: Math.round(r.spd * m.spd) };
};
try { const sv = local.get('save'); if (sv) { applyMon(sv.mon); } } catch (e) {}
const _monGainXpH = monGainXp;
monGainXp = function (c, n, log) {
  let f = 1 + .15 * dorfLv('stall'); if (c && c.g) for (const s of ['h', 'a']) { const g = MGEAR[c.g[s]]; if (g && g.xp) f += g.xp; }
  return _monGainXpH.call(this, c, n * f, log);
};

// ---------- Felder ----------
const CROPS = {
  weizen: { n: 'Weizen', min: 4, seed: 10, sell: 7, col: '#e8c060', st: '#c8a040' },
  moehre: { n: 'Möhre', min: 6, seed: 15, sell: 10, col: '#f08a3a', st: '#4a9a3a' },
  beere: { n: 'Glimmerbeere', min: 8, seed: 25, sell: 15, col: '#c04ad8', st: '#3a7a4a' },
  kraut: { n: 'Heilkraut', min: 10, seed: 30, sell: 18, col: '#6ad86a', st: '#2a7a3a' },
  kuerbis: { n: 'Riesenkürbis', min: 20, seed: 60, sell: 45, col: '#f0a030', st: '#3a7a2a' },
  sternfrucht: { n: 'Sternfrucht', min: 45, seed: 0, sell: 160, col: '#ffe86a', st: '#5a8a9a' },
};
const plotPos = i => ({ x: HX + 1 + (i % 6), y: HY + 2 + Math.floor(i / 6) * 2 });
function growMul() {
  const st = me.hof.base.st.feld; let m = 1;
  for (const c of st.w.map(monByU).filter(Boolean)) m += ['flora', 'flut'].includes(SP[c.s].el) ? .35 : .18;
  return m;
}
function plotState(i) {
  const p = me.hof.plots[i]; if (!p) return null;
  const need = CROPS[p.c].min * 60000 / growMul(), k = clamp((Date.now() - p.t) / need, 0, 1);
  return { c: p.c, k, left: Math.max(0, need - (Date.now() - p.t)) };
}
function harvest(i) {
  const s = plotState(i); if (!s || s.k < 1) return;
  const flora = me.hof.base.st.feld.w.map(monByU).filter(Boolean).some(c => SP[c.s].el === 'flora');
  const n = rint(2, 3) + (flora ? 1 : 0) + (s.c === 'sternfrucht' ? -1 : 0);
  me.hof.crops[s.c] = (me.hof.crops[s.c] || 0) + n; me.hof.plots[i] = null;
  if (Math.random() < .25 && CROPS[s.c].seed) me.hof.seeds[s.c] = (me.hof.seeds[s.c] || 0) + 1;
  const p = plotPos(i); floatText(p.x + .5, p.y, `+${n} ${CROPS[s.c].n}`, CROPS[s.c].col); sfx.coin();
  for (let k = 0; k < 6; k++) spawnPart('ember', p.x + .5 + rnd(-.3, .3), p.y + .4, { vx: rnd(-.5, .5), vy: -rnd(.5, 1.2), life: .7, col: CROPS[s.c].col });
  if (window.dqProgress) dqProgress('harvest'); dirty();
}
let plotSel = 0;
function openPlot(i) {
  const s = plotState(i);
  if (s && s.k >= 1) return harvest(i);
  if (s) { toast(`${CROPS[s.c].n} wächst noch ${Math.ceil(s.left / 60000)} Min.`); return; }
  plotSel = i; openModal('saat');
}
// Kochen: neue Rezepte mit Feldfrüchten
Object.assign(FOODS, {
  brot: { name: 'Bauernbrot', need: { weizen: 2 }, desc: '+12 % Leben, langsame Heilung', hp: .12, regen: .004 },
  eintopf: { name: 'Gemüseeintopf', need: { moehre: 2, weizen: 1 }, desc: '+12 % Angriff, +8 % Leben', atk: .12, hp: .08 },
  kuchen: { name: 'Glimmerbeerkuchen', need: { beere: 2, weizen: 1 }, desc: '+20 % Erfahrung', xp: .2 },
  kuerbsuppe: { name: 'Kürbis-Kraftsuppe', need: { kuerbis: 1, moehre: 1 }, desc: '+20 % Leben, +15 % Mana', hp: .2, mp: .15 },
  sternsalat: { name: 'Sternfrucht-Salat', need: { sternfrucht: 1, beere: 1 }, desc: '+15 % Angriff, +10 % Krit, +15 % Gold', atk: .15, crit: .1, gold: .15 },
  elixier: { name: 'Verbotenes Elixier', need: { nix: 99 }, desc: '+25 % Angriff, +15 % Krit', atk: .25, crit: .15, event: 1 },
  fischplatte: { name: 'Anglerplatte', need: { any: 2, moehre: 1 }, desc: '+10 % Angriff, +10 % Leben, +10 % Erfahrung', atk: .1, hp: .1, xp: .1 },
});
const splitNeed = f => { const a = {}, b = {}; for (const [k, n] of Object.entries(f.need)) (CROPS[k] ? a : b)[k] = n; return [a, b]; };
const _canCookH = canCook;
canCook = function (f) { const [a, b] = splitNeed(f); for (const k in a) if ((me.hof.crops[k] || 0) < a[k]) return false; return _canCookH.call(this, { ...f, need: b }); };
const _cookUseH = cookUse;
cookUse = function (f) { const [a, b] = splitNeed(f); for (const k in a) me.hof.crops[k] -= a[k]; return _cookUseH.call(this, { ...f, need: b }); };
const needName = k => k === 'any' ? 'beliebiger Fisch' : k === 'gel' ? 'Schleimgel' : k === 'lebkuchen' ? 'Lebkuchenteig' : k === 'kuerbisfl' ? 'Kürbisfleisch' : CROPS[k] ? CROPS[k].n : FISH[k] ? FISH[k].name : k;
renderCook = function () {
  const body = modalFrame(`Kochen · ${cookTitle}`);
  const fishList = Object.entries(me.fish).filter(([k]) => FISH[k]).map(([k, n]) => `${FISH[k].name} ${n}`).join(', ');
  const cropList = Object.entries(me.hof.crops).filter(e => e[1] > 0).map(([k, n]) => `${CROPS[k].n} ${n}`).join(', ');
  body.append(el('p', 'muted', (fishList ? `Fische: ${fishList}. ` : 'Keine Fische. ') + (cropList ? `Ernte: ${cropList}.` : 'Feldfrüchte wachsen auf dem Glimmerhof westlich vom Dorf.')));
  if (me.food && me.food.until > Date.now()) body.append(el('p', null, `Gerade aktiv: ${FOODS[me.food.id] ? FOODS[me.food.id].name : '?'} (noch ${Math.ceil((me.food.until - Date.now()) / 60000)} Min). Neues Essen ersetzt es.`));
  const grid = el('div', 'shop-grid');
  for (const [id, f] of Object.entries(FOODS)) {
    if (f.event && !canCook(f)) continue;
    const need = Object.entries(f.need).map(([k, n]) => `${n}× ${needName(k)}`).join(', ');
    const b = el('button', 'shop-item'); b.append(el('b', null, f.name), el('small', 'muted', `${f.desc} · ${10 + 5 * dorfLv('taverne')} Minuten`), el('span', null, need));
    b.disabled = !canCook(f); b.addEventListener('click', () => { if (!canCook(f)) return; cookUse(f); eat(id); renderModal(); }); grid.append(b);
  }
  body.append(grid);
};
const _eatH = eat;
eat = function (id) { const r = _eatH.apply(this, arguments); if (me.food) me.food.until += dorfLv('taverne') * 5 * 60000; return r; };

// ---------- Basis (Kreaturen arbeiten) ----------
const STATIONS = {
  feld: { n: 'Feldarbeit', d: 'Gießen und pflegen: Pflanzen wachsen schneller, Flora bringt mehr Ernte.', aff: ['flora', 'flut'], p: [HX + 3.5, HY + 3.6] },
  holz: { n: 'Holzplatz', d: 'Hackt Holz für Ausbauten.', prod: 'holz', rate: 7, aff: ['flora', 'fels'], p: [HX + 8.5, HY + 2.9] },
  erz: { n: 'Steinbruch', d: 'Bricht Erz für Ausbauten und Ausrüstung.', prod: 'erz', rate: 5, aff: ['fels', 'glut'], p: [HX + 11.5, HY + 2.9] },
  kristall: { n: 'Kristallpresse', d: 'Presst Bannkristalle.', prod: 'cr', rate: .6, aff: ['frost', 'licht'], p: [HX + 8.5, HY + 6.9] },
  gold: { n: 'Goldwäsche', d: 'Wäscht Gold aus dem Bach.', prod: 'gold', rate: 45, aff: ['flut', 'sturm'], p: [HX + 11.5, HY + 6.9] },
  dojo: { n: 'Trainingsplatz', d: 'Arbeiter werden hier viel schneller stärker.', prod: 'xp', rate: 0, aff: ['schatten', 'glut', 'sturm'], p: [HX + 2.5, HY + 7.4] },
};
const ST_COST = [null, { gold: 600, holz: 0, erz: 0 }, { gold: 1800, holz: 25, erz: 12 }, { gold: 5000, holz: 70, erz: 45 }];
const capHrs = () => 12 + 4 * dorfLv('lager');
const baseWorkers = () => { const out = []; for (const id in STATIONS) for (const u of me.hof.base.st[id].w) { const c = monByU(u); if (c) out.push([id, c]); } return out; };
const isWorker = c => Object.values(me.hof.base.st).some(s => s.w.includes(c.u));
function basePending() {
  const B = me.hof.base, out = { ...B.buf }; if (!B.at) return out;
  const hrs = Math.min(capHrs(), (Date.now() - B.at) / 3600000);
  for (const [id, c] of baseWorkers()) {
    const S = STATIONS[id], lv = B.st[id].lv, aff = S.aff.includes(SP[c.s].el) ? 1.5 : 1, f = hrs * (1 + c.lv / 40) * aff * (1 + (lv - 1) * .25);
    if (S.prod && S.prod !== 'xp') out[S.prod] = (out[S.prod] || 0) + S.rate * f;
  }
  return out;
}
function baseSettle() { // Ertrag in den Puffer schreiben und Erfahrung verteilen
  const B = me.hof.base, now = Date.now();
  if (B.at) {
    const hrs = Math.min(capHrs(), (now - B.at) / 3600000);
    B.buf = basePending();
    for (const [id, c] of baseWorkers()) monGainXp(c, hrs * (id === 'dojo' ? 220 * (1 + (B.st.dojo.lv - 1) * .3) * (STATIONS.dojo.aff.includes(SP[c.s].el) ? 1.5 : 1) : 35));
  }
  B.at = now;
}
function baseCollect() {
  baseSettle(); const b = me.hof.base.buf, got = [];
  const g = Math.floor(b.gold || 0); if (g) { me.gold += g; got.push(`${g} Gold`); b.gold -= g; }
  for (const k of ['holz', 'erz']) { const n = Math.floor(b[k] || 0); if (n) { me.mat[k] = Math.min(999, (me.mat[k] || 0) + n); got.push(`${n} ${MATS[k][0]}`); b[k] -= n; } }
  const cr = Math.floor(b.cr || 0); if (cr) { me.mon.cr.b += cr; got.push(`${cr} Bannkristalle`); b.cr -= cr; }
  if (got.length) { toast('Basis: ' + got.join(', ')); sfx.coin(); } else toast('Noch nichts zum Abholen.');
  if (evoQueue.length && !window.mbActive) setTimeout(runEvolutions, 600);
  dirty();
}
Object.assign(MATS, { holz: ['Holz', '#b07a3a'], erz: ['Erz', '#8a9aac'] });
// Wennas 3 alte Arbeiter ziehen auf die Basis um
function migrateWork() {
  if (!me.mon.work || !me.mon.work.length) return;
  try { collectWork(); } catch (e) {}
  for (const u of me.mon.work) { const st = ['holz', 'feld'].find(id => me.hof.base.st[id].w.length < me.hof.base.st[id].lv); if (st) me.hof.base.st[st].w.push(u); }
  me.mon.work = []; if (!me.hof.base.at) me.hof.base.at = Date.now();
}

// ---------- Dorfausbau ----------
const BUILD = {
  markt: { n: 'Marktplatz', d: '+6 % Gold aus allen Quellen je Stufe' },
  tempel: { n: 'Tempel', d: '+5 % Erfahrung je Stufe' },
  stall: { n: 'Kreaturenstall', d: '+15 % Erfahrung für Kreaturen je Stufe' },
  lager: { n: 'Lagerhaus', d: 'Die Basis sammelt 4 Stunden länger je Stufe' },
  taverne: { n: 'Taverne', d: 'Essen wirkt 5 Minuten länger je Stufe' },
  turm: { n: 'Wachturm', d: '+4 % Leben und Abwehr je Stufe' },
};
const B_COST = [null, { gold: 1500, holz: 30, erz: 15 }, { gold: 4500, holz: 80, erz: 50 }, { gold: 12000, holz: 160, erz: 120 }];
const dorfLv = id => (me.hof && me.hof.dorf[id]) || 0;
const dorfTotal = () => Object.keys(BUILD).reduce((a, k) => a + dorfLv(k), 0);
const _recalcH = recalc;
recalc = function () {
  const r = _recalcH.apply(this, arguments);
  if (!me.hof) return r;
  CB.gold *= 1 + .06 * dorfLv('markt');
  const t = dorfLv('turm'); if (t) { ST.maxHp = Math.round(ST.maxHp * (1 + .04 * t)); ST.def = Math.round(ST.def * (1 + .04 * t)); }
  return r;
};
const _gainXpH = gainXp;
gainXp = function (n) { return _gainXpH.call(this, Math.round(n * (1 + .05 * dorfLv('tempel')))); };
const canPay = c => me.gold >= c.gold && (me.mat.holz || 0) >= (c.holz || 0) && (me.mat.erz || 0) >= (c.erz || 0);
const payCost = c => { me.gold -= c.gold; me.mat.holz = (me.mat.holz || 0) - (c.holz || 0); me.mat.erz = (me.mat.erz || 0) - (c.erz || 0); };
const costTxt = c => `${c.gold} Gold` + (c.holz ? ` · ${c.holz} Holz (${me.mat.holz || 0})` : '') + (c.erz ? ` · ${c.erz} Erz (${me.mat.erz || 0})` : '');

// ---------- Fischerei 2.0 ----------
Object.assign(FISH, {
  sonnenbarsch: { name: 'Sonnenbarsch', col: '#f0c040', w: 14, price: 12, b: [BI.MEADOW, BI.DESERT], day: 1 },
  nordlachs: { name: 'Nordlachs', col: '#e87a6a', w: 12, price: 16, b: [BI.FOREST] },
  kristallforelle: { name: 'Kristallforelle', col: '#a8e8ff', w: 3, price: 70, rare: 2, b: [BI.FOREST, BI.MEADOW] },
  mondfisch: { name: 'Mondfisch', col: '#d8d8ff', w: 4, price: 85, rare: 2, night: 1 },
  geisterkarpfen: { name: 'Geisterkarpfen', col: '#c8f0e8', w: 1.4, price: 220, rare: 3, night: 1, b: [BI.SWAMP, BI.RUINS] },
  perlmuschel: { name: 'Perlmuschel', col: '#f8f0ff', w: 1.5, price: 260, rare: 3 },
  urzeitwels: { name: 'Urzeitwels', col: '#6a5a3a', w: .35, price: 700, rare: 4, b: [BI.DESERT, BI.SWAMP] },
});
const FSIZE = { barsch: 25, forelle: 35, karpfen: 50, wels: 90, schmerle: 20, hecht: 80, gold: 15, glitzer: 12, stiefel: 0, flasche: 0, sonnenbarsch: 22, nordlachs: 70, kristallforelle: 38, mondfisch: 45, geisterkarpfen: 60, perlmuschel: 10, urzeitwels: 190 };
const _rollFishH = rollFish;
rollFish = function () {
  for (let k = 0; k < 8; k++) { const id = _rollFishH.apply(this, arguments), f = FISH[id]; if ((f.night && !DI.night) || (f.day && DI.night)) continue; return id; }
  return 'barsch';
};
const isTour = () => { const d = new Date().getDay(); return d === 0 || d === 6 || local.get('tourtest') === 1; };
const _reelH = reel;
reel = function () {
  const before = { ...me.fish }, wasBite = fishing && fishing.state === 'bite';
  const r = _reelH.apply(this, arguments);
  if (!wasBite) return r;
  const id = Object.keys(me.fish).find(k => (me.fish[k] || 0) > (before[k] || 0));
  if (!id) { if (window.addTreasureMap && Math.random() < .7) addTreasureMap('Flaschenpost'); return r; }
  if (!FSIZE[id]) return r;
  const f = FISH[id], size = Math.round(FSIZE[id] * rnd(.6, 1.25) * (Math.random() < .1 ? 1.35 : 1) * 10) / 10;
  const e = me.hof.fd[id] || [0, 0], first = !e[0]; e[0]++; const rec = size > e[1]; if (rec) e[1] = size; me.hof.fd[id] = e;
  floatText(me.x, me.y - 2, `${size} cm${rec && !first ? ' · Rekord!' : ''}`, '#bfe8ff');
  if (first) { const g = 60 + (f.rare || 0) * 120; me.gold += g; addSys(`Neu im Fischbuch: ${f.name} (+${g} Gold)`); }
  const T = me.hof.tour; if (T && Date.now() < T.until) { T.score = Math.round((T.score + size) * 10) / 10; T.n++; }
  dirty(); return r;
};
function tourBots() { const seed = today().split('-').reduce((a, b) => a * 31 + +b, 7), names = ['Fischfrieda', 'AngelAxel', 'Hechtjäger', 'xXKöderXx', 'Petra Petri']; return names.map((n, i) => [n, Math.round(120 + h2(seed, i, 3) * 260)]).sort((a, b) => b[1] - a[1]).slice(0, 4); }
function tourTick() {
  const T = me.hof.tour; if (!T || Date.now() < T.until) return;
  me.hof.tour = null; const board = tourBots().concat([[me.nick, T.score]]).sort((a, b) => b[1] - a[1]), place = board.findIndex(e => e[0] === me.nick) + 1;
  let txt = `Angel-Turnier vorbei! Dein Fang: ${T.score} cm, Platz ${place} von ${board.length}.`;
  if (me.hof.tourD !== today()) {
    me.hof.tourD = today();
    if (place === 1) { me.gold += 2000; me.mon.cr.m++; me.hof.tw++; txt += ' Sieg! +2000 Gold und ein Meisterkristall.'; }
    else if (place === 2) { me.gold += 900; me.mon.cr.g += 3; txt += ' +900 Gold, 3 Große Bannkristalle.'; }
    else if (place === 3) { me.gold += 400; txt += ' +400 Gold.'; }
  } else txt += ' (Preise gibt es einmal am Tag.)';
  toast(txt); addSys(txt); sfx.ach(); dirty();
}

// ---------- Schwarzmarkt (nur nachts) ----------
function bmStock() {
  const seed = today().split('-').reduce((a, b) => a * 31 + +b, 3), r = k => h2(seed, k, 9);
  const all = [
    { n: 'Meisterkristall', d: 'Fängt jede Kreatur.', p: 3600, fn: () => me.mon.cr.m++ },
    { n: 'Schattenamulett', d: 'Kreaturen-Ausrüstung: +18 % Angriff, +14 % Tempo.', p: 4200, fn: () => giveMg('schatten') },
    { n: 'Alphakrone', d: 'Kreaturen-Ausrüstung: +20 % auf alles.', p: 6500, fn: () => giveMg('krone') },
    { n: 'Seltenes Ei', d: 'Ein Ei einer seltenen Kreatur.', p: 3000, fn: () => { const pool = SPECIES.filter(s => s.bio && !s.leg && s.r <= 60 && !s.bio.some(b => b >= 20)); const s = pick(pool); if (me.mon.eggs.length < 3) me.mon.eggs.push({ s: s.id, iv: 4, sh: Math.random() < .05 ? 1 : 0, need: 400, have: 0 }); else { me.gold += 3000; toast('Du trägst schon 3 Eier.'); } } },
    { n: 'Schatzkarte', d: 'Führt zu einer vergrabenen Truhe.', p: 900, fn: () => window.addTreasureMap && addTreasureMap('Schwarzmarkt') },
    { n: 'Sternfrucht-Samen ×2', d: 'Wachsen nur langsam. Sehr wertvoll.', p: 1400, fn: () => { me.hof.seeds.sternfrucht = (me.hof.seeds.sternfrucht || 0) + 2; } },
    { n: 'Verbotenes Elixier', d: '20 Minuten +25 % Angriff und +15 % Krit.', p: 1500, fn: () => { eat('elixier'); me.food.until += 10 * 60000; } },
    { n: 'Wunderbonbon ×3', d: 'Drei Stufen für deine Kreaturen.', p: 1700, fn: () => me.mon.it.candy += 3 },
    { n: 'Verfluchte Klinge', d: 'Eine mythische Waffe mit dunkler Aura.', p: 9000, fn: () => { const it = rollItem(6, .6); it.s = 'w'; it.r = 4; giveItem(it); } },
  ];
  const idx2 = all.map((o, i) => [r(i), i]).sort((a, b) => a[0] - b[0]).slice(0, 5).map(e => e[1]);
  return idx2.map(i => ({ ...all[i], i }));
}
function giveMg(id, n = 1) { me.hof.mg[id] = (me.hof.mg[id] || 0) + n; toast(`Kreaturen-Ausrüstung erhalten: ${MGEAR[id].n}`); }
window.giveMg = giveMg;

// ---------- Welt umbauen: Glimmerhof ----------
(function buildHof() {
  const S = WORLD_MAP;
  for (let y = HY; y < HY + HH; y++) for (let x = HX; x < HX + HW; x++) {
    const i = y * W + x; S.g[i] = G.GRASS; S.o[i] = O.NONE;
    const edge = x === HX || y === HY || x === HX + HW - 1 || y === HY + HH - 1;
    if (edge && !(x === HX + HW - 1 && y >= HY + 3 && y <= HY + 5) && !(y === HY + HH - 1 && x >= HX + 5 && x <= HX + 6)) S.o[i] = O.FENCE;
  }
  for (let i = 0; i < 12; i++) { const p = plotPos(i); S.g[p.y * W + p.x] = G.DIRT; }
  for (let x = HX + HW - 1; x <= CX - 8; x++) for (const y of [HY + 4]) { const i = y * W + x; if (S.o[i] !== O.HOUSE && S.o[i] !== O.HPART && S.g[i] !== G.PLAZA) { S.g[i] = G.PATH; S.o[i] = O.NONE; } }
  const put2 = (x, y, o) => { S.o[y * W + x] = o; };
  put2(HX + 7, HY + 2, O.STUMP); put2(HX + 9, HY + 2, O.LOG); put2(HX + 12, HY + 2, O.SROCK); put2(HX + 10, HY + 2, O.ROCK);
  put2(HX + 7, HY + 6, O.CRATE); put2(HX + 12, HY + 6, O.BARREL); put2(HX + 1, HY + 7, O.HAY); put2(HX + 10, HY + 4, O.ANVIL);
  try { const g = mmBase.getContext('2d'); for (let y = HY; y < HY + HH; y++) for (let x = HX; x < HX + HW; x++) { g.fillStyle = S.o[y * W + x] === O.FENCE ? '#8a5a2b' : S.g[y * W + x] === G.DIRT ? '#7a5a3a' : '#5aa04a'; g.fillRect(x, y, 1, 1); } } catch (e) {}
})();
addNpc({ id: 'jorin', name: 'Bauer Jorin', x: HX + 12.5, y: HY + 7.6, kind: 'farmer', look: { col: '#6a8a3a', hair: '#8a5a2a', hat: true, beard: true, face: -1 }, lines: ['Frisches Gemüse, frisch vom Feld!', 'Glimmerbeeren machen Kreaturen glücklich.', 'Die Sternfrucht braucht Geduld.'] });
addNpc({ id: 'alva', name: 'Bürgermeisterin Alva', x: CX - 3.5, y: CY + 3.6, kind: 'mayor', look: { col: '#7a3a6a', hair: '#d8d0c0', robe: true, face: 1 }, lines: ['Glimmerholm soll wachsen!', 'Holz und Erz, mehr brauch ich nicht.', 'Ein Wachturm wäre schön…'] });
addNpc({ id: 'fenn', name: 'Angelmeister Fenn', x: CX + 5.5, y: CY - 2.6, kind: 'angler', look: { col: '#3a6a8a', hair: '#c8b070', hat: true, beard: true, face: -1 }, lines: ['Am Wochenende ist Turnier!', 'Nachts beißt der Mondfisch.', 'Der Urzeitwels ist eine Legende.'] });
const NIGHT_NPCS = [
  { id: 'vex', name: 'Schattenhändler Vex', x: CX - 8.5, y: CY + 9.6, kind: 'blackmarket', look: { col: '#2a2236', hair: '#1a1420', robe: true, hat: true, face: 1 }, lines: ['Psst…', 'Nur heute Nacht.', 'Keine Fragen.'] },
];
setInterval(() => {
  for (const n of NIGHT_NPCS) { const i = NPCS.indexOf(n); if (DI.night && i < 0) { const [x, y] = freeSpot(n.x, n.y); n.x = x; n.y = y; NPCS.push(n); if (me.hof.bm.d !== today()) addSys('Es ist Nacht… im Dorf flüstert man von einem Schattenhändler hinter den Häusern im Südwesten.'); } else if (!DI.night && i >= 0) NPCS.splice(i, 1); }
  try { tourTick(); } catch (e) {}
}, 2000);
const _drawNpcH = drawNpc;
drawNpc = function (n, X, Y, z, now) {
  if (n.kind === 'blackmarket') { ctx.save(); ctx.globalAlpha = .35 + .1 * Math.sin(now / 300); ell(ctx, X, Y, 18 * z, 6 * z, '#6a2a9a'); ctx.restore(); drawPeasant(X, Y, z, n.look, now); ctx.fillStyle = '#c070ff'; ctx.fillRect(X - 3 * z, Y - 33 * z, 2 * z, 2 * z); ctx.fillRect(X + 1 * z, Y - 33 * z, 2 * z, 2 * z); return; }
  if (['farmer', 'mayor', 'angler'].includes(n.kind)) {
    drawPeasant(X, Y, z, n.look, now);
    if (n.kind === 'angler') { ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2 * z; ctx.beginPath(); ctx.moveTo(X + 8 * z, Y - 14 * z); ctx.lineTo(X + 22 * z, Y - 40 * z); ctx.stroke(); if (isTour()) { const bb = Math.sin(now / 200) * 3 * z; ctx.font = `700 ${20 * z}px "Pixelify Sans", monospace`; ctx.textAlign = 'center'; ctx.fillStyle = '#7ad8ff'; ctx.fillText('!', X, Y - 76 * z + bb); } }
    if (n.kind === 'mayor') { ctx.fillStyle = '#ffd23a'; ctx.fillRect(X - 2 * z, Y - 20 * z, 4 * z, 4 * z); }
    if (n.kind === 'farmer') { ctx.fillStyle = '#8a6a3a'; ctx.fillRect(X - 14 * z, Y - 30 * z, 2 * z, 30 * z); ctx.fillStyle = '#c8c8c8'; ctx.fillRect(X - 18 * z, Y - 32 * z, 8 * z, 3 * z); }
    return;
  }
  return _drawNpcH.apply(this, arguments);
};
const _interactablesH = interactables;
interactables = function () {
  const out = _interactablesH.apply(this, arguments);
  for (const it of out) { const L = { farmer: 'Saatgut & Ernte', mayor: 'Dorfausbau', angler: isTour() ? 'Angel-Turnier' : 'Fischbuch', blackmarket: 'Schwarzmarkt' }[it.kind]; if (L) it.label = L; }
  if (scene === 'world') {
    for (let i = 0; i < me.hof.np; i++) { const p = plotPos(i), s = plotState(i); out.push({ kind: 'plot', ref: i, x: p.x + .5, y: p.y + .6, label: !s ? 'Säen' : s.k >= 1 ? `${CROPS[s.c].n} ernten` : `${CROPS[s.c].n} · ${Math.ceil(s.left / 60000)} Min` }); }
    out.push({ kind: 'base', x: HX + 9.5, y: HY + 5, label: 'Basis verwalten' });
    out.push({ kind: 'bench', x: HX + 10.5, y: HY + 5, label: 'Werkbank & Fusion' });
  }
  return out;
};
const _doInteractH = doInteract;
doInteract = function (it) {
  if (it && !me.dead) {
    if (it.kind === 'plot') return openPlot(it.ref);
    if (it.kind === 'base') { if (!me.mon.started) { toast('Hol dir erst bei Bändigerin Wenna deine erste Kreatur.'); return; } return openModal('basis'); }
    if (it.kind === 'bench') { benchTab = 'gear'; return openModal('bench'); }
    if (it.kind === 'farmer') { modalNpc = it.ref; return openModal('farm'); }
    if (it.kind === 'mayor') { modalNpc = it.ref; return openModal('dorf'); }
    if (it.kind === 'angler') { modalNpc = it.ref; return openModal('angel'); }
    if (it.kind === 'blackmarket') { modalNpc = it.ref; return openModal('bm'); }
  }
  return _doInteractH.apply(this, arguments);
};

// ---------- Fenster ----------
let benchTab = 'gear', fuA = null, fuB = null, basePick = null;
const H_MODALS = ['saat', 'farm', 'basis', 'bench', 'dorf', 'angel', 'bm', 'hpick'];
const _renderModalH = renderModal;
renderModal = function () {
  if (!H_MODALS.includes(modal)) return _renderModalH.apply(this, arguments);
  const T = { saat: 'Was willst du säen?', farm: 'Bauer Jorin', basis: 'Kreaturen-Basis', bench: 'Werkbank & Fusionsaltar', dorf: 'Dorfausbau', angel: 'Angelmeister Fenn', bm: 'Schattenhändler Vex', hpick: basePick ? basePick.title : 'Kreatur wählen' }[modal];
  const body = modalFrame(T);
  ({ saat: rSaat, farm: rFarm, basis: rBasis, bench: rBench, dorf: rDorf, angel: rAngel, bm: rBm, hpick: rPick })[modal](body);
};
function rSaat(body) {
  const grid = el('div', 'shop-grid'); let any = false;
  for (const [id, c] of Object.entries(CROPS)) {
    const n = me.hof.seeds[id] || 0; if (!n && !c.seed) continue; any = true;
    const b = el('button', 'shop-item'); b.append(el('b', null, c.n), el('small', 'muted', `Wächst ${Math.round(c.min / growMul())} Min.`), el('span', null, n ? `${n} Samen` : `Kaufen: ${c.seed} Gold`));
    b.disabled = !n && me.gold < c.seed;
    b.addEventListener('click', () => { if (!n) { if (me.gold < c.seed) return; me.gold -= c.seed; } else me.hof.seeds[id]--; me.hof.plots[plotSel] = { c: id, t: Date.now() }; sfx.chest(); closeModal(); const p = plotPos(plotSel); floatText(p.x + .5, p.y, 'Gesät!', '#8ae07a'); dirty(); });
    grid.append(b);
  }
  if (!any) body.append(el('p', 'muted', 'Keine Samen. Bauer Jorin verkauft welche.'));
  body.append(grid);
}
function rFarm(body) {
  if (!me.hof.hello) { me.hof.hello = 1; body.append(el('p', null, '„Willkommen auf dem Glimmerhof! Hier wächst, was du säst, auch wenn du nicht da bist. Deine Kreaturen können auf der Basis mit anpacken."')); }
  const crops = Object.entries(me.hof.crops).filter(e => e[1] > 0);
  body.append(el('p', 'muted', crops.length ? 'Deine Ernte: ' + crops.map(([k, n]) => `${CROPS[k].n} ${n}`).join(', ') : 'Noch keine Ernte. Säe auf den Feldern hinter mir.'));
  body.append(el('h3', null, 'Saatgut'));
  const grid = el('div', 'shop-grid');
  for (const [id, c] of Object.entries(CROPS)) { if (!c.seed) continue; const b = el('button', 'shop-item'); b.append(el('b', null, `${c.n} ×5`), el('small', 'muted', `Wächst ${c.min} Min. · du hast ${me.hof.seeds[id] || 0}`), el('span', null, `${c.seed * 5} Gold`)); b.disabled = me.gold < c.seed * 5; b.addEventListener('click', () => { me.gold -= c.seed * 5; me.hof.seeds[id] = (me.hof.seeds[id] || 0) + 5; sfx.coin(); renderModal(); dirty(); }); grid.append(b); }
  if (me.hof.np < 12) { const c = 250 * me.hof.np, b = el('button', 'shop-item'); b.append(el('b', null, 'Neues Feld'), el('small', 'muted', `Feld ${me.hof.np + 1} von 12`), el('span', null, `${c} Gold · 10 Holz`)); b.disabled = me.gold < c || (me.mat.holz || 0) < 10; b.addEventListener('click', () => { me.gold -= c; me.mat.holz -= 10; me.hof.np++; sfx.chest(); renderModal(); dirty(); }); grid.append(b); }
  body.append(grid);
  body.append(el('h3', null, 'Verwerten'));
  const row = el('div', 'row');
  const sell = el('button', 'btn small', 'Ernte verkaufen'); const val = crops.reduce((a, [k, n]) => a + CROPS[k].sell * n, 0); sell.textContent = `Alles verkaufen · ${val} Gold`; sell.disabled = !val; sell.addEventListener('click', () => { me.gold += val; me.hof.crops = {}; sfx.coin(); renderModal(); dirty(); });
  const brew = el('button', 'btn small', `Kräutertrank brauen (2 Heilkraut)`); brew.disabled = (me.hof.crops.kraut || 0) < 2; brew.addEventListener('click', () => { me.hof.crops.kraut -= 2; me.mon.it.heal++; sfx.heal(); renderModal(); dirty(); });
  const feed = el('button', 'btn small', `Glimmerbeere füttern (${me.hof.crops.beere || 0})`); feed.disabled = !(me.hof.crops.beere > 0) || !me.mon.started;
  feed.addEventListener('click', () => { basePick = { title: 'Wer bekommt die Glimmerbeere?', back: 'farm', filter: () => true, cb: c => { me.hof.crops.beere--; monGainXp(c, monXpNeed(c.lv) * .3, t => toast(t)); c.hp = monStats(c).hp; toast(`${monName(c)} liebt Glimmerbeeren!`); sfx.heal(); setTimeout(runEvolutions, 500); } }; openModal('hpick'); });
  row.append(sell, brew, feed); body.append(row);
}
function rPick(body) {
  const list = allMons().filter(basePick.filter), grid = el('div', 'mon-grid');
  if (!list.length) body.append(el('p', 'muted', 'Keine passende Kreatur.'));
  for (const c of list) { const b = monCard(c, true); b.addEventListener('click', () => { const P = basePick; modal = P.back; P.cb(c); renderModal(); dirty(); }); grid.append(b); }
  body.append(grid);
}
function rBasis(body) {
  baseSettle();
  const pend = basePending(), cap = capHrs();
  body.append(el('p', 'muted', `Kreaturen arbeiten hier für dich, auch wenn du nicht spielst. Sie sammeln höchstens ${cap} Stunden lang. Passt das Element zur Station, schaffen sie 50 % mehr.`));
  const got = [`${Math.floor(pend.gold || 0)} Gold`, `${Math.floor(pend.holz || 0)} Holz`, `${Math.floor(pend.erz || 0)} Erz`, `${Math.floor(pend.cr || 0)} Bannkristalle`];
  const cb = el('button', 'btn gold', 'Abholen: ' + got.join(' · ')); cb.addEventListener('click', () => { baseCollect(); renderModal(); }); body.append(cb);
  for (const [id, S] of Object.entries(STATIONS)) {
    const st = me.hof.base.st[id], card = el('div', 'card base-st');
    card.append(el('b', null, `${S.n}${st.lv ? ' · Stufe ' + st.lv : ' · gesperrt'}`), el('small', 'muted', `${S.d} Passt gut: ${S.aff.map(e => ELEM[e].name).join(', ')}.`));
    if (st.lv) {
      const wr = el('div', 'mon-grid');
      for (let k = 0; k < st.lv; k++) {
        const c = monByU(st.w[k]);
        if (c) { const b = monCard(c, true); if (S.aff.includes(SP[c.s].el)) b.classList.add('follow'); const rm = el('button', 'btn small', 'Abziehen'); rm.addEventListener('click', e => { e.stopPropagation(); baseSettle(); st.w.splice(k, 1); renderModal(); dirty(); }); b.append(rm); wr.append(b); }
        else { const b = el('button', 'mon-card empty', '+ Arbeiter'); b.addEventListener('click', () => { basePick = { title: `Wer arbeitet am ${S.n}?`, back: 'basis', filter: c2 => !isWorker(c2) && c2.u !== me.mon.follow, cb: c2 => { baseSettle(); st.w.push(c2.u); if (!me.hof.base.at) me.hof.base.at = Date.now(); } }; openModal('hpick'); }); wr.append(b); }
      }
      card.append(wr);
    }
    const nx = ST_COST[st.lv + 1];
    if (nx) { const up = el('button', 'btn small' + (st.lv ? '' : ' gold'), (st.lv ? 'Ausbauen: ' : 'Bauen: ') + costTxt(nx)); up.disabled = !canPay(nx); up.addEventListener('click', () => { if (!canPay(nx)) return; baseSettle(); payCost(nx); st.lv++; sfx.chest(); effects.push({ k: 'pillar', x: S.p[0], y: S.p[1], t: performance.now(), col: '255,220,150' }); renderModal(); dirty(); }); card.append(up); }
    body.append(card);
  }
}
const MG_RECIPES = {
  kraft: { gold: 300, need: { holz: 10, erz: 8, fell: 3 } }, panzer: { gold: 300, need: { erz: 15, ork: 4 } }, wind: { gold: 300, need: { holz: 12, kristall: 3 } },
  leben: { gold: 300, need: { holz: 8, gel: 6 } }, weisheit: { gold: 1200, need: { erz: 20, seide: 6 } }, drache: { gold: 4000, need: { erz: 40, schuppe: 3, glut: 5 } }, stern: { gold: 5000, need: { holz: 40, erz: 40, kristall: 10 } },
};
function rBench(body) {
  const tabs = el('div', 'mon-sub'); for (const [k, n] of [['gear', 'Kreaturen-Ausrüstung'], ['fusion', 'Fusion']]) { const b = el('button', 'btn small' + (benchTab === k ? ' gold' : ''), n); b.addEventListener('click', () => { benchTab = k; renderModal(); }); tabs.append(b); } body.append(tabs);
  if (benchTab === 'gear') {
    body.append(el('p', 'muted', 'Jede Kreatur trägt ein Halsband und ein Amulett. Anlegen kannst du sie im Menü unter Kreaturen.'));
    const inv = Object.entries(me.hof.mg).filter(e => e[1] > 0); body.append(el('p', null, inv.length ? 'Im Lager: ' + inv.map(([k, n]) => `${MGEAR[k].n} ×${n}`).join(', ') : 'Noch keine Ausrüstung im Lager.'));
    const grid = el('div', 'shop-grid');
    for (const [id, r] of Object.entries(MG_RECIPES)) {
      const g = MGEAR[id], ok = me.gold >= r.gold && Object.entries(r.need).every(([k, n]) => (me.mat[k] || 0) >= n);
      const b = el('button', 'shop-item'); const nm = el('b', null, g.n); nm.style.color = RCOL[g.r]; b.append(nm, el('small', 'muted', `${g.s === 'h' ? 'Halsband' : 'Amulett'}: ${g.d}`), el('span', null, `${r.gold} Gold · ` + Object.entries(r.need).map(([k, n]) => `${n} ${MATS[k][0]} (${me.mat[k] || 0})`).join(', ')));
      b.disabled = !ok; b.addEventListener('click', () => { if (!ok) return; me.gold -= r.gold; for (const [k, n] of Object.entries(r.need)) me.mat[k] -= n; giveMg(id); sfx.clang(); renderModal(); dirty(); }); grid.append(b);
    }
    body.append(grid);
  } else {
    body.append(el('p', 'muted', 'Verschmilz zwei Kreaturen ab Stufe 20 mit verschiedenen Elementen. Die erste bleibt, bekommt das zweite Element dazu, dessen stärkste Attacke und +10 % auf alle Werte. Die zweite geht dabei in ihr auf. Kostet 2500 Gold.'));
    const A = monByU(fuA), B = monByU(fuB), row = el('div', 'fuse-row');
    const slot = (c, which) => { const b = c ? monCard(c, true) : el('button', 'mon-card empty', which === 'a' ? '+ Kreatur (bleibt)' : '+ Kreatur (geht auf)'); b.addEventListener('click', () => { basePick = { title: which === 'a' ? 'Welche Kreatur soll bleiben?' : 'Welche Kreatur geht in ihr auf?', back: 'bench', filter: x => x.lv >= 20 && !x.fx && (which === 'a' ? x.u !== fuB : x.u !== fuA && x.u !== me.mon.follow && !SP[x.s].leg && (!A || SP[x.s].el !== SP[A.s].el)), cb: x => { if (which === 'a') fuA = x.u; else fuB = x.u; } }; openModal('hpick'); }); return b; };
    row.append(slot(A, 'a'), el('span', 'fuse-plus', '+'), slot(B, 'b')); body.append(row);
    if (A && B) {
      const e2 = SP[B.s].el, mv = B.mv.filter(m => MOVES[m].el === e2).sort((a, b) => MOVES[b].p - MOVES[a].p)[0];
      body.append(el('p', null, `${monName(A)} wird zu einer Fusion aus ${ELEM[SP[A.s].el].name} und ${ELEM[e2].name}${mv ? ' und lernt ' + MOVES[mv].n : ''}.`));
      const go = el('button', 'btn gold', 'Fusionieren · 2500 Gold'); go.disabled = me.gold < 2500;
      go.addEventListener('click', () => {
        if (me.gold < 2500 || !monByU(fuA) || !monByU(fuB)) return; me.gold -= 2500;
        A.fx = { el: e2 }; if (mv && !A.mv.includes(mv)) { if (A.mv.length >= 4) { const w = A.mv.slice().sort((a, b) => (MOVES[a].p || 30) - (MOVES[b].p || 30))[0]; A.mv.splice(A.mv.indexOf(w), 1); } A.mv.push(mv); }
        A.iv = Math.max(A.iv, B.iv); if (B.sh) A.sh = 1; A.hp = monStats(A).hp;
        for (const L of [me.mon.team, me.mon.box]) { const i = L.indexOf(B); if (i >= 0) L.splice(i, 1); }
        for (const s of Object.values(me.hof.base.st)) s.w = s.w.filter(u => u !== B.u);
        me.hof.fu++; fuA = fuB = null; effects.push({ k: 'pillar', x: me.x, y: me.y, t: performance.now(), col: '220,160,255' }); shake(5, 300); sfx.portal(); sfx.ach();
        toast(`Fusion gelungen! ${monName(A)} trägt jetzt die Kraft von ${ELEM[e2].name} in sich.`); renderModal(); dirty();
      });
      body.append(go);
    }
  }
}
function rDorf(body) {
  body.append(el('p', 'muted', `„Mit Gold, Holz und Erz machen wir aus Glimmerholm eine richtige Stadt! Jeder Ausbau hilft allen." Holz und Erz sammeln deine Kreaturen auf der Basis.`));
  body.append(el('p', null, `Ausbaustufe des Dorfes: ${dorfTotal()} / 18`), progressBar(dorfTotal() / 18));
  for (const [id, B] of Object.entries(BUILD)) {
    const lv = dorfLv(id), c = el('div', 'card base-st'); c.append(el('b', null, `${B.n} · Stufe ${lv}/3`), el('small', 'muted', B.d));
    const nx = B_COST[lv + 1];
    if (nx) { const b = el('button', 'btn small' + (canPay(nx) ? ' gold' : ''), (lv ? 'Ausbauen: ' : 'Bauen: ') + costTxt(nx)); b.disabled = !canPay(nx); b.addEventListener('click', () => { if (!canPay(nx)) return; payCost(nx); me.hof.dorf[id] = lv + 1; recalc(); sfx.ach(); shake(4, 300); toast(`${B.n} auf Stufe ${lv + 1} ausgebaut!`); addSys(`Das Dorf wächst: ${B.n} Stufe ${lv + 1}.`); renderModal(); dirty(); }); c.append(b); }
    else c.append(el('small', 'up', '✔ Voll ausgebaut'));
    body.append(c);
  }
}
function rAngel(body) {
  const n = Object.keys(me.hof.fd).length, all = Object.keys(FSIZE).filter(k => FSIZE[k] > 0);
  body.append(el('p', 'muted', `Fischbuch: ${n} von ${all.length} Arten. Manche Fische beißen nur nachts, manche nur in bestimmten Gebieten.`));
  if (isTour()) {
    const T = me.hof.tour;
    body.append(el('h3', null, 'Angel-Turnier (am Wochenende)'));
    if (T && Date.now() < T.until) body.append(el('p', 'up', `Läuft! Noch ${Math.ceil((T.until - Date.now()) / 1000)} s · ${T.n} Fische · ${T.score} cm`));
    else {
      body.append(el('p', null, 'Du hast 4 Minuten. Die Größe aller Fische zählt zusammen. Die besten drei bekommen Preise (einmal am Tag).'));
      const lb = el('div', 'card'); lb.append(el('b', null, 'Heute vorne:')); for (const [nm, sc] of tourBots()) lb.append(el('small', null, `${nm}: ${sc} cm`)); body.append(lb);
      const b = el('button', 'btn gold', 'Turnier starten'); b.disabled = !me.rod; b.addEventListener('click', () => { me.hof.tour = { until: Date.now() + 240000, score: 0, n: 0 }; toast('Das Turnier läuft! 4 Minuten, such dir ein Ufer!'); closeModal(); dirty(); }); body.append(b);
      if (!me.rod) body.append(el('small', 'muted', 'Du brauchst eine Angel von Mira.'));
    }
  }
  const grid = el('div', 'fish-grid');
  for (const id of all) { const f = FISH[id], e = me.hof.fd[id], c = el('div', 'fish-card' + (e ? '' : ' no')); const d = el('i'); d.style.background = e ? f.col : '#2a2420'; c.append(d, el('b', null, e ? f.name : '???'), el('small', 'muted', e ? `${e[0]}× · Rekord ${e[1]} cm` : f.night ? 'nur nachts' : f.rare ? 'selten' : '')); grid.append(c); }
  body.append(grid);
}
function rBm(body) {
  if (me.hof.bm.d !== today()) me.hof.bm = { d: today(), sold: [] };
  body.append(el('p', 'muted', '„Psst. Was du hier kaufst, hast du nicht von mir. Morgen Nacht hab ich andere Ware."'));
  const grid = el('div', 'shop-grid');
  for (const o of bmStock()) { const sold = me.hof.bm.sold.includes(o.i), b = el('button', 'shop-item bm'); b.append(el('b', null, o.n), el('small', 'muted', o.d), el('span', null, sold ? 'Ausverkauft' : o.p + ' Gold')); b.disabled = sold || me.gold < o.p; b.addEventListener('click', () => { if (sold || me.gold < o.p) return; me.gold -= o.p; me.hof.bm.sold.push(o.i); o.fn(); sfx.coin(); renderModal(); dirty(); }); grid.append(b); }
  body.append(grid);
}

// ---------- Kreaturen-Fenster: Ausrüstung + Fusion ----------
const _renderMonDetailH = renderMonDetail;
renderMonDetail = function (box, c) {
  _renderMonDetailH.apply(this, arguments);
  const d = box.lastElementChild; if (!d) return;
  for (const s of d.querySelectorAll('small')) if (s.textContent.startsWith('Arbeitet gerade auf Wennas')) s.remove();
  if (c.fx) { const r = el('div', 'row'); r.append(el('small', null, 'Fusion: '), elemChip(c.fx.el), el('small', 'muted', ' +10 % auf alle Werte')); d.insertBefore(r, d.children[3] || null); }
  if (isWorker(c)) d.append(el('small', 'muted', 'Arbeitet gerade auf der Basis im Glimmerhof.'));
  const gr = el('div', 'mgear');
  for (const [s, nm] of [['h', 'Halsband'], ['a', 'Amulett']]) {
    const cur = c.g && MGEAR[c.g[s]], sl = el('div', 'mg-slot'); sl.append(el('small', 'muted', nm));
    const t = el('b', null, cur ? cur.n : '—'); if (cur) t.style.color = RCOL[cur.r]; sl.append(t);
    const opts = Object.keys(me.hof.mg).filter(id => me.hof.mg[id] > 0 && MGEAR[id].s === s);
    if (cur) { const b = el('button', 'btn small', 'Ablegen'); b.addEventListener('click', () => { me.hof.mg[c.g[s]] = (me.hof.mg[c.g[s]] || 0) + 1; delete c.g[s]; c.hp = Math.min(c.hp, monStats(c).hp); renderSheet(); dirty(); }); sl.append(b); }
    for (const id of opts) { const b = el('button', 'btn small', `${MGEAR[id].n}`); b.title = MGEAR[id].d; b.addEventListener('click', () => { c.g = c.g || {}; if (c.g[s]) me.hof.mg[c.g[s]] = (me.hof.mg[c.g[s]] || 0) + 1; c.g[s] = id; me.hof.mg[id]--; renderSheet(); dirty(); }); sl.append(b); }
    gr.append(sl);
  }
  d.append(gr);
};

// ---------- Zeichnen: Felder, Arbeiter, Dorf-Ausbauten, Begleiter im Dungeon ----------
function drawCrop(X, Y, z, s, now) {
  const C = CROPS[s.c], k = s.k, sw = Math.sin(now / 500 + X) * z;
  ctx.fillStyle = 'rgba(60,36,18,.55)'; ctx.fillRect(X - 13 * z, Y - 9 * z, 26 * z, 18 * z);
  ctx.fillStyle = 'rgba(40,24,12,.5)'; for (let r = 0; r < 3; r++) ctx.fillRect(X - 12 * z, Y - 7 * z + r * 6 * z, 24 * z, 2 * z);
  if (k < .15) { ctx.fillStyle = '#7ac85a'; for (let i = -1; i <= 1; i++) ctx.fillRect(X + i * 8 * z, Y - 2 * z, 2 * z, 3 * z); return; }
  const h = (4 + k * 14) * z;
  for (let i = -1; i <= 1; i++) for (let j = 0; j < 2; j++) {
    const px = X + i * 8 * z + sw * (j + 1) * .5, py = Y - 4 * z + j * 8 * z;
    ctx.fillStyle = C.st; ctx.fillRect(px - z, py - h, 2 * z, h); ctx.fillRect(px - 4 * z, py - h * .6, 3 * z, 2 * z); ctx.fillRect(px + z, py - h * .4, 3 * z, 2 * z);
    if (k >= 1) { ctx.fillStyle = C.col; if (s.c === 'kuerbis') { ctx.beginPath(); ctx.ellipse(px, py - 2 * z, 5 * z, 4 * z, 0, 0, 6.3); ctx.fill(); } else { ctx.fillRect(px - 2 * z, py - h - 3 * z, 4 * z, 4 * z); ctx.fillRect(px - 4 * z, py - h * .5, 3 * z, 3 * z); } }
  }
  if (k >= 1) { const t = (now / 300) % 6.28; ctx.fillStyle = `rgba(255,245,180,${.5 + .5 * Math.sin(t * 2)})`; ctx.fillRect(X + Math.cos(t) * 12 * z, Y - 18 * z + Math.sin(t) * 4 * z, 2 * z, 2 * z); }
}
const _extraEntsH = window.extraEnts;
window.extraEnts = function (list, x0, y0, x1, y1, world) {
  _extraEntsH && _extraEntsH.apply(this, arguments);
  const now = performance.now();
  if (!world) {
    const c = me.mon && monFollow();
    if (c && scene === 'dungeon' && !wildScene()) list.push({ y: pet.y, k: 'x', draw: (s, cam, z, nw) => { const X = pet.x * s - cam.cx, Y = pet.y * s - cam.cy, top = drawMonSprite(c.s, c.sh, X, Y, z, pet.face, nw, { moving: pet.moving, alpha: c.hp > 0 ? 1 : .45 }); const mx = monStats(c).hp; return c.hp < mx ? { X, Y: top - 4 * z + 62 * z, label: `${monName(c)}  ${c.lv}`, npc: true, hp: Math.round(c.hp / mx * 100), z } : null; } });
    return;
  }
  if (x1 >= HX - 2 && x0 <= HX + HW + 2 && y1 >= HY - 2 && y0 <= HY + HH + 2) {
    for (let i = 0; i < me.hof.np; i++) { const s = plotState(i); const p = plotPos(i); list.push({ y: p.y + .3, k: 'x', draw: (S, cam, z, nw) => { const X = (p.x + .5) * S - cam.cx, Y = (p.y + .5) * S - cam.cy; if (s) drawCrop(X, Y, z, plotState(i) || s, nw); else { ctx.fillStyle = 'rgba(60,36,18,.35)'; ctx.fillRect(X - 13 * z, Y - 9 * z, 26 * z, 18 * z); } return null; } }); }
    for (let i = me.hof.np; i < 12; i++) { const p = plotPos(i); list.push({ y: p.y, k: 'x', draw: (S, cam, z) => { const X = (p.x + .5) * S - cam.cx, Y = (p.y + .5) * S - cam.cy; ctx.fillStyle = 'rgba(40,60,30,.35)'; ctx.fillRect(X - 13 * z, Y - 9 * z, 26 * z, 18 * z); return null; } }); }
    const pend = basePending();
    // Lagerhaufen
    const piles = [['holz', HX + 9.5, HY + 3.2, '#a8743a'], ['erz', HX + 12.4, HY + 3.4, '#8a9aac'], ['cr', HX + 9.4, HY + 7.3, '#7ad8ff'], ['gold', HX + 12.4, HY + 7.4, '#ffd23a']];
    for (const [k, px, py, col] of piles) { const n = Math.min(8, Math.floor((pend[k] || 0) / (k === 'gold' ? 60 : k === 'cr' ? .6 : 6))); if (!n) continue; list.push({ y: py, k: 'x', draw: (S, cam, z) => { const X = px * S - cam.cx, Y = py * S - cam.cy; for (let j = 0; j < n; j++) { ctx.fillStyle = shade(col, -.25); ctx.fillRect(X - 9 * z + (j % 4) * 5 * z, Y - 4 * z - Math.floor(j / 4) * 4 * z, 5 * z, 4 * z); ctx.fillStyle = col; ctx.fillRect(X - 9 * z + (j % 4) * 5 * z, Y - 4 * z - Math.floor(j / 4) * 4 * z, 4 * z, 3 * z); } return null; } }); }
    // Arbeiter
    baseWorkers().forEach(([id, c], k) => {
      const S2 = STATIONS[id], seed = c.u * 1.7, ph = (now / 2600 + seed) % 2, go = ph < 1 ? ph : 2 - ph;
      let wx = S2.p[0] + Math.sin(seed) * .6, wy = S2.p[1] + Math.cos(seed) * .3;
      if (id === 'feld') { const i = c.u % Math.max(1, me.hof.np), p = plotPos(i), q = plotPos((i + 3) % Math.max(1, me.hof.np)); wx = p.x + .5 + (q.x - p.x) * go; wy = p.y + 1 + (q.y - p.y) * go; }
      else if (id === 'dojo') { wx += Math.sin(now / 400 + seed) * .8; }
      const moving = id === 'feld' || id === 'dojo', face = id === 'feld' ? (ph < 1 ? 1 : -1) : Math.sin(seed) > 0 ? -1 : 1;
      list.push({ y: wy, k: 'x', draw: (S, cam, z, nw) => {
        const X = wx * S - cam.cx, Y = wy * S - cam.cy, hop = id !== 'feld' && id !== 'dojo' ? -Math.abs(Math.sin(nw / 250 + seed)) * 3 * z : 0;
        drawMonSprite(c.s, c.sh, X, Y + hop, z * .8, face, nw, { moving, seed });
        if (!moving && Math.sin(nw / 250 + seed) > .97) spawnPart('ember', wx + face * .4, wy - .3, { vx: rnd(-.6, .6), vy: -rnd(.4, 1), life: .4, col: id === 'holz' ? '#c8944a' : id === 'erz' ? '#c8c8d8' : id === 'kristall' ? '#9fe8ff' : '#ffe27a' });
        if (id === 'feld' && Math.sin(nw / 180 + seed) > .9 && ['flut'].includes(SP[c.s].el)) spawnPart('psplash', wx, wy - .1, { life: .4 });
        return Math.hypot(wx - me.x, wy - me.y) < 3 ? { X, Y: Y - 4 * z, label: `${monName(c)} · ${STATIONS[id].n}`, z } : null;
      } });
    });
    // Schilder
    list.push({ y: HY + 4.9, k: 'x', draw: (S, cam, z) => { const X = (HX + 9.5) * S - cam.cx, Y = (HY + 5) * S - cam.cy; ctx.fillStyle = '#5a3a1f'; ctx.fillRect(X - 2 * z, Y - 22 * z, 4 * z, 22 * z); ctx.fillStyle = '#8a6a3a'; ctx.fillRect(X - 14 * z, Y - 34 * z, 28 * z, 16 * z); ctx.fillStyle = '#f4e8c8'; ctx.fillRect(X - 11 * z, Y - 31 * z, 22 * z, 10 * z); ctx.fillStyle = '#5a3a1f'; ctx.font = `700 ${7 * z}px "Pixelify Sans", monospace`; ctx.textAlign = 'center'; ctx.fillText('BASIS', X, Y - 23.5 * z); return null; } });
    list.push({ y: HY + 4.9, k: 'x', draw: (S, cam, z, nw) => { const X = (HX + 10.5) * S - cam.cx, Y = (HY + 4.4) * S - cam.cy; ctx.save(); ctx.globalAlpha = .3 + .15 * Math.sin(nw / 300); ell(ctx, X + 8 * z, Y + 6 * z, 10 * z, 4 * z, '#c080ff'); ctx.restore(); return null; } });
  }
  // Dorfausbauten
  if (Math.abs(x0 - CX) < 40 && Math.abs(y0 - CY) < 30) {
    const spots = { markt: [CX + 6, CY + 5], tempel: [CX - 7, CY - 5], stall: [CX + 7, CY - 6], lager: [CX - 7, CY + 6], taverne: [CX + 4, CY + 7], turm: [CX - 5, CY - 7] };
    for (const [id, [tx, ty]] of Object.entries(spots)) {
      const lv = dorfLv(id); if (!lv) continue;
      list.push({ y: ty + 1, k: 'x', draw: (S, cam, z, nw) => {
        const X = tx * S - cam.cx, Y = ty * S - cam.cy, d = (o, ox, oy) => { const sp = OBJ[o]; if (sp) ctx.drawImage(sp.c, X + (sp.ox + ox) * z, Y + (sp.oy + oy) * z, sp.c.width * z, sp.c.height * z); };
        if (id === 'markt') { d(O.STALL, -16, -6); if (lv >= 2) d(O.CRATE, 26, 4); if (lv >= 3) d(O.BARREL, 34, -4); }
        else if (id === 'tempel') { d(O.OBELISK, 0, 0); ctx.save(); ctx.globalAlpha = .25 + .15 * Math.sin(nw / 400); ell(ctx, X + 16 * z, Y + 28 * z, (10 + lv * 4) * z, (4 + lv) * z, '#ffe8a0'); ctx.restore(); }
        else if (id === 'stall') { d(O.HAY, 0, 0); if (lv >= 2) d(O.FENCE, 28, 0); if (lv >= 3) d(O.HAY, 14, 8); }
        else if (id === 'lager') { d(O.CRATE, 0, 0); if (lv >= 2) d(O.CRATE, 18, 6); if (lv >= 3) d(O.BARREL, 34, 0); }
        else if (id === 'taverne') { d(O.BONFIRE, 0, 0); if (lv >= 2) d(O.BARREL, 26, -2); }
        else if (id === 'turm') { ctx.fillStyle = '#6a6a72'; ctx.fillRect(X + 6 * z, Y - (24 + lv * 10) * z, 20 * z, (54 + lv * 10) * z); ctx.fillStyle = '#4a4a52'; for (let k = 0; k < 4; k++) ctx.fillRect(X + (4 + k * 6) * z, Y - (30 + lv * 10) * z, 4 * z, 6 * z); ctx.fillStyle = '#3a2a1a'; ctx.fillRect(X + 12 * z, Y + 14 * z, 8 * z, 16 * z); }
        // Fahne
        ctx.fillStyle = '#5a3a1f'; ctx.fillRect(X - 4 * z, Y - 20 * z, 2 * z, 50 * z); ctx.fillStyle = ['#d8433a', '#3a7ad8', '#e8c060'][lv - 1]; const wv = Math.sin(nw / 250 + tx) * 2 * z; ctx.beginPath(); ctx.moveTo(X - 2 * z, Y - 20 * z); ctx.lineTo(X + 12 * z, Y - 16 * z + wv); ctx.lineTo(X - 2 * z, Y - 10 * z); ctx.fill();
        return Math.hypot(tx - me.x, ty - me.y) < 3 ? { X: X + 16 * z, Y: Y + 30 * z, label: `${BUILD[id].n} ${'★'.repeat(lv)}`, sign: true, z } : null;
      } });
    }
  }
};

// ---------- Begleiter im Dungeon: wird getroffen ----------
let dgHitAt = 0;
setInterval(() => {
  if (scene !== 'dungeon' || !me.mon || me.dead) return;
  const c = monFollow(); if (!c || c.hp <= 0) return;
  const now = performance.now(); if (now - dgHitAt < 1600) return;
  for (const m of DM.values()) {
    if (m.dead || Math.hypot(m.x - pet.x, m.y - pet.y) > 1.3 || Math.random() > .45) continue;
    dgHitAt = now; const st = monStats(c), dmg = Math.max(1, Math.round(MT[m.t].dmg * (dungeon.dmgMul || 1) * 1.4 * 100 / (100 + st.def * 1.5)));
    c.hp = Math.max(0, c.hp - dmg); floatText(pet.x, pet.y - 1, dmg, '#ff9a7a'); m.lunge = now;
    if (c.hp <= 0) palFaint(c); break;
  }
}, 400);

// ---------- Rest ----------
if (typeof ACH !== 'undefined') ACH.push(
  { id: 'hof1', name: 'Grüner Daumen', desc: 'Ernte 50 Feldfrüchte.', ok: () => Object.values(me.hof.crops).reduce((a, b) => a + b, 0) >= 50 || me.stats.harvest >= 50, gold: 400 },
  { id: 'dorf6', name: 'Baumeister', desc: 'Baue alle 6 Gebäude im Dorf.', ok: () => Object.keys(BUILD).every(k => dorfLv(k) > 0), gold: 1500 },
  { id: 'dorf18', name: 'Stadtgründer', desc: 'Baue das Dorf komplett aus.', ok: () => dorfTotal() >= 18, gold: 6000 },
  { id: 'fish12', name: 'Fischkenner', desc: 'Fange 12 verschiedene Fischarten.', ok: () => Object.keys(me.hof.fd).length >= 12, gold: 1200 },
  { id: 'tour1', name: 'Angelkönig', desc: 'Gewinne ein Angel-Turnier.', ok: () => me.hof.tw >= 1, gold: 1000 },
  { id: 'fuse1', name: 'Verschmolzen', desc: 'Fusioniere zwei Kreaturen.', ok: () => me.hof.fu >= 1, gold: 800 },
);
if (typeof TITLES !== 'undefined') TITLES.push(['bauer', 'Großbauer', () => me.hof.np >= 12], ['buerger', 'Stadtgründer', () => dorfTotal() >= 18], ['angel', 'Angelkönig', () => me.hof.tw >= 1]);
if (typeof BOT_CHAT !== 'undefined') BOT_CHAT.push('meine Sternfrucht braucht ewig', 'Schwarzmarkt hat heute die Alphakrone!!', 'wer fusioniert Glut mit Frost?', 'Fenn sein Turnier ist hart', 'Taverne Stufe 3 lohnt sich', 'Glimmerbeeren fürs Kreaturen-Leveln sind op');
try { const sv = local.get('save'); if (sv) applyHof(sv.hof); } catch (e) {}
migrateWork();
// Wennas alte Arbeits-Ecke ausblenden
const _renderModalH2 = renderModal;
renderModal = function () {
  const r = _renderModalH2.apply(this, arguments);
  if (modal === 'ranch') { const box = $('modal'), hs = [...box.querySelectorAll('h3')], a = hs.find(h => h.textContent === 'Arbeit auf dem Hof'); if (a) { let n = a.nextElementSibling; while (n && n.tagName !== 'H3') { const nx = n.nextElementSibling; n.remove(); n = nx; } a.replaceWith(el('p', 'muted', 'Arbeit gibt es jetzt auf der großen Kreaturen-Basis im Glimmerhof, westlich vom Dorf.')); } }
  return r;
};
