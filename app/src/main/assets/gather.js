'use strict';
// ================= Sammeln, Herstellen, Verstärken, Verzaubern, eigenes Lager =================

// ---------- Sammelstellen in der ganzen Welt ----------
const NODE_DEF = {
  [O.N_ORE]: { label: 'Abbauen', name: 'Erzader', give: () => [['erz', rint(2, 3)], ['stein', rint(1, 2)]], snd: 'clang' },
  [O.N_GOLD]: { label: 'Abbauen', name: 'Goldader', give: () => [['gold', rint(1, 2)], ['stein', 1]], snd: 'clang' },
  [O.N_LOG]: { label: 'Holz hacken', name: 'Totholz', give: () => [['holz', rint(2, 4)]], snd: 'hit' },
  [O.N_HERB]: { label: 'Pflücken', name: 'Heilkraut', give: () => [['kraut', rint(1, 3)]], snd: 'tap', plant: 1 },
  [O.N_BERRY]: { label: 'Pflücken', name: 'Beerenstrauch', give: () => [['beere', rint(2, 3)]], snd: 'tap', plant: 1 },
  [O.N_SHROOM]: { label: 'Sammeln', name: 'Glimmerpilze', give: () => [['pilz', rint(1, 2)]], snd: 'tap', plant: 1 },
  [O.N_PRISM]: { label: 'Abbauen', name: 'Kristalldruse', give: () => Math.random() < .25 ? [['prisma', rint(1, 2)], ['kristall', 1]] : [['prisma', rint(1, 2)]], snd: 'clang' },
  [O.N_ICE]: { label: 'Abbauen', name: 'Ewiges Eis', give: () => [['eis', rint(1, 2)]], snd: 'clang' },
};
const NODE_MIX = {
  0: [[O.N_HERB, .4], [O.N_BERRY, .25], [O.N_LOG, .25], [O.N_ORE, .1]],
  1: [[O.N_LOG, .35], [O.N_HERB, .2], [O.N_BERRY, .2], [O.N_SHROOM, .2], [O.N_ORE, .05]],
  2: [[O.N_ORE, .65], [O.N_GOLD, .2], [O.N_LOG, .15]],
  3: [[O.N_SHROOM, .4], [O.N_HERB, .3], [O.N_LOG, .3]],
  4: [[O.N_ORE, .5], [O.N_SHROOM, .2], [O.N_GOLD, .15], [O.N_HERB, .15]],
  5: [[O.N_ORE, .6], [O.N_GOLD, .4]],
  6: [[O.N_ICE, .45], [O.N_ORE, .3], [O.N_LOG, .15], [O.N_GOLD, .1]],
  7: [[O.N_HERB, .3], [O.N_BERRY, .2], [O.N_LOG, .3], [O.N_SHROOM, .2]],
  8: [[O.N_PRISM, .5], [O.N_ORE, .3], [O.N_GOLD, .2]],
  9: [[O.N_LOG, .35], [O.N_BERRY, .25], [O.N_SHROOM, .2], [O.N_HERB, .2]],
  10: [[O.N_SHROOM, .4], [O.N_HERB, .3], [O.N_LOG, .2], [O.N_ORE, .1]],
  11: [[O.N_ORE, .5], [O.N_GOLD, .35], [O.N_PRISM, .15]],
  12: [[O.N_GOLD, .4], [O.N_ORE, .4], [O.N_HERB, .2]],
};
const NODES = [];
(function () {
  const openT = (x, y) => inB(x, y) && obj[y * W + x] === O.NONE && !GBLOCK.has(ground[y * W + x]);
  const okG = g => g !== G.PATH && g !== G.PLAZA && g !== G.BRIDGE && g !== G.WATER && g !== G.LAVA;
  for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) {
    if (h2(x, y, 77) > .04) continue;
    const i = y * W + x, mix = NODE_MIX[biome[i]]; if (!mix || !openT(x, y) || !okG(ground[i])) continue;
    let free = true; for (let dy = -1; dy <= 1 && free; dy++) for (let dx = -1; dx <= 1; dx++) if (!openT(x + dx, y + dy)) { free = false; break; }
    if (!free || Math.hypot(x - CX, y - CY) < SAFE_R + 2 || CAMPS.some(c => Math.hypot(c.x - x, c.y - y) < (c.r || 3.4) + 1.5) || DUNGEONS.some(d => Math.hypot(d.x - x, d.y - y) < 4) || chests.some(c => Math.abs(c.x - x) < 2 && Math.abs(c.y - y) < 2)) continue;
    if (typeof HX !== 'undefined' && x >= HX - 2 && x <= HX + 20 && y >= HY - 2 && y <= HY + 16) continue;
    let r = h2(x, y, 78), o = mix[0][0]; for (const [id, w] of mix) { r -= w; if (r <= 0) { o = id; break; } }
    obj[i] = o; NODES.push({ x, y, o, at: 0 });
  }
})();
const gathLvl = () => Math.min(10, Math.floor(Math.sqrt(me.v19.gath / 6)));
let gathNow = null;
function nodeAt(x, y) { return NODES.find(n => n.x === x && n.y === y && !n.at); }
function finishGather(g) {
  const n = g.n, def = NODE_DEF[n.o], now = performance.now(); if (!def || n.at) return;
  obj[n.y * W + n.x] = O.NONE; n.at = now + rnd(210000, 330000);
  const bonus = Math.random() < gathLvl() * .08 ? 1 : 0, wet = def.plant && typeof raining === 'function' && raining() ? 1 : 0;
  def.give().forEach(([id, c], k) => addMat(id, c + (k === 0 ? bonus + wet : 0), n.x + .5, n.y + .4 - k * .45));
  if (wet) floatText(n.x + .5, n.y - 1.6, 'Regenbonus', '#9fd0ff');
  const l0 = gathLvl(); me.v19.gath++; gainXp(Math.round(4 + ST.lvl * .8));
  effects.push({ k: 'puff', x: n.x + .5, y: n.y + .6, t: now }); effects.push({ k: 'sparkle', x: n.x + .5, y: n.y + .4, t: now }); (sfx.pop || sfx.coin)();
  if (gathLvl() > l0) { toast(`Sammeln ist jetzt Stufe ${gathLvl()}: öfter ein Stück mehr.`); sfx.level && sfx.level(); }
  if (me.v19.gath === 1) addSys('Rohstoffe liegen in der Tasche unter Materialien. Daraus baust du beim Schmied Tränke und Ausrüstung, und mit 10 Holz und 5 Stein dein eigenes Lager (Menü → Karte).');
  if (window.dqProgress) try { dqProgress('gather'); } catch (e) {}
  dirty();
}
setInterval(() => {
  if (scene !== 'world') return; const now = performance.now();
  for (const n of NODES) if (n.at && now > n.at && obj[n.y * W + n.x] === O.NONE && Math.hypot(n.x + .5 - me.x, n.y + .5 - me.y) > 2.5) { obj[n.y * W + n.x] = n.o; n.at = 0; }
}, 5000);

// ---------- Eigenes Lager ----------
const OWN_CI = CAMPS.length;
CAMPS.push({ name: 'Dein Lager', x: -99, y: -99, b: 0, r: 3.6, own: true });
const TROPHY = { 6: 'Schädel des Aschedrachen', 7: 'Krone des Schleimkönigs', 8: 'Zepter des Knochenfürsten', 9: 'Kern des Magmagolems', 12: 'Fangzahn der Spinnenkönigin', 13: 'Blitz des Sturmtitans', 14: 'Schleier der Sandkaiserin', 15: 'Wanst des Moorfürsten', 18: 'Krähes Augenklappe', 21: 'Eisblume der Frostkönigin', 24: 'Schlangenstab des Ssaroth', 27: 'Vandors Sternenglobus' };
TROPHY[T2 + 9] = 'Tzakas Fell'; TROPHY[T2 + 10] = 'Herz des Kolosses'; TROPHY[T2 + 11] = 'Skadis Schuppe'; TROPHY[T2 + 12] = 'Ixals Maske'; TROPHY[T2 + 13] = 'Prisma des Fürsten'; TROPHY[T2 + 14] = 'Hrims Eiszapfenkrone';
const CAMP_LV = [null,
  { name: 'Zeltplatz', cost: { holz: 10, stein: 5 }, text: 'Zelt, Feuer und Banner: rasten, kochen, aufwachen und hierher reisen.' },
  { name: 'Lager mit Kiste', cost: { holz: 20, erz: 10 }, text: 'Lagerkiste mit 60 Plätzen für Ausrüstung.' },
  { name: 'Lager mit Werkbank', cost: { holz: 30, erz: 20, stein: 10 }, text: 'Werkbank: herstellen, verstärken und verzaubern ohne Schmied.' },
  { name: 'Heldenlager', cost: { holz: 40, erz: 30, gold: 6 }, text: 'Trophäenständer: jede Boss-Trophäe gibt 1 % mehr Erfahrung. Rasten macht dich außerdem 10 Minuten ausgeruht (+10 % Erfahrung).' },
];
const canPayM = c => Object.entries(c).every(([k, n]) => (me.mat[k] || 0) >= n);
const payM = c => { for (const [k, n] of Object.entries(c)) me.mat[k] -= n; };
const costM = c => Object.entries(c).map(([k, n]) => `${n}× ${MATS[k][0]} (${me.mat[k] || 0})`).join(', ');
function campTiles(c) {
  const t = [[c.x, c.y, O.CAMPFIRE], [c.x + 1, c.y - 2, O.TENT], [c.x + 2, c.y - 2, O.TPART], [c.x - 2, c.y - 1, O.C_FLAG]];
  if (c.lv >= 2) t.push([c.x - 2, c.y + 1, O.C_CHEST]); if (c.lv >= 3) t.push([c.x + 2, c.y + 1, O.C_BENCH]); if (c.lv >= 4) t.push([c.x - 1, c.y - 2, O.C_TROPHY]);
  return t;
}
let campLight = null;
function buildCamp() {
  const c = me.v19.camp, C = CAMPS[OWN_CI];
  if (campLight) { const i = lights.indexOf(campLight); if (i >= 0) lights.splice(i, 1); campLight = null; }
  if (!c) { C.x = -99; C.y = -99; return; }
  for (const [x, y, o] of campTiles(c)) if (inB(x, y)) obj[y * W + x] = o;
  C.x = c.x; C.y = c.y; C.b = biome[c.y * W + c.x];
  campLight = { x: c.x + .5, y: c.y + .4, r: 5, flick: true, col: '255,150,60', fire: true }; lights.push(campLight);
}
function clearCamp() { const c = me.v19.camp; if (!c) return; for (const [x, y] of campTiles({ x: c.x, y: c.y, lv: 4 })) if (inB(x, y)) { const o = obj[y * W + x]; if ([O.CAMPFIRE, O.TENT, O.TPART, O.C_FLAG, O.C_CHEST, O.C_BENCH, O.C_TROPHY].includes(o)) obj[y * W + x] = O.NONE; } }
function campSpot() {
  if (scene !== 'world') return 'Das geht nur draußen in der Welt.';
  const x = Math.floor(me.x), y = Math.floor(me.y) - 1;
  if (Math.hypot(me.x - CX, me.y - CY) < SAFE_R + 4) return 'Zu nah am Dorf.';
  for (let i = 0; i < CAMPS.length; i++) if (i !== OWN_CI && Math.hypot(CAMPS[i].x - x, CAMPS[i].y - y) < (CAMPS[i].r || 3.4) + 5) return 'Zu nah an einem anderen Lager oder einer Stadt.';
  if (DUNGEONS.some(d => Math.hypot(d.x - x, d.y - y) < 7)) return 'Zu nah an einem Dungeon.';
  if (typeof HX !== 'undefined' && x >= HX - 4 && x <= HX + 22 && y >= HY - 4 && y <= HY + 18) return 'Zu nah am Glimmerhof.';
  const own = me.v19.camp ? campTiles({ x: me.v19.camp.x, y: me.v19.camp.y, lv: 4 }) : [], put = campTiles({ x, y, lv: 4 });
  for (let dy = -2; dy <= 1; dy++) for (let dx = -2; dx <= 2; dx++) {
    const tx = x + dx, ty = y + dy, bad = 'Hier ist nicht genug freier Platz. Such dir eine freie Fläche von etwa 5 mal 4 Feldern.';
    if (!inB(tx, ty) || GBLOCK.has(ground[ty * W + tx])) return bad;
    if (!ODECO.has(obj[ty * W + tx]) && !own.some(t => t[0] === tx && t[1] === ty)) return bad;
    if (put.some(t => t[0] === tx && t[1] === ty) && (ground[ty * W + tx] === G.PATH || ground[ty * W + tx] === G.BRIDGE || ground[ty * W + tx] === G.PLAZA)) return 'Nicht mitten auf dem Weg. Geh ein paar Schritte zur Seite.';
  }
  return { x, y };
}
function placeCamp() {
  const sp = campSpot(); if (typeof sp === 'string') { toast(sp); return; }
  const first = !me.v19.camp;
  if (first) { if (!canPayM(CAMP_LV[1].cost)) { toast(`Dafür brauchst du ${costM(CAMP_LV[1].cost)}.`); return; } payM(CAMP_LV[1].cost); }
  const lv = first ? 1 : me.v19.camp.lv; clearCamp();
  me.v19.camp = { x: sp.x, y: sp.y, lv }; buildCamp(); me.camp = OWN_CI; me.hp = ST.maxHp;
  effects.push({ k: 'puff', x: sp.x + .5, y: sp.y + .5, t: performance.now(), big: true }); effects.push({ k: 'pillar', x: sp.x + .5, y: sp.y + .5, t: performance.now(), col: '255,190,110' });
  sfx.chest(); toast(first ? 'Dein Lager steht! Hier wachst du auf, wenn du fällst.' : 'Lager verlegt.'); if (first) addSys('Dein Lager: Am Banner baust du es aus und reist zu Wegsteinen. Von jedem Wegstein kommst du auch hierher zurück.');
  closeSheet(); dirty();
}
buildCamp();
// Aufwachpunkt über Versionen hinweg stabil halten
const _saveDataG = saveData;
saveData = function () { const d = _saveDataG.apply(this, arguments); d.v19.home = me.camp === OWN_CI ? 1 : 0; if (me.camp === OWN_CI) d.camp = -1; return d; };
try { const sv = local.get('save'); if (sv && sv.v19 && sv.v19.home && me.v19.camp) me.camp = OWN_CI; else if (me.camp === OWN_CI) me.camp = -1; } catch (e) {}

// ---------- Mitnehmen: Auslöser in der Welt ----------
const _interactablesG = interactables;
interactables = function () {
  const out = _interactablesG.apply(this, arguments);
  if (scene !== 'world') return out;
  const px = Math.floor(me.x), py = Math.floor(me.y);
  for (let y = py - 2; y <= py + 2; y++) for (let x = px - 2; x <= px + 2; x++) { if (!inB(x, y)) continue; const d = NODE_DEF[obj[y * W + x]]; if (d) out.push({ kind: 'node', ref: { x, y }, x: x + .5, y: y + .8, label: gathNow ? '…' : d.label }); }
  const c = me.v19.camp;
  if (c && Math.abs(c.x - me.x) < 6 && Math.abs(c.y - me.y) < 6) {
    out.push({ kind: 'mycamp', x: c.x - 1.5, y: c.y, label: 'Lager' }, { kind: 'myrest', x: c.x + 2, y: c.y - .9, label: 'Rasten' });
    if (c.lv >= 2) out.push({ kind: 'mystash', x: c.x - 1.5, y: c.y + 2, label: 'Lagerkiste' });
    if (c.lv >= 3) out.push({ kind: 'mybench', x: c.x + 2.5, y: c.y + 2, label: 'Werkbank' });
    if (c.lv >= 4) out.push({ kind: 'mytro', x: c.x - .5, y: c.y - 1, label: 'Trophäen' });
  }
  return out;
};
const _doInteractG = doInteract;
doInteract = function (it) {
  if (!it) return _doInteractG.apply(this, arguments);
  if (it.kind === 'node') {
    if (gathNow) return; const n = nodeAt(it.ref.x, it.ref.y); if (!n) return;
    dismount(); path = []; const dx = n.x + .5 - me.x, dy = n.y + .5 - me.y; me.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 0 : 2);
    gathNow = { n, t0: performance.now(), until: performance.now() + 1000, sx: me.x, sy: me.y, sw: 0 }; return;
  }
  if (it.kind === 'mycamp' || it.kind === 'mytro') { campTab = it.kind === 'mytro' ? 'tro' : 'camp'; modal = 'mycamp'; modalNpc = null; renderModal(); return; }
  if (it.kind === 'mystash') { modal = 'mystash'; modalNpc = null; renderModal(); sfx.chest(); return; }
  if (it.kind === 'mybench') { modal = 'mybench'; modalNpc = null; renderModal(); return; }
  if (it.kind === 'myrest') {
    me.hp = ST.maxHp; me.mp = ST.maxMp; me.camp = OWN_CI; effects.push({ k: 'heal', x: me.x, y: me.y, t: performance.now() }); sfx.drink();
    if (me.v19.camp.lv >= 4) { restedUntil = Date.now() + 600000; toast('Du rastest in deinem Lager. Ausgeruht: +10 % Erfahrung für 10 Minuten.'); } else toast('Du rastest in deinem Lager. Fällst du, wachst du hier auf.');
    dirty(); return;
  }
  return _doInteractG.apply(this, arguments);
};
let restedUntil = 0, campTab = 'camp';
const _gainXpGa = gainXp;
gainXp = function (n) { let k = 1; if (me.v19.camp && me.v19.camp.lv >= 4) k += Math.min(.2, me.v19.tro.length * .01); if (Date.now() < restedUntil) k += .1; return _gainXpGa.call(this, Math.round(n * k)); };
const _stepG = step;
step = function (dt, now) {
  const r = _stepG.apply(this, arguments);
  if (gathNow) {
    const g = gathNow;
    if (me.dead || scene !== 'world' || Math.hypot(me.x - g.sx, me.y - g.sy) > .35) gathNow = null;
    else { const k = Math.floor((now - g.t0) / 320); if (k !== g.sw) { g.sw = k; me.swing = (me.swing + 1) % 1000; me.swingAt = now; const d = NODE_DEF[g.n.o]; (sfx[d.snd] || sfx.hit)(); effects.push({ k: 'spark', x: g.n.x + .5, y: g.n.y + .7, t: now }); } if (now >= g.until) { gathNow = null; finishGather(g); } }
  }
  return r;
};
// Fortschritt beim Sammeln und ein Funkeln an Sammelstellen in der Nähe
const _drawEffectsG = drawEffects;
drawEffects = function (now, cam) {
  const r = _drawEffectsG.apply(this, arguments), s = cam.s, z = cam.zoom;
  if (scene === 'world') {
    const px = Math.floor(me.x), py = Math.floor(me.y);
    for (let y = py - 7; y <= py + 7; y++) for (let x = px - 12; x <= px + 12; x++) {
      if (!inB(x, y) || !NODE_DEF[obj[y * W + x]]) continue;
      const ph = (now / 700 + h2(x, y, 3) * 5) % 2; if (ph > 1) continue;
      const a = Math.sin(ph * Math.PI), X = (x + .25 + h2(x, y, 5) * .5) * s - cam.cx, Y = (y + .2 + h2(x, y, 6) * .4) * s - cam.cy;
      ctx.fillStyle = `rgba(255,250,210,${a})`; ctx.fillRect(X - z, Y - 4 * z * a, 2 * z, 8 * z * a); ctx.fillRect(X - 4 * z * a, Y - z, 8 * z * a, 2 * z);
    }
  }
  if (gathNow) { const g = gathNow, k = clamp((now - g.t0) / (g.until - g.t0), 0, 1), X = (g.n.x + .5) * s - cam.cx, Y = (g.n.y - .25) * s - cam.cy; ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(X - 17 * z, Y - 3 * z, 34 * z, 6 * z); ctx.fillStyle = '#ffd23a'; ctx.fillRect(X - 16 * z, Y - 2 * z, 32 * z * k, 4 * z); }
  return r;
};

// ---------- Verstärken (+1 bis +10) und Verzaubern ----------
const ENCH = {
  schaerfe: { n: 'Schärfe', d: t => ({ atk: 4 + 3 * t }) }, boll: { n: 'Bollwerk', d: t => ({ def: 3 + 2 * t }) }, vital: { n: 'Vitalität', d: t => ({ hp: 20 + 14 * t }) },
  geist: { n: 'Geist', d: t => ({ mp: 15 + 8 * t }) }, arkan: { n: 'Arkan', d: t => ({ spell: 5 + t }) }, praez: { n: 'Präzision', d: () => ({ crit: 3 }) }, wind: { n: 'Windläufer', d: () => ({ spd: 3 }) },
};
const STAT_N = { atk: 'Angriff', def: 'Rüstung', hp: 'Leben', mp: 'Mana', spell: 'Zauberschaden', crit: 'Krit', spd: 'Tempo' };
const _itemStatsG = itemStats;
itemStats = function (it) {
  const s = _itemStatsG.apply(this, arguments);
  const up = it && Number.isInteger(it.up) ? clamp(it.up, 0, 10) : 0;
  if (up) for (const k of ['atk', 'def', 'hp', 'mp', 'spell']) if (s[k]) s[k] = Math.round(s[k] * (1 + .06 * up));
  const e = it && ENCH[it.en]; if (e) { const b = e.d(it.t); for (const k in b) s[k] = (s[k] || 0) + b[k]; }
  return s;
};
const upCost = it => { const u = (it.up || 0) + 1, c = { erz: 2 * u, stein: u }; if (u > 5) c.gold = u - 5; if (u === 10) c.urkern = 1; return { mat: c, gold: 50 * u * (it.t + 1) }; };
const enCost = it => ({ mat: { prisma: 2, pilz: 2 }, gold: 150 * (it.t + 1) });
let enchSel = null;
function renderForge(body) {
  body.append(el('h3', null, 'Verstärken und Verzaubern'), el('p', 'muted', 'Verstärken gibt +6 % auf die Grundwerte pro Stufe (bis +10) und geht nie schief. Eine Verzauberung fügt einen Wert deiner Wahl hinzu; du kannst sie jederzeit überschreiben.'));
  let any = false;
  for (const k of EQ_SLOTS) {
    const it = me.eq[k]; if (!it) continue; any = true;
    const row = el('div', 'card spell'), im = el('img'); im.src = icon(it.s, it.t); im.alt = '';
    const info = el('div'); info.style.display = 'grid'; info.style.gap = '6px';
    info.append(el('div', 'rt' + it.r, `${itemName(it)}${ENCH[it.en] ? ' · ' + ENCH[it.en].n : ''}`), el('div', 'muted', statLines(it).map(l => `${l[0]} ${l[1]}${l[3] || ''}`).join(' · ')));
    const btns = el('div', 'row');
    if ((it.up || 0) < 10) { const c = upCost(it), ok = me.gold >= c.gold && canPayM(c.mat), b = el('button', 'btn small gold', `Verstärken auf +${(it.up || 0) + 1}`); b.disabled = !ok; b.addEventListener('click', () => { if (!(me.gold >= c.gold && canPayM(c.mat))) return; me.gold -= c.gold; payM(c.mat); it.up = (it.up || 0) + 1; afterSmith(); }); btns.append(b); info.append(el('small', ok ? null : 'muted', `${costM(c.mat)} · ${c.gold} Gold`)); }
    else info.append(el('small', 'rt3', 'Voll verstärkt'));
    const eb = el('button', 'btn small', enchSel === k ? 'Verzauberung wählen …' : 'Verzaubern'); eb.addEventListener('click', () => { enchSel = enchSel === k ? null : k; renderModal(); }); btns.append(eb);
    info.append(btns);
    if (enchSel === k) {
      const c = enCost(it), ok = me.gold >= c.gold && canPayM(c.mat), g = el('div', 'row');
      info.append(el('small', ok ? null : 'muted', `Kosten: ${costM(c.mat)} · ${c.gold} Gold`));
      for (const [id, e] of Object.entries(ENCH)) { const b2 = e.d(it.t), b = el('button', 'btn small' + (it.en === id ? ' gold' : ''), `${e.n}: ${Object.entries(b2).map(([s, v]) => `+${v} ${STAT_N[s]}`).join(', ')}`); b.disabled = !ok || it.en === id; b.addEventListener('click', () => { if (!(me.gold >= c.gold && canPayM(c.mat))) return; me.gold -= c.gold; payM(c.mat); it.en = id; enchSel = null; afterSmith(); toast(`${itemName(it)} trägt jetzt ${e.n}.`); }); g.append(b); }
      info.append(g);
    }
    row.append(im, info); body.append(row);
  }
  if (!any) body.append(el('p', 'muted', 'Lege zuerst Ausrüstung an.'));
}

// ---------- Neue Rezepte ----------
function craftT(slot, t, minR, mythic = 0) {
  if (me.inv.length >= INV_MAX) return null;
  const it = { s: Array.isArray(slot) ? pick(slot) : slot || rollKind(), t, r: Math.max(minR, rollRarity(.1)), q: Math.round(rnd(.6, 1) * 100) / 100 };
  if (mythic && Math.random() < mythic) it.r = 4;
  me.inv.push(it); newLoot = true; if (it.r >= 3) me.stats.legend++;
  return `${itemName(it)} (${RARITY[it.r]})`;
}
RECIPES.push(
  { id: 'heil5', name: '5 Heiltränke', desc: 'Aus Heilkraut und Beeren gebraut.', need: { kraut: 4, beere: 3 }, gold: 10, nobag: 1, make: () => { me.potions = Math.min(99, me.potions + 5); return '5 Heiltränke'; } },
  { id: 'mana3', name: '3 Manatränke', desc: 'Glimmerpilze geben dem Trank seine Farbe.', need: { kraut: 3, pilz: 2 }, gold: 10, nobag: 1, make: () => { me.mpots = Math.min(99, (me.mpots || 0) + 3); return '3 Manatränke'; } },
  { id: 'kraft', name: 'Kraftelixier', desc: 'Sofort getrunken: +25 % Angriff für 5 Minuten.', need: { pilz: 3, beere: 3, kraut: 2 }, gold: 40, nobag: 1, make: () => { me.buffUntil = performance.now() + 300000; return 'Kraftelixier (+25 % Angriff, 5 Min.)'; } },
  { id: 'fangk', name: '3 Fangkristalle', desc: 'Geschliffene Splitter zum Fangen von Kreaturen.', need: { prisma: 2, stein: 3 }, gold: 60, nobag: 1, make: () => { if (me.mon && me.mon.cr) me.mon.cr.b = Math.min(99, (me.mon.cr.b || 0) + 3); return '3 Fangkristalle'; } },
  { id: 'dschungel', name: 'Lianenrüstung', desc: 'Ein Rüstungsteil der Stufe VI, mindestens Episch.', need: { liane: 8, fell: 4, holz: 6 }, gold: 900, make: () => craftT(['a', 'h', 'l', 'f', 'g', 'c'], 5, 2) },
  { id: 'prismaw', name: 'Prismenklinge', desc: 'Eine Waffe der Stufe VII, mindestens Legendär.', need: { prisma: 8, erz: 12, gold: 3 }, gold: 2200, make: () => craftT('w', 6, 3, .15) },
  { id: 'frostp', name: 'Frostpanzer', desc: 'Brust, Helm, Schild oder Beine der Stufe VII, mindestens Legendär.', need: { eis: 8, erz: 12, liane: 4 }, gold: 2200, make: () => craftT(['a', 'h', 's', 'l'], 6, 3, .15) },
  { id: 'schmuck', name: 'Goldschmuck', desc: 'Ring oder Amulett der Stufe VII, mindestens Legendär.', need: { gold: 6, prisma: 4, kristall: 2 }, gold: 1800, make: () => craftT(['r', 'n'], 6, 3, .15) },
  { id: 'urzeit', name: 'Urzeit-Schmiedekunst', desc: 'Ein Teil der Stufe VII, garantiert Mythisch.', need: { urkern: 3, prisma: 5, eis: 5, liane: 5 }, gold: 4000, make: () => craftT(null, 6, 4) },
);

// ---------- Fenster ----------
const _renderModalG = renderModal;
renderModal = function () {
  if (modal === 'mycamp') return renderMyCamp();
  if (modal === 'mystash') return renderStash();
  if (modal === 'mybench') { const body = modalFrame('Werkbank im Lager'); renderWorkbench(body); renderForge(body); return; }
  const r = _renderModalG.apply(this, arguments);
  if (modal === 'smith') { const body = $('modal').querySelector('.panel-body'); if (body) renderForge(body); }
  return r;
};
function renderMyCamp() {
  const c = me.v19.camp, body = modalFrame('Dein Lager'); if (!c) return;
  const tabs = el('div', 'row'); for (const [k, n] of [['camp', 'Ausbau'], ['tro', `Trophäen (${me.v19.tro.length})`]]) { const b = el('button', 'btn small' + (campTab === k ? ' gold' : ''), n); b.addEventListener('click', () => { campTab = k; renderModal(); }); tabs.append(b); }
  body.append(tabs);
  if (campTab === 'tro') {
    body.append(el('p', 'muted', c.lv >= 4 ? `Deine Trophäen geben dir ${Math.min(20, me.v19.tro.length)} % mehr Erfahrung.` : 'Mit dem Heldenlager (Ausbaustufe 4) geben dir deine Trophäen mehr Erfahrung.'));
    const g = el('div', 'shop-grid');
    for (const [t, name] of Object.entries(TROPHY)) { const has = me.v19.tro.includes(+t), b = el('div', 'shop-item tro' + (has ? ' has' : '')); b.append(el('b', null, has ? name : '???'), el('small', 'muted', has ? `Erbeutet von: ${MT[t].name}` : `Noch nicht besiegt: ${MT[t].name}`)); g.append(b); }
    body.append(g); return;
  }
  body.append(el('p', 'muted', `Stufe ${c.lv}: ${CAMP_LV[c.lv].name}. ${CAMP_LV[c.lv].text}`));
  const g = el('div', 'shop-grid');
  if (c.lv < 4) { const n = CAMP_LV[c.lv + 1], ok = canPayM(n.cost), b = el('button', 'shop-item'); b.append(el('b', null, `Ausbauen: ${n.name}`), el('small', 'muted', n.text), el('span', null, costM(n.cost))); b.disabled = !ok; b.addEventListener('click', () => { if (!canPayM(n.cost)) return; payM(n.cost); c.lv++; buildCamp(); sfx.clang(); sfx.chest(); effects.push({ k: 'pillar', x: c.x + .5, y: c.y + .5, t: performance.now(), col: '255,190,110' }); toast(`Dein Lager ist jetzt: ${n.name}.`); dirty(); renderModal(); }); g.append(b); }
  const tv = el('button', 'shop-item'); tv.append(el('b', null, 'Reisen'), el('small', 'muted', 'Zu jedem erweckten Wegstein, kostenlos.'), el('span', null, `${me.v19.ways.length + 1} Ziele`)); tv.addEventListener('click', () => { modal = 'ways'; renderModal(); }); g.append(tv);
  const mv = el('div', 'shop-item'); mv.append(el('b', null, 'Lager verlegen'), el('small', 'muted', 'Geh an den neuen Ort und wähle im Menü unter Karte „Lager hierher verlegen“. Ausbau, Kiste und Trophäen kommen mit.')); g.append(mv);
  body.append(g, el('p', 'muted', `Sammeln Stufe ${gathLvl()} · ${me.v19.gath} Sammelstellen geerntet.`));
}
function renderStash() {
  const body = modalFrame('Lagerkiste'), S = me.v19.stash;
  body.append(el('p', 'muted', `Kiste ${S.length} / 60 · Tasche ${me.inv.length} / ${INV_MAX}. Antippen verschiebt das Teil.`));
  const col = (title, list, to, toMax, where) => {
    body.append(el('h3', null, title)); const row = el('div', 'stashgrid');
    if (!list.length) row.append(el('span', 'muted', 'leer'));
    list.forEach((it, i) => { const b = slotBtn(it, false, null); b.title = itemName(it); b.addEventListener('click', () => { if (to.length >= toMax) { toast('Dort ist kein Platz mehr.'); return; } to.push(list.splice(i, 1)[0]); sel = null; (sfx.tap || sfx.coin)(); dirty(); renderModal(); }); row.append(b); });
    body.append(row);
  };
  col('In der Kiste', S, me.inv, INV_MAX); col('In der Tasche', me.inv, S, 60);
  if (me.inv.length) { const all = el('button', 'btn', 'Alles aus der Tasche einlagern'); all.addEventListener('click', () => { while (me.inv.length && S.length < 60) S.push(me.inv.shift()); sel = null; dirty(); renderModal(); }); body.append(all); }
}
// Lager aufschlagen: Knopf auf der Kartenseite
const _renderMapG = renderMap;
renderMap = function (body) {
  const r = _renderMapG.apply(this, arguments);
  if (scene === 'world') {
    const row = el('div', 'row camprow'), has = !!me.v19.camp, c1 = CAMP_LV[1].cost;
    const b = el('button', 'btn' + (has ? '' : ' gold'), has ? 'Lager hierher verlegen' : `Lager hier aufschlagen · ${Object.entries(c1).map(([k, n]) => `${n} ${MATS[k][0]}`).join(', ')}`);
    b.addEventListener('click', placeCamp); row.append(b);
    if (!has) row.append(el('small', 'muted', `Du hast ${me.mat.holz || 0} Holz und ${me.mat.stein || 0} Stein. Holz gibt es an Totholz, Stein an Erzadern.`));
    const h = body.querySelector('h3'); if (h) { h.textContent = 'Die bekannte Welt'; h.after(row); } else body.prepend(row);
  }
  return r;
};
// Tasche: Sammelstufe bei den Materialien
const _renderBagG = renderBag;
renderBag = function (body) { _renderBagG.apply(this, arguments); if (me.v19.gath > 0) { const c = body.querySelector('.mats'); if (c && c.parentNode) c.parentNode.append(el('small', 'muted', `Sammeln Stufe ${gathLvl()} (${me.v19.gath} geerntet). Rezepte findest du beim Schmied oder an deiner Werkbank.`)); } };
// Regen: Fische beißen besser
if (typeof rollFish === 'function') { const _rollFishG = rollFish; rollFish = function () { const a = _rollFishG.apply(this, arguments); if (typeof raining === 'function' && raining()) { const b = _rollFishG.apply(this, arguments); const pa = (FISH[a] && FISH[a].price) || 0, pb = (FISH[b] && FISH[b].price) || 0; return pb > pa ? b : a; } return a; }; }

if (typeof ACH !== 'undefined') ACH.push(
  { id: 'g19a', name: 'Sammler', desc: 'Ernte 50 Sammelstellen.', ok: () => me.v19.gath >= 50, gold: 400 },
  { id: 'g19b', name: 'Meistersammler', desc: 'Ernte 400 Sammelstellen.', ok: () => me.v19.gath >= 400, gold: 2500 },
  { id: 'g19c', name: 'Mein Platz', desc: 'Schlage dein eigenes Lager auf.', ok: () => !!me.v19.camp, gold: 300 },
  { id: 'g19d', name: 'Heldenlager', desc: 'Baue dein Lager voll aus.', ok: () => !!me.v19.camp && me.v19.camp.lv >= 4, gold: 2000 },
  { id: 'g19e', name: 'Plus zehn', desc: 'Verstärke ein Ausrüstungsteil auf +10.', ok: () => EQ_SLOTS.some(k => me.eq[k] && me.eq[k].up >= 10), gold: 3000 },
  { id: 'g19f', name: 'Verzauberer', desc: 'Trage 5 verzauberte Teile gleichzeitig.', ok: () => EQ_SLOTS.filter(k => me.eq[k] && me.eq[k].en).length >= 5, gold: 1500 },
);
