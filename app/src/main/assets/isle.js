'use strict';
// ================= Sternenkrone (Endgame-Insel), Raid-Bosse, Schatzkarten, Nacht-Jagd =================
function defaultIsle() { return { raid: {}, rw: {}, sw: 0, chD: '', chO: [], maps: [], dug: 0, gh: { k: -1, n: 0, got: 0 }, ghN: 0, visits: 0 }; }
me.isle = defaultIsle();
const _saveDataI = saveData;
saveData = function () { const d = _saveDataI.apply(this, arguments); d.isle = me.isle; return d; };
function applyIsle(s) {
  me.isle = defaultIsle(); if (!s || typeof s !== 'object') return;
  const I2 = me.isle, n = v => Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;
  for (const k of ['sw', 'dug', 'ghN', 'visits']) I2[k] = n(s[k]);
  for (const k of ['raid', 'rw']) if (s[k] && typeof s[k] === 'object') for (const id in s[k]) if (RAIDS[id]) I2[k][id] = k === 'raid' ? String(s[k][id]).slice(0, 12) : n(s[k][id]);
  if (typeof s.chD === 'string') I2.chD = s.chD.slice(0, 12);
  if (Array.isArray(s.chO)) I2.chO = s.chO.filter(Number.isInteger).slice(0, 20);
  if (Array.isArray(s.maps)) I2.maps = s.maps.filter(m => m && Number.isFinite(m.x) && Number.isFinite(m.y) && typeof m.h === 'string').slice(0, 6).map(m => ({ x: m.x | 0, y: m.y | 0, t: clamp(m.t | 0, 1, 6), h: m.h.slice(0, 160), ox: m.ox | 0, oy: m.oy | 0 }));
  if (s.gh && typeof s.gh === 'object') I2.gh = { k: Number.isFinite(s.gh.k) ? s.gh.k : -1, n: n(s.gh.n), got: s.gh.got ? 1 : 0 };
}
const _applySaveI = applySave;
applySave = function (s) { const r = _applySaveI.apply(this, arguments); applyIsle(s && s.isle); return r; };

// ---------- Allgemein: Außen-Karten im Dungeon-System ----------
const isOut = () => scene === 'dungeon' && !!dungeon && !!dungeon.def.out;
window.wildScene = () => scene === 'world' || isOut();
const _genDungeonI = genDungeon;
genDungeon = function (def) { return def.gen ? def.gen(def) : _genDungeonI.apply(this, arguments); };
const _dayInfoI = dayInfo;
dayInfo = function () {
  if (!isOut()) return _dayInfoI.apply(this, arguments);
  if (dungeon.def.raid) return { p: .55, dk: .35, dusk: .7, label: 'Arena', night: false };
  const p = (Date.now() % DAY_MS) / DAY_MS; let dk = 0, dusk = 0, label = 'Tag';
  if (p < .5) label = 'Tag'; else if (p < .6) { const k = (p - .5) / .1; dk = .7 * k; dusk = Math.sin(k * Math.PI); label = 'Abend'; } else if (p < .9) { dk = .7; label = 'Nacht'; } else { const k = (p - .9) / .1; dk = .7 * (1 - k); dusk = Math.sin(k * Math.PI) * .8; label = 'Morgen'; }
  return { p, dk, dusk, label, night: dk > .4 };
};
const _zoneAtI = zoneAt;
zoneAt = function (x, y) {
  if (!isOut()) return _zoneAtI.apply(this, arguments);
  const d = dungeon.def; if (d.raid) return { key: 'dungeon', title: d.name, sub: 'Raid', b: 0 };
  const z = isleZone(x, y); return { key: 'b' + z, title: ISLE_Z[z][0], sub: ISLE_Z[z][1], b: ISLE_Z[z][2] };
};
const GCOL = { [G.WATER]: '#2a5a9a', [G.SAND]: '#d8c890', [G.GRASS]: '#5aa04a', [G.FLOWERS]: '#6ab05a', [G.DGRASS]: '#3a7a3a', [G.ASH]: '#5a4a48', [G.LAVA]: '#e0601a', [G.RUIN]: '#8a8a8a', [G.DIRT]: '#7a6a4a', [G.PATH]: '#b89a6a', [G.BRIDGE]: '#8a5a2b', [G.CRYPT]: '#6a6a7a', [G.SWAMP]: '#4a6a3a', [G.PLAZA]: '#a8a090' };
const _paintMapI = paintMap;
paintMap = function (g, big) {
  if (!isOut()) return _paintMapI.apply(this, arguments);
  g.imageSmoothingEnabled = false; g.fillStyle = '#0b1a2a'; g.fillRect(0, 0, MW, MH);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { if (!explored[y * MW + x]) continue; const i = y * MW + x, o = OB[i]; g.fillStyle = o && !ODECO.has(o) ? '#2a3a2a' : (GCOL[GR[i]] || '#7a6a5a'); g.fillRect(x, y, 1, 1); }
  for (const c of dungeon.chests) if (explored[c.y * MW + c.x] && !c.opened) { g.fillStyle = '#ffd23a'; g.fillRect(c.x, c.y, 1, 1); }
  for (const w of WILD) if (w.alpha || w.leg) { g.fillStyle = w.leg ? '#fff' : '#ff4a3a'; g.fillRect(Math.round(w.x) - 1, Math.round(w.y) - 1, 3, 3); }
  for (const n of (dungeon.npcs || [])) { g.fillStyle = '#7ad8ff'; g.fillRect(Math.round(n.x) - 1, Math.round(n.y) - 1, 2, 2); }
  g.fillStyle = '#ffffff'; g.fillRect(Math.round(me.x) - 2, Math.round(me.y) - 2, 4, 4); g.fillStyle = me.color; g.fillRect(Math.round(me.x) - 1, Math.round(me.y) - 1, 2, 2);
};
const _leaveDungeonI = leaveDungeon;
leaveDungeon = function () { const out = isOut(); if (out) { WILD.length = 0; RTP.length = 0; RAID = null; } const r = _leaveDungeonI.apply(this, arguments); if (out) WILD.length = 0; try { renderOnline(); } catch (e) {} return r; };
function enterOut(def) {
  WILD.length = 0; RTP.length = 0; enterDungeon(def); WILD.length = 0;
  explored.fill(0); try { renderOnline(); } catch (e) {}
}

// ---------- Sternenkrone ----------
const IW = 96, IH = 72;
const ISLE_Z = { 0: ['Sternenstrand', 'Hier legt das Boot an', BI.MEADOW], 20: ['Kristallhain', 'Wälder aus Sternkristall', BI.FOREST], 21: ['Aschefelder', 'Glut unter jedem Schritt', BI.LAIR], 22: ['Runenruinen', 'Die Wächter erwachen', BI.RUINS], 23: ['Sternenkrone-Gipfel', 'Der Himmel ist hier ganz nah', BI.MEADOW] };
const ISLE_TOP = { x: 50, y: 30 }, ISLE_DOCK = { x: 9, y: 38 };
function isleZone(x, y) {
  if (Math.hypot(x - ISLE_TOP.x, y - ISLE_TOP.y) < 6) return 23;
  if (x < 18) return 0;
  const a = Math.atan2(y - ISLE_TOP.y, x - ISLE_TOP.x);
  return a < -.4 && a > -2.6 ? 20 : a >= -.4 && a < 1.3 ? 21 : y > ISLE_TOP.y ? 22 : 20;
}
const ISLE_MOBS = { 20: [25, 22, 25], 21: [5, 26, 22], 22: [23, 26, 29] };
function genIsle(def) {
  const g = new Uint8Array(IW * IH), o = new Uint8Array(IW * IH), v = new Uint8Array(IW * IH), I = (x, y) => y * IW + x, lights = [];
  for (let y = 0; y < IH; y++) for (let x = 0; x < IW; x++) {
    const i = I(x, y), dx = (x - IW / 2) / (IW / 2), dy = (y - IH / 2) / (IH / 2), d = Math.hypot(dx, dy);
    v[i] = Math.floor(h2(x, y, 41) * 4);
    let e = .55 * noise(x, y, 12, 31) + .3 * noise(x, y, 5, 32) - d * .95 + .55;
    if (Math.hypot(x - ISLE_DOCK.x - 6, y - ISLE_DOCK.y) < 7) e = Math.max(e, .2);
    const z = isleZone(x, y);
    let gg;
    if (e < .06) gg = G.WATER; else if (e < .13) gg = G.SAND;
    else if (z === 0) gg = G.GRASS;
    else if (z === 23) gg = G.PLAZA;
    else if (z === 20) gg = h2(x, y, 5) > .85 ? G.FLOWERS : G.DGRASS;
    else if (z === 21) gg = noise(x, y, 4, 33) > .7 && d < .7 ? G.LAVA : G.ASH;
    else gg = noise(x, y, 5, 34) > .55 ? G.RUIN : G.DIRT;
    g[i] = gg;
    if (GBLOCK.has(gg) || gg === G.SAND || gg === G.PLAZA) continue;
    const r = h2(x, y, 9);
    if (z === 20 && noise(x, y, 5, 35) > .5 && r > .4) o[i] = r > .75 ? O.PINE : O.TREE;
    else if (z === 20 && r > .985) o[i] = O.OBELISK;
    else if (z === 21 && r > .955) o[i] = r > .98 ? O.DEAD : O.ROCK;
    else if (z === 22 && gg === G.RUIN && r > .88) o[i] = h2(x, y, 12) > .8 ? O.BRAZIER : O.WALL;
    else if (z === 22 && r > .96) o[i] = O.GRAVE;
    else if (z === 0 && r > .97) o[i] = O.PALM;
  }
  // Wege vom Steg zum Gipfel und in alle Gebiete
  const road2 = (x0, y0, x1, y1) => { let x = x0, y = y0; for (let k = 0; k < 400; k++) { for (const [ax, ay] of [[x, y], [x + 1, y], [x, y + 1]]) if (ax > 0 && ay > 0 && ax < IW - 1 && ay < IH - 1) { const i = I(ax, ay); g[i] = g[i] === G.WATER || g[i] === G.LAVA ? G.BRIDGE : G.PATH; o[i] = O.NONE; } if (x === x1 && y === y1) break; if (Math.abs(x1 - x) > Math.abs(y1 - y)) x += Math.sign(x1 - x); else y += Math.sign(y1 - y); } };
  road2(ISLE_DOCK.x, ISLE_DOCK.y, ISLE_TOP.x, ISLE_TOP.y); road2(ISLE_TOP.x, ISLE_TOP.y, 70, 14); road2(ISLE_TOP.x, ISLE_TOP.y, 76, 42); road2(ISLE_TOP.x, ISLE_TOP.y, 44, 58);
  for (let x = 1; x <= ISLE_DOCK.x; x++) for (const y of [ISLE_DOCK.y, ISLE_DOCK.y + 1]) { g[I(x, y)] = G.BRIDGE; o[I(x, y)] = O.NONE; }
  // Lager am Steg
  for (let y = ISLE_DOCK.y - 4; y <= ISLE_DOCK.y + 4; y++) for (let x = ISLE_DOCK.x + 1; x <= ISLE_DOCK.x + 9; x++) { const i = I(x, y); if (g[i] !== G.PATH) g[i] = G.GRASS; o[i] = O.NONE; }
  o[I(ISLE_DOCK.x + 5, ISLE_DOCK.y - 3)] = O.CAMPFIRE; o[I(ISLE_DOCK.x + 7, ISLE_DOCK.y - 4)] = O.TENT; o[I(ISLE_DOCK.x + 8, ISLE_DOCK.y - 4)] = O.TPART;
  o[I(ISLE_DOCK.x + 1, ISLE_DOCK.y - 1)] = O.PORTAL;
  lights.push({ x: ISLE_DOCK.x + 5.5, y: ISLE_DOCK.y - 2.6, r: 5, flick: true, col: '255,170,80', fire: true }, { x: ISLE_DOCK.x + 1.5, y: ISLE_DOCK.y - .7, r: 4, flick: false, col: '190,120,255' });
  // Gipfel
  o[I(ISLE_TOP.x, ISLE_TOP.y - 2)] = O.OBELISK; lights.push({ x: ISLE_TOP.x + .5, y: ISLE_TOP.y - 1.5, r: 7, flick: false, col: '200,220,255' });
  for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28; const x = Math.round(ISLE_TOP.x + Math.cos(a) * 5), y = Math.round(ISLE_TOP.y + Math.sin(a) * 4); if (g[I(x, y)] !== G.PATH) o[I(x, y)] = O.BRAZIER; lights.push({ x: x + .5, y: y + .3, r: 3, flick: true, col: '255,150,60', fire: true }); }
  for (let y = 1; y < IH - 1; y++) for (let x = 1; x < IW - 1; x++) if (g[I(x, y)] === G.LAVA && h2(x, y, 77) > .8) lights.push({ x: x + .5, y: y + .5, r: 2.5, flick: true, col: '255,110,40', fire: true });
  const ok = (x, y) => x > 0 && y > 0 && x < IW - 1 && y < IH - 1 && !GBLOCK.has(g[I(x, y)]) && ODECO.has(o[I(x, y)]) && g[I(x, y)] !== G.SAND;
  // Monster
  const sp = [];
  for (let t = 0; t < 900 && sp.length < 46; t++) { const x = rint(4, IW - 5), y = rint(4, IH - 5), z = isleZone(x, y); if (z === 0 || z === 23 || !ok(x, y) || sp.some(s => Math.hypot(s.x - x, s.y - y) < 4)) continue; sp.push({ x: x + .5, y: y + .5, t: pick(ISLE_MOBS[z]) }); }
  // Truhen
  const ch = []; let ci = 0;
  for (let t = 0; t < 600 && ch.length < 9; t++) { const x = rint(4, IW - 5), y = rint(4, IH - 5), z = isleZone(x, y); if (z === 0 || !ok(x, y) || ch.some(c => Math.hypot(c.x - x, c.y - y) < 10)) continue; ch.push({ i: 2000 + ci, x, y, tier: 4, dungeon: true, opened: me.isle.chD === today() && me.isle.chO.includes(ci), isle: ci++ }); o[I(x, y)] = O.NONE; }
  const start = { cx: ISLE_DOCK.x + 3, cy: ISLE_DOCK.y - 1, x: ISLE_DOCK.x, y: ISLE_DOCK.y - 3, w: 6, h: 6 };
  return { def, map: { w: IW, h: IH, g, o, v, lights }, rooms: [], start, boss: { cx: ISLE_TOP.x, cy: ISLE_TOP.y, x: ISLE_TOP.x - 2, y: ISLE_TOP.y - 2, w: 4, h: 4 }, spawns: sp, chests: ch, bossIdx: -1, cleared: true, npcs: [] };
}
const ISLE_NPCS = () => [
  { id: 'merle2', name: 'Kapitänin Merle', x: ISLE_DOCK.x + 2.5, y: ISLE_DOCK.y + 2.4, kind: 'boatback', look: { col: '#2a4a7a', hair: '#e8d8a0', hat: true, face: 1 }, lines: ['Zurück nach Sandhafen?', 'Pass auf dich auf da draußen.'] },
  { id: 'lyra', name: 'Sternhändlerin Lyra', x: ISLE_DOCK.x + 7.5, y: ISLE_DOCK.y + 1.4, kind: 'starshop', look: { col: '#4a3a8a', hair: '#f4f4ff', robe: true, face: -1 }, lines: ['Sternkristall, frisch vom Hain!', 'Für deine Kreaturen hab ich was.'] },
  { id: 'sela', name: 'Wächterin Sela', x: ISLE_TOP.x + 2.5, y: ISLE_TOP.y + 2.4, kind: 'raidnpc', raid: 'stern', look: { col: '#c8c8e8', hair: '#3a3a5a', hat: true, face: -1 }, lines: ['Der Wächter erwacht.', 'Bring dein bestes Team mit.'] },
];
function enterIsle() {
  if (ST.lvl < 30) { toast('Die Sternenkrone ist gefährlich. Komm ab Stufe 30 wieder.'); return; }
  closeModal();
  const t = TOWNS[0];
  enterOut({ id: 30, out: true, isle: true, name: 'Sternenkrone', sub: 'Endgame-Insel · ab Stufe 30', lvl: 30, x: t.x + 4, y: t.y + 2, theme: 'cave', mobs: [], boss: 0, tier: 4, gen: genIsle });
  worldReturn = { x: MERLE.x, y: MERLE.y + 1.2 };
  dungeon.npcs = ISLE_NPCS(); dungeon.dmgMul = 1.7;
  for (const m of DM.values()) { m.max = Math.round(m.max * 2.6); m.hp = m.max; }
  me.isle.visits++; me.x = ISLE_DOCK.x + 4.5; me.y = ISLE_DOCK.y + .5; pet.x = me.x - 1; pet.y = me.y;
  toast('Willkommen auf der Sternenkrone! Hier ist alles stärker, auch die Beute.'); addSys('Sternenkrone: Starke Monster, Alpha-Kreaturen und ein Raid auf dem Gipfel. Die Kreaturen hier gibt es nirgends sonst.');
  sfx.portal(); dirty();
}
// Kapitänin in Sandhafen
const MERLE = addNpc({ id: 'merle', name: 'Kapitänin Merle', x: TOWNS[0].x + 5.5, y: TOWNS[0].y + 3.4, kind: 'boat', look: { col: '#2a4a7a', hair: '#e8d8a0', hat: true, face: -1 }, lines: ['Die Sternenkrone wartet!', 'Das Meer ist ruhig heute.', 'Nur für erfahrene Ritter.'] });
// Insel-Leben: Respawn, Kreaturen, Alphas, Legendär
const ISLE_ALPHA = [{ sid: 'kristallhirsch', z: 20, lv: 55, x: 30, y: 16 }, { sid: 'aschewyrm', z: 21, lv: 58, x: 76, y: 30 }, { sid: 'runengolem', z: 22, lv: 62, x: 52, y: 60 }];
let isleNext = 0;
function isleTick(now) {
  if (!isOut() || !dungeon.def.isle) return;
  // Monster kommen wieder
  dungeon.spawns.forEach((s, i) => { const m = DM.get(i); if (m && m.dead) { if (!m.deadAt) m.deadAt = now; if (now - m.deadAt > 45000 && Math.hypot(s.x - me.x, s.y - me.y) > 10) { const n = newMonster(i, s, null, true); n.max = Math.round(n.max * 2.6); n.hp = n.max; DM.set(i, n); } } });
  if (!me.mon.started) return;
  // Wilde Kreaturen
  if (now > isleNext && !RAID) {
    isleNext = now + 1600;
    if (WILD.filter(w => !w.alpha && !w.leg).length < 7) for (let t = 0; t < 8; t++) {
      const a = Math.random() * 6.28, r = rnd(6, 12), x = Math.floor(me.x + Math.cos(a) * r), y = Math.floor(me.y + Math.sin(a) * r);
      if (!walkable(x, y)) continue; const z = isleZone(x, y); if (z === 0 || z === 23) continue;
      let cand = SPECIES.filter(s => s.bio && s.bio.includes(z)); if (DI.night && Math.random() < .35) cand = SPECIES.filter(s => s.ghost && s.bio);
      const sp = pick(cand); if (!sp) continue; let sid = sp.id, lv = rint(40, 52), cur = SP[sid]; while (cur.evo && lv >= cur.evo[1]) { sid = cur.evo[0]; cur = SP[sid]; }
      WILD.push({ sid, lv, x: x + .5, y: y + .5, hx: x + .5, hy: y + .5, face: Math.random() < .5 ? 1 : -1, born: now, sh: Math.random() < 1 / 150, wander: null, moving: false, cool: 0 });
      break;
    }
    for (const A of ISLE_ALPHA) {
      if (me.mon.alphaT[A.sid] === today() || WILD.some(w => w.alpha && w.sid === A.sid) || Math.hypot(A.x - me.x, A.y - me.y) > 18) continue;
      const [x, y] = isleFree(A.x, A.y); WILD.push({ sid: A.sid, lv: A.lv, x, y, hx: x, hy: y, face: -1, born: now, sh: Math.random() < 1 / 40, alpha: true, wander: null });
      addSys(`Ein Alpha-${SP[A.sid].n} (Stufe ${A.lv}) streift durch ${ISLE_Z[A.z][0]}!`);
    }
    if (DI.night && me.isle.sw > 0 && !me.mon.caught.astralon && me.mon.legT.astralon !== today() && !WILD.some(w => w.sid === 'astralon') && Math.hypot(ISLE_TOP.x - me.x, ISLE_TOP.y - me.y) < 20) {
      const [x, y] = isleFree(ISLE_TOP.x + .5, ISLE_TOP.y + .5); WILD.push({ sid: 'astralon', lv: 70, x, y, hx: x, hy: y, face: -1, born: now, sh: Math.random() < 1 / 50, leg: true, wander: null, cool: 0 });
      toast('Der Himmel leuchtet… Astralon ist auf dem Gipfel erschienen!'); addSys('Legendär: Astralon zeigt sich auf dem Sternenkrone-Gipfel!'); sfx.roar();
    }
  }
}
function isleFree(x, y) { if (walkable(x | 0, y | 0)) return [x, y]; for (let r = 1; r < 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (walkable((x | 0) + dx, (y | 0) + dy)) return [(x | 0) + dx + .5, (y | 0) + dy + .5]; return [x, y]; }
const _openChestI = openChest;
openChest = function (c) {
  const was = c.opened, r = _openChestI.apply(this, arguments);
  if (c.isle != null && !was && c.opened) {
    if (me.isle.chD !== today()) { me.isle.chD = today(); me.isle.chO = []; } me.isle.chO.push(c.isle);
    const now = performance.now(); drops.push({ k: 'i', it: (() => { const it = rollItem(6, .35); it.r = Math.max(it.r, 2); return it; })(), x: c.x + .5, y: c.y + 1.4, born: now });
    drops.push({ k: 'g', v: rint(300, 700), x: c.x + .2, y: c.y + 1.2, born: now });
    if (Math.random() < .3) giveMg(pick(['drache', 'stern', 'weisheit'])); if (Math.random() < .4) addTreasureMap('Inseltruhe');
    if (Math.random() < .35) { me.hof.seeds.sternfrucht = (me.hof.seeds.sternfrucht || 0) + 1; toast('Ein Sternfrucht-Samen lag in der Truhe!'); }
  }
  return r;
};
const _dropLootI = dropLoot;
dropLoot = function (t, x, y, elite) { const r = _dropLootI.apply(this, arguments); if (isOut() && dungeon.def.isle) { if (Math.random() < .22) drops.push({ k: 'i', it: rollItem(6, .15), x: x + rnd(-.5, .5), y: y + rnd(-.5, .5), born: performance.now() }); if (Math.random() < .5) drops.push({ k: 'g', v: rint(30, 80), x: x + rnd(-.5, .5), y, born: performance.now() }); } return r; };

// ---------- Raids ----------
const RAIDS = {
  fels: { n: 'Bergkoloss', sid: 'bergkoloss', lv: 42, mul: 4, x: CX - 34, y: CY - 14, where: 'Westruinen', ground: G.RUIN, ring: O.WALL, col: '#b08a5a' },
  flut: { n: 'Tiefenwyrm', sid: 'tiefenwyrm', lv: 48, mul: 5, x: CX + 12, y: CY + 34, where: 'Südsumpf', ground: G.SWAMP, ring: O.DEAD, col: '#3f9be8' },
  frost: { n: 'Gletscherlöwe', sid: 'gletscherlöwe', lv: 55, mul: 6, x: CX - 12, y: CY - 38, where: 'Nordwald', ground: G.DGRASS, ring: O.PINE, col: '#8ee6f2' },
  stern: { n: 'Sternenwächter', sid: 'runengolem', lv: 68, mul: 8, isle: true, where: 'Sternenkrone-Gipfel', ground: G.CRYPT, ring: O.OBELISK, col: '#5affd8' },
};
for (const k in RAIDS) { const R = RAIDS[k]; R.id = k; if (!R.isle) { const [x, y] = freeSpot(R.x, R.y); R.x = x; R.y = y; addNpc({ id: 'rs_' + k, name: `Raid-Stein: ${R.n}`, x: R.x, y: R.y, kind: 'raidstone', raid: k, look: {}, lines: ['…'] }); } }
let RAID = null;
function genArena(def) {
  const R = def.raid, AW = 34, AH = 26, g = new Uint8Array(AW * AH), o = new Uint8Array(AW * AH), v = new Uint8Array(AW * AH), I = (x, y) => y * AW + x, cx = AW / 2, cy = AH / 2 - 1, lights = [];
  for (let y = 0; y < AH; y++) for (let x = 0; x < AW; x++) {
    const i = I(x, y), d = Math.hypot((x + .5 - cx) / 1.3, y + .5 - cy); v[i] = Math.floor(h2(x, y, 51) * 4);
    g[i] = d < 9.5 ? R.ground : d < 11 ? G.DIRT : R.isle ? G.WATER : G.DGRASS;
    if (d >= 9.6 && d < 12.5 && (h2(x, y, 52) > .35 || d > 11)) o[i] = R.ring === O.OBELISK && h2(x, y, 53) > .3 ? O.ROCK : R.ring;
    else if (d >= 12.5 && !R.isle) o[i] = O.TREE;
  }
  for (let y = AH - 5; y < AH; y++) { g[I(cx | 0, y)] = G.PATH; o[I(cx | 0, y)] = O.NONE; g[I((cx | 0) + 1, y)] = G.PATH; o[I((cx | 0) + 1, y)] = O.NONE; }
  o[I(cx | 0, AH - 3)] = O.PORTAL; lights.push({ x: cx + .5, y: AH - 2.7, r: 4, flick: false, col: '190,120,255' });
  for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28, x = Math.round(cx + Math.cos(a) * 12.4), y = Math.round(cy + Math.sin(a) * 9.4); if (x > 0 && y > 0 && x < AW && y < AH - 4) { o[I(x, y)] = O.BRAZIER; lights.push({ x: x + .5, y: y + .3, r: 3.5, flick: true, col: '255,140,60', fire: true }); } }
  return { def, map: { w: AW, h: AH, g, o, v, lights }, rooms: [], start: { cx: cx | 0, cy: AH - 5, x: 0, y: 0, w: 1, h: 1 }, boss: { cx: cx | 0, cy: cy | 0, x: 0, y: 0, w: 1, h: 1 }, spawns: [], chests: [], bossIdx: -1, cleared: true, npcs: [] };
}
const raidTeam = () => me.mon.team.filter(c => c.hp > 0);
function raidTalk(R) { modalNpc = { raid: R.id }; openModal('raid'); }
function startRaid(R) {
  if (raidTeam().length < 3) { toast('Für einen Raid brauchst du mindestens 3 einsatzbereite Kreaturen im Team.'); return; }
  closeModal(); const back = isOut() ? null : { x: me.x, y: me.y + 1 };
  const fromIsle = isOut() && dungeon.def.isle;
  if (fromIsle) { WILD.length = 0; RTP.length = 0; scene = 'world'; setMap(WORLD_MAP); dungeon = null; }
  enterOut({ id: 31, out: true, raid: R, name: `Raid: ${R.n}`, sub: 'Raid', lvl: 30, x: R.x || MERLE.x, y: R.y || MERLE.y, theme: 'cave', mobs: [], boss: 0, tier: 4, gen: genArena });
  worldReturn = fromIsle ? { x: MERLE.x, y: MERLE.y + 1.2, isle: true } : back;
  me.x = dungeon.start.cx + .5; me.y = dungeon.start.cy + .5;
  const pal = monFollow(), allies = raidTeam().filter(c => c !== pal).slice(0, 2).map((c, k) => ({ c, x: me.x + (k ? 1.2 : -1.2), y: me.y + .4, face: 1, atkAt: 0, moving: false, hitAt: 0, lunge: 0 }));
  if (!pal || pal.hp <= 0) { const n = raidTeam().find(c => !allies.some(a => a.c === c)); if (n) me.mon.follow = n.u; }
  pet.x = me.x - .8; pet.y = me.y;
  const bx = dungeon.boss.cx + .5, by = dungeon.boss.cy + .5;
  const boss = { sid: R.sid, lv: R.lv, x: bx, y: by, hx: bx, hy: by, face: -1, born: performance.now(), sh: 0, alpha: true, raid: R.mul, wander: null };
  WILD.push(boss); wildMake(boss); boss.angry = true;
  RAID = { R, boss, allies, until: Date.now() + 240000, aoeAt: performance.now() + 7000, adds: 0, state: 'fight', tries: 3, start: performance.now() };
  setTimeout(() => { if (RAID && RAID.boss === boss) { boss.aggro = true; boss.target = 'me'; } }, 2500);
  toast(`Raid gegen ${R.n}! Dein ganzes Team kämpft mit. Weich den roten Kreisen aus!`); sfx.roar(); shake(8, 500);
}
const _hurtWildI = hurtWild;
hurtWild = function (w, dmg, by, opts) { if (w && w.raid && !w.down) dmg = Math.max(1, Math.round(dmg / w.raid)); if (w && w.down) return; return _hurtWildI.call(this, w, dmg, by, opts); };
const _wildDownI = wildDown;
wildDown = function (w, by) {
  if (w && w.raid) { if (w.down) return; w.down = true; w.c.hp = 1; w.aggro = false; w.frozen = 1e15; raidWon(); return; }
  if (w && (w.alpha || w.leg) && Math.random() < .5) addTreasureMap('Alpha-Beute');
  if (w && SP[w.sid] && SP[w.sid].ghost) ghostCount();
  return _wildDownI.apply(this, arguments);
};
const _caughtWildI = caughtWild;
caughtWild = function (w) {
  if (w && SP[w.sid] && SP[w.sid].ghost) ghostCount();
  const r = _caughtWildI.apply(this, arguments);
  if (w && w.raid && RAID) { RAID.state = 'done'; toast(`Unglaublich! ${SP[w.sid].n} aus dem Raid gehört jetzt zu deinem Team!`); }
  return r;
};
const _throwCrysI = throwCrys;
throwCrys = function () {
  if (RAID) { const w = RAID.boss; if (!w.down) { toast('Erst den Raid-Boss besiegen, dann kannst du ihn fangen!'); return; } if (RAID.tries <= 0) { toast('Keine Fangversuche mehr.'); return; } rtLastTarget = w; RAID.tries--; }
  return _throwCrysI.apply(this, arguments);
};
function raidWon() {
  const R = RAID.R, first = me.isle.raid[R.id] !== today(); RAID.state = 'won';
  RAID.aoe = []; teles.length = 0; for (let i = WILD.length - 1; i >= 0; i--) if (WILD[i].radd) WILD.splice(i, 1);
  effects.push({ k: 'pillar', x: RAID.boss.x, y: RAID.boss.y, t: performance.now(), col: '255,230,150' }); shake(10, 600); sfx.ach();
  me.isle.rw[R.id] = (me.isle.rw[R.id] || 0) + 1; if (R.id === 'stern') me.isle.sw++;
  if (first) {
    me.isle.raid[R.id] = today();
    const g = 1500 + R.lv * 40; me.gold += g; me.mon.cr.g += 5; me.mon.it.candy += 2; gainXp(R.lv * 120);
    for (let k = 0; k < 2; k++) { const it = rollItem(6, .3 + R.mul * .03); it.r = Math.max(it.r, 3); drops.push({ k: 'i', it, x: me.x + rnd(-1, 1), y: me.y + rnd(-1, 1), born: performance.now() }); }
    giveMg(R.mul >= 6 ? pick(['krone', 'schatten', 'drache', 'stern']) : pick(['drache', 'stern', 'weisheit']));
    addTreasureMap('Raid-Beute');
    for (const c of me.mon.team) monGainXp(c, monXpNeed(c.lv) * .5);
    toast(`Raid geschafft! +${g} Gold, 2 starke Items, Kreaturen-Ausrüstung, Schatzkarte. Jetzt kannst du ${SP[R.sid].n} fangen: 3 Versuche!`);
  } else toast(`Raid geschafft! Belohnungen gibt es einmal am Tag, aber fangen darfst du ${SP[R.sid].n} trotzdem: 3 Versuche!`);
  if (R.id === 'stern' && !me.mon.caught.astralon) addSys('Der Sternenwächter ist gefallen. Nachts zeigt sich jetzt etwas auf dem Gipfel der Sternenkrone…');
  if (evoQueue.length) setTimeout(runEvolutions, 1500);
  dirty();
}
function raidTick(now, dt) {
  const RD = RAID; if (!RD || !isOut() || !dungeon.def.raid) return;
  const b = RD.boss;
  if (RD.state === 'fight') {
    if (Date.now() > RD.until) return raidLost('Die Zeit ist um. Der Boss zieht sich zurück.');
    if (!raidTeam().length && !RD.allies.some(a => a.c.hp > 0)) return raidLost('Dein ganzes Team ist erschöpft.');
    const pct = b.c.hp / (monStats(b.c).hp * 4);
    // Flächenangriffe
    if (now > RD.aoeAt) {
      RD.aoeAt = now + (pct < .3 ? 4200 : 6500);
      const tg = [[me.x, me.y]]; for (const a of RD.allies) if (a.c.hp > 0) tg.push([a.x, a.y]); if (monFollow()) tg.push([pet.x, pet.y]);
      RD.aoe = tg.slice(0, 4).map(([x, y]) => ({ x: x + rnd(-.5, .5), y: y + rnd(-.5, .5), r: 1.9, at: now + 1500 }));
      if (pct < .5) RD.aoe.push({ x: b.x, y: b.y, r: 3.2, at: now + 1800 });
      for (const a of RD.aoe) teles.push({ x: a.x, y: a.y, r: a.r, born: now, at: a.at });
      floatText(b.x, b.y - 3, pct < .3 ? 'RASEREI!' : 'Achtung!', '#ff6a4a', true); sfx.roar();
    }
    if (RD.aoe) for (let i = RD.aoe.length - 1; i >= 0; i--) {
      const a = RD.aoe[i]; if (now < a.at) continue; RD.aoe.splice(i, 1);
      effects.push({ k: 'boom', x: a.x, y: a.y, t: now }); shake(5, 200); sfx.boom();
      if (Math.hypot(me.x - a.x, me.y - a.y) < a.r) takeDamage(Math.round(ST.maxHp * .22), 0);
      const pal = monFollow(); if (pal && pal.hp > 0 && Math.hypot(pet.x - a.x, pet.y - a.y) < a.r) { pal.hp = Math.max(0, pal.hp - Math.round(monStats(pal).hp * .3)); if (pal.hp <= 0) palFaint(pal); }
      for (const al of RD.allies) if (al.c.hp > 0 && Math.hypot(al.x - a.x, al.y - a.y) < a.r) { al.c.hp = Math.max(0, al.c.hp - Math.round(monStats(al.c).hp * .3)); al.hitAt = now; floatText(al.x, al.y - 1, 'Treffer!', '#ff9a7a'); if (al.c.hp <= 0) { toast(`${monName(al.c)} ist erschöpft!`); effects.push({ k: 'puff', x: al.x, y: al.y, t: now }); } }
    }
    for (let i = teles.length - 1; i >= 0; i--) if (now > teles[i].at + 50) teles.splice(i, 1);
    // Verstärkung
    if ((pct < .6 && RD.adds < 1) || (pct < .3 && RD.adds < 2)) {
      RD.adds++; const pool = SPECIES.filter(s => s.bio && SP[RD.R.sid].el === s.el && !s.leg);
      for (let k = 0; k < 2; k++) { const s = pick(pool.length ? pool : SPECIES.filter(s => s.bio)); const [x, y] = isleFree(b.x + (k ? 3 : -3), b.y + 1); const w = { sid: s.id, lv: RD.R.lv - 8, x, y, hx: x, hy: y, face: -1, born: now, sh: 0, radd: true, wander: null }; WILD.push(w); wildMake(w); w.aggro = true; w.target = 'pet'; }
      toast(`${RD.R.n} ruft Verstärkung!`);
    }
    // Verbündete
    for (const a of RD.allies) {
      if (a.c.hp <= 0) continue;
      const tg = WILD.filter(w => !w.down && w.c && !w.catching).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0]; if (!tg) continue;
      const mv = bestMove(a.c, SP[tg.sid].el), M2 = MOVES[mv], ranged = M2.el !== 'neutral', reach = ranged ? 3.4 : (tg.raid ? 2 : 1.1), d = Math.hypot(tg.x - a.x, tg.y - a.y);
      if (d > reach * .85) { a.moving = true; stepTo(a, tg.x + (a.x < tg.x ? -1 : 1) * reach * .6, tg.y + rnd(-.1, .1), 5.5, dt); } else { a.moving = false; a.face = tg.x > a.x ? 1 : -1; }
      if (d <= reach && now - a.atkAt > Math.max(900, 2000 - monStats(a.c).spd * 5)) {
        a.atkAt = now; a.lunge = now; const r = rtDmg(a.c, tg.c, mv);
        hurtWild(tg, r.dmg, 'pet', { crit: r.crit, eff: r.eff, col: elCol(M2.el) === '#ffffff' ? '#ffe0b0' : elCol(M2.el) });
        if (ranged) for (let k = 0; k < 4; k++) parts.push({ k: 'ember', x: tg.x + rnd(-.3, .3), y: tg.y - .4, vx: rnd(-.5, .5), vy: -rnd(.2, .8), t0: now, life: .4, seed: Math.random(), glow: .5 });
      }
    }
  } else if (RD.state === 'won' && b.down && !WILD.includes(b)) RD.state = 'done';
  else if (RD.state === 'won' && RD.tries <= 0 && !b.catching) { const i = WILD.indexOf(b); if (i >= 0) { WILD.splice(i, 1); effects.push({ k: 'pillar', x: b.x, y: b.y, t: now, col: '200,200,255' }); toast(`${SP[b.sid].n} ist entkommen. Vielleicht beim nächsten Mal!`); } RD.state = 'done'; }
}
function raidLost(txt) { RAID.state = 'lost'; RAID.aoe = []; teles.length = 0; for (let i = WILD.length - 1; i >= 0; i--) WILD.splice(i, 1); toast(`Raid verloren. ${txt}`); addSys('Heile dein Team bei Wenna und versuch es noch einmal.'); sfx.die(); dirty(); }
// Zurück nach dem Raid auf der Insel
const _leaveDungeonI2 = leaveDungeon;
leaveDungeon = function () { const wr = worldReturn, raidIsle = isOut() && dungeon.def.raid && wr && wr.isle; const r = _leaveDungeonI2.apply(this, arguments); if (raidIsle) setTimeout(() => { enterIsle(); me.x = ISLE_TOP.x + 2.5; me.y = ISLE_TOP.y + 3.5; pet.x = me.x - 1; pet.y = me.y; }, 50); return r; };
const _stepI = step;
step = function (dt, now) { const r = _stepI.apply(this, arguments); try { isleTick(now); raidTick(now, dt); } catch (e) { console.error(e); } return r; };

// ---------- Schatzkarten ----------
function landmarks() { return [...CAMPS.map(c => [c.name, c.x, c.y]), ...SHRINES.map((s, i) => [`dem Schrein im ${ZONE_NAMES[s.b]}`, s.x, s.y]), ...DUNGEONS.map(d => [`dem Eingang von ${d.name}`, d.x, d.y]), ...TOWNS.map(t => [t.name, t.x, t.y])]; }
function addTreasureMap(src) {
  if (me.isle.maps.length >= 6) { me.gold += 200; toast('Deine Kartentasche ist voll (6). Die Karte war 200 Gold wert.'); return; }
  for (let t = 0; t < 300; t++) {
    const x = rint(6, W - 7), y = rint(6, H - 7), i = y * W + x;
    if (GBLOCK.has(ground[i]) || !ODECO.has(obj[i]) || ground[i] === G.SAND || Math.hypot(x - CX, y - CY) < 16) continue;
    let best = null, bd = 1e9; for (const L of landmarks()) { const d = Math.hypot(L[1] - x, L[2] - y); if (d < bd) { bd = d; best = L; } }
    if (!best || bd > 18 || bd < 4) continue;
    const dx = x - best[1], dy = y - best[2], dir = Math.abs(dx) > Math.abs(dy) * 2 ? (dx > 0 ? 'östlich' : 'westlich') : Math.abs(dy) > Math.abs(dx) * 2 ? (dy > 0 ? 'südlich' : 'nördlich') : `${dy > 0 ? 'süd' : 'nord'}${dx > 0 ? 'östlich' : 'westlich'}`;
    const b = biome[i], steps = Math.round(bd);
    const h = `Im ${ZONE_NAMES[b]}, etwa ${steps} Schritte ${dir} von ${best[0]}. ${pick(['Unter dem X liegt das Gold.', 'Grab, wo der Boden weich ist.', 'Wer suchet, der findet.', 'Folge der Karte genau.'])}`;
    me.isle.maps.push({ x, y, t: clamp(Math.floor(ST.lvl / 5), 1, 6), h, ox: rint(-6, 6), oy: rint(-5, 5) });
    toast(`Schatzkarte gefunden (${src})! Schau sie dir in der Tasche an.`); addSys(`Neue Schatzkarte: ${h}`); sfx.chest(); dirty(); return;
  }
}
window.addTreasureMap = addTreasureMap;
function digAt(k) {
  const m = me.isle.maps[k]; if (!m) return; me.isle.maps.splice(k, 1); me.isle.dug++;
  const now = performance.now(), x = m.x + .5, y = m.y + .5;
  effects.push({ k: 'sparkle', x, y, t: now }); effects.push({ k: 'pillar', x, y, t: now, col: '255,220,120' }); sfx.chest(); shake(3, 200);
  for (let i = 0; i < 6; i++) drops.push({ k: 'g', v: rint(40, 90) * m.t, x: x + rnd(-1, 1), y: y + rnd(-1, 1), born: now });
  const it = rollItem(Math.min(6, m.t + 1), .25); it.r = Math.max(it.r, 2); drops.push({ k: 'i', it, x, y: y + .4, born: now });
  const r = Math.random(); let extra = '';
  if (r < .25) { giveMg(pick(['kraft', 'panzer', 'wind', 'leben', 'weisheit', 'drache', 'stern'])); extra = ' und Kreaturen-Ausrüstung'; }
  else if (r < .45) { me.hof.seeds.sternfrucht = (me.hof.seeds.sternfrucht || 0) + 2; extra = ' und 2 Sternfrucht-Samen'; }
  else if (r < .6) { me.mon.cr.m++; extra = ' und einen Meisterkristall'; }
  else { me.mon.cr.g += 3; extra = ' und 3 Große Bannkristalle'; }
  toast(`Schatz ausgegraben! Gold, ein Item${extra}!`); dirty();
}
function mapCanvas(m) {
  const c = document.createElement('canvas'), R = 13; c.width = 2 * R + 1; c.height = 2 * R + 1; c.className = 'tmap-cv';
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(mmBase, m.x + m.ox - R, m.y + m.oy - R, 2 * R + 1, 2 * R + 1, 0, 0, 2 * R + 1, 2 * R + 1);
  g.fillStyle = 'rgba(210,180,120,.45)'; g.fillRect(0, 0, c.width, c.height);
  const X = R - m.ox, Y = R - m.oy; g.fillStyle = '#c8201a'; for (let k = -2; k <= 2; k++) { g.fillRect(X + k, Y + k, 1, 1); g.fillRect(X + k, Y - k, 1, 1); }
  return c;
}

// ---------- Nacht-Jagd ----------
const nightKey = () => Math.floor(Date.now() / DAY_MS);
function ghostCount() {
  const G2 = me.isle.gh; if (G2.k !== nightKey()) { me.isle.gh = { k: nightKey(), n: 0, got: 0 }; } me.isle.gh.n++; me.isle.ghN++;
  if (me.isle.gh.n === 5 && DI.night) toast('Jagd erfüllt! Geisterjäger Corvin wartet im Dorf auf dich.');
}
const CORVIN = { id: 'corvin', name: 'Geisterjäger Corvin', x: CX + 8.5, y: CY + 9.6, kind: 'ghosthunt', look: { col: '#2a3a3a', hair: '#e8e8e8', hat: true, beard: true, face: -1 }, lines: ['Die Geister sind los…', 'Fünf Geister heute Nacht!', 'Hast du die Laterne gesehen?'] };
const SPUK = { sid: 'nachtmahr', x: CX - 36, y: CY + 6, lv: 50, area: 'die Westruinen (nur nachts)' };
{ const [x, y] = freeSpot(SPUK.x, SPUK.y); SPUK.x = x; SPUK.y = y; }
setInterval(() => {
  const i = NPCS.indexOf(CORVIN);
  if (DI.night && i < 0) { const [x, y] = freeSpot(CORVIN.x, CORVIN.y); CORVIN.x = x; CORVIN.y = y; NPCS.push(CORVIN); if (me.mon && me.mon.started && scene === 'world') addSys('Die Nacht-Jagd beginnt! Geister-Kreaturen streifen umher. Geisterjäger Corvin steht im Dorf.'); }
  else if (!DI.night && i >= 0) NPCS.splice(i, 1);
  const ai = ALPHAS.indexOf(SPUK); if (DI.night && ai < 0) ALPHAS.push(SPUK); else if (!DI.night && ai >= 0) { ALPHAS.splice(ai, 1); for (let k = WILD.length - 1; k >= 0; k--) if (WILD[k].alpha && WILD[k].sid === 'nachtmahr' && scene === 'world') WILD.splice(k, 1); }
}, 2000);
// Nachts mehr Geister
const _spawnWildI = spawnWild;
spawnWild = function () {
  if (scene === 'world' && DI.night && me.mon.started && Math.random() < .4 && WILD.length < 7) {
    for (let t = 0; t < 6; t++) { const a = Math.random() * 6.28, r = rnd(6, 12), x = Math.floor(me.x + Math.cos(a) * r), y = Math.floor(me.y + Math.sin(a) * r); if (!walkable(x, y) || inSafe(x + .5, y + .5)) continue;
      const b = biome[y * W + x], cand = SPECIES.filter(s => s.ghost && s.bio && (s.bio.includes(b) || Math.random() < .3)); if (!cand.length) continue; const sp = pick(cand);
      let sid = sp.id, lv = areaLevel(x, y) + 2, cur = SP[sid]; while (cur.evo && lv >= cur.evo[1] + 2 && Math.random() < .4) { sid = cur.evo[0]; cur = SP[sid]; }
      WILD.push({ sid, lv, x: x + .5, y: y + .5, hx: x + .5, hy: y + .5, face: 1, born: performance.now(), sh: Math.random() < 1 / 120, wander: null, moving: false, cool: 0 }); return; }
  }
  return _spawnWildI.apply(this, arguments);
};
const _drawMonSpriteI = drawMonSprite;
drawMonSprite = function (sid, sh, X, Y, z, face, now, opt = {}) {
  if (RAID && RAID.boss && sid === RAID.boss.sid && opt.scale === 2.4 && isOut()) opt = { ...opt, scale: 3.4 };
  if (SP[sid] && SP[sid].ghost) { const o = { ...opt }; o.alpha = (o.alpha != null ? o.alpha : 1) * (.55 + .2 * Math.sin(now / 260 + (o.seed || 0))); const r = _drawMonSpriteI.call(this, sid, sh, X, Y - 4 * z + Math.sin(now / 400) * 2 * z, z, face, now, o); ctx.save(); ctx.globalAlpha = .18 + .08 * Math.sin(now / 300); ell(ctx, X, Y - 10 * z, 14 * z * (o.scale || 1.35) / 1.35, 12 * z * (o.scale || 1.35) / 1.35, '#b8a8ff'); ctx.restore(); return r; }
  return _drawMonSpriteI.apply(this, arguments);
};

// ---------- NPCs, Interaktion, Fenster ----------
const _drawNpcI = drawNpc;
drawNpc = function (n, X, Y, z, now) {
  if (n.kind === 'raidstone') {
    const R = RAIDS[n.raid], done = me.isle.raid[R.id] === today();
    ell(ctx, X, Y, 16 * z, 5 * z, 'rgba(0,0,0,.3)'); ctx.save(); ctx.globalAlpha = done ? .2 : .35 + .15 * Math.sin(now / 300); ell(ctx, X, Y, 22 * z, 8 * z, R.col); ctx.restore();
    ctx.fillStyle = '#4a4458'; ctx.beginPath(); ctx.moveTo(X - 10 * z, Y); ctx.lineTo(X - 7 * z, Y - 40 * z); ctx.lineTo(X, Y - 48 * z); ctx.lineTo(X + 7 * z, Y - 40 * z); ctx.lineTo(X + 10 * z, Y); ctx.fill();
    ctx.fillStyle = '#5a546a'; ctx.fillRect(X - 6 * z, Y - 40 * z, 5 * z, 38 * z);
    ctx.fillStyle = done ? '#6a6a7a' : R.col; ctx.globalAlpha = .6 + .4 * Math.sin(now / 250); ctx.fillRect(X - 2 * z, Y - 34 * z, 4 * z, 4 * z); ctx.fillRect(X - 3 * z, Y - 24 * z, 6 * z, 2 * z); ctx.fillRect(X - 1 * z, Y - 18 * z, 2 * z, 6 * z); ctx.globalAlpha = 1;
    return;
  }
  if (['boat', 'boatback', 'starshop', 'raidnpc', 'ghosthunt'].includes(n.kind)) {
    if (n.kind === 'ghosthunt') { ctx.save(); ctx.globalAlpha = .3 + .1 * Math.sin(now / 300); ell(ctx, X, Y, 16 * z, 5 * z, '#7affc8'); ctx.restore(); }
    drawPeasant(X, Y, z, n.look, now);
    if (n.kind === 'ghosthunt') { ctx.fillStyle = '#ffd86a'; ctx.globalAlpha = .7 + .3 * Math.sin(now / 200); ctx.fillRect(X + 10 * z, Y - 24 * z, 5 * z, 6 * z); ctx.globalAlpha = 1; }
    if (n.kind === 'boat' && ST.lvl >= 30) { const bb = Math.sin(now / 200) * 3 * z; ctx.font = `700 ${20 * z}px "Pixelify Sans", monospace`; ctx.textAlign = 'center'; ctx.fillStyle = '#7ad8ff'; ctx.fillText('!', X, Y - 76 * z + bb); }
    return;
  }
  return _drawNpcI.apply(this, arguments);
};
const _extraEntsI = window.extraEnts;
window.extraEnts = function (list, x0, y0, x1, y1, world) {
  _extraEntsI && _extraEntsI.apply(this, arguments);
  const now = performance.now();
  if (isOut() && dungeon.npcs) for (const n of dungeon.npcs) if (n.x > x0 - 2 && n.x < x1 + 2 && n.y > y0 - 2 && n.y < y1 + 3) list.push({ y: n.y, k: 'n', n });
  if (RAID && isOut() && dungeon.def.raid) for (const a of RAID.allies) list.push({ y: a.y, k: 'x', draw: (s, cam, z, nw) => {
    const X = a.x * s - cam.cx, Y = a.y * s - cam.cy, lk = nw - a.lunge < 250 ? Math.sin((nw - a.lunge) / 250 * Math.PI) * 7 * z * a.face : 0, mx = monStats(a.c).hp;
    const top = drawMonSprite(a.c.s, a.c.sh, X, Y, z, a.face, nw, { moving: a.moving, alpha: a.c.hp > 0 ? 1 : .35, ox: lk, flash: nw - a.hitAt < 200 ? .8 : 0 });
    return { X, Y: top - 4 * z + 62 * z, label: `${monName(a.c)}  ${a.c.lv}`, npc: true, hp: Math.round(a.c.hp / mx * 100), z };
  } });
  if (world && me.isle.maps.length) for (const m of me.isle.maps) if (Math.hypot(m.x + .5 - me.x, m.y + .5 - me.y) < 4) list.push({ y: m.y + .2, k: 'x', draw: (s, cam, z, nw) => { const X = (m.x + .5) * s - cam.cx, Y = (m.y + .5) * s - cam.cy; ctx.save(); ctx.globalAlpha = .4 + .3 * Math.sin(nw / 200); ctx.fillStyle = '#ffe27a'; for (let k = 0; k < 3; k++) { const a = nw / 500 + k * 2.1; ctx.fillRect(X + Math.cos(a) * 8 * z, Y - 4 * z + Math.sin(a) * 3 * z, 2 * z, 2 * z); } ctx.fillStyle = 'rgba(90,60,30,.5)'; ctx.fillRect(X - 6 * z, Y - 2 * z, 12 * z, 4 * z); ctx.restore(); return null; } });
};
const _interactablesI = interactables;
interactables = function () {
  const out = _interactablesI.apply(this, arguments);
  const L = { raidstone: 'Raid starten', boat: 'Zur Sternenkrone', boatback: 'Zurück nach Sandhafen', starshop: 'Handeln', raidnpc: 'Raid starten', ghosthunt: 'Nacht-Jagd' };
  for (const it of out) if (L[it.kind]) it.label = L[it.kind];
  if (isOut()) {
    for (const it of out) if (it.kind === 'exit') it.label = dungeon.def.raid ? 'Arena verlassen' : 'Zurück nach Sandhafen';
    for (const n of dungeon.npcs || []) out.push({ kind: n.kind, ref: n, x: n.x, y: n.y, label: L[n.kind] });
  }
  if (scene === 'world') me.isle.maps.forEach((m, k) => { if (Math.hypot(m.x + .5 - me.x, m.y + .5 - me.y) < 1.6) out.push({ kind: 'dig', ref: k, x: m.x + .5, y: m.y + .5, label: 'Hier graben!' }); });
  return out;
};
const _doInteractI = doInteract;
doInteract = function (it) {
  if (it && !me.dead) {
    if (it.kind === 'raidstone' || it.kind === 'raidnpc') { if (!me.mon.started) { toast('Ohne Kreaturen kannst du keinen Raid bestreiten.'); return; } return raidTalk(RAIDS[it.ref.raid]); }
    if (it.kind === 'boat') { modalNpc = it.ref; return openModal('boat'); }
    if (it.kind === 'boatback') return leaveDungeon();
    if (it.kind === 'starshop') { modalNpc = it.ref; return openModal('starshop'); }
    if (it.kind === 'ghosthunt') { modalNpc = it.ref; return openModal('ghost'); }
    if (it.kind === 'dig') return digAt(it.ref);
  }
  return _doInteractI.apply(this, arguments);
};
const I_MODALS = ['raid', 'boat', 'starshop', 'ghost', 'tmaps'];
const _renderModalI = renderModal;
renderModal = function () {
  if (!I_MODALS.includes(modal)) return _renderModalI.apply(this, arguments);
  if (modal === 'raid') {
    const R = RAIDS[modalNpc.raid], body = modalFrame(`Raid: ${R.n}`), done = me.isle.raid[R.id] === today();
    body.append(monCanvas(R.sid, 0, 5));
    body.append(el('p', null, `Ein riesiger ${SP[R.sid].n} (Stufe ${R.lv}) wartet in der Arena. Dein ganzes Team kämpft gleichzeitig: dein Begleiter und zwei weitere Kreaturen. Weich den roten Kreisen aus! Du hast 4 Minuten.`));
    body.append(el('p', 'muted', `Element: ${ELEM[SP[R.sid].el].name}. Nimm Kreaturen mit, die stark dagegen sind. Nach dem Sieg hast du 3 Fangversuche.`));
    body.append(el('p', done ? 'muted' : 'up', done ? 'Heute schon geschafft: Belohnungen gibt es morgen wieder. Fangen kannst du trotzdem.' : 'Belohnung: viel Gold, 2 starke Items, Kreaturen-Ausrüstung, Schatzkarte, Bonbons.'));
    const ok = raidTeam().length >= 3, b = el('button', 'btn gold', ok ? 'Raid starten' : 'Mindestens 3 fitte Kreaturen nötig'); b.disabled = !ok; b.addEventListener('click', () => startRaid(R)); body.append(b);
    if (me.isle.rw[R.id]) body.append(el('small', 'muted', `Schon ${me.isle.rw[R.id]}× besiegt.`));
  } else if (modal === 'boat') {
    const body = modalFrame('Kapitänin Merle');
    body.append(el('p', null, '„Siehst du die Insel am Horizont? Die Sternenkrone. Dort leben Kreaturen, die es sonst nirgends gibt, und die Monster sind stärker als alles hier. Nur was für erfahrene Ritter!"'));
    body.append(el('p', 'muted', 'Ab Stufe 30. Auf der Insel: 3 Gebiete, Alpha-Kreaturen, Truhen mit Stufe-7-Beute, ein Raid auf dem Gipfel und eine Legende.'));
    const b = el('button', 'btn gold', ST.lvl >= 30 ? 'Ablegen!' : `Erst ab Stufe 30 (du: ${ST.lvl})`); b.disabled = ST.lvl < 30; b.addEventListener('click', enterIsle); body.append(b);
  } else if (modal === 'starshop') {
    const body = modalFrame('Sternhändlerin Lyra'), grid = el('div', 'shop-grid');
    body.append(el('p', 'muted', '„Sternkristall, frisch vom Hain! Und für deine Kreaturen hab ich auch was."'));
    const offers = [
      ['Großer Bannkristall ×5', 'Für die starken Kreaturen hier.', 600, () => me.mon.cr.g += 5], ['Meisterkristall', 'Fängt alles.', 4500, () => me.mon.cr.m++],
      ['Kräutertrank ×5', 'Heilt deine Kreaturen.', 140, () => me.mon.it.heal += 5], ['Sternenamulett', 'Kreaturen-Ausrüstung: +20 % Leben, +10 % Abwehr und Angriff.', 5500, () => giveMg('stern')],
      ['Sternfrucht-Samen', 'Für deinen Glimmerhof.', 700, () => { me.hof.seeds.sternfrucht = (me.hof.seeds.sternfrucht || 0) + 1; }], ['Heiltrank ×10', 'Für dich.', 220, () => { me.potions = Math.min(99, me.potions + 10); }],
    ];
    for (const [n, d, p, fn] of offers) { const b = el('button', 'shop-item'); b.append(el('b', null, n), el('small', 'muted', d), el('span', null, p + ' Gold')); b.disabled = me.gold < p; b.addEventListener('click', () => { if (me.gold < p) return; me.gold -= p; fn(); sfx.coin(); renderModal(); dirty(); }); grid.append(b); }
    body.append(grid);
  } else if (modal === 'ghost') {
    const body = modalFrame('Geisterjäger Corvin'); const G2 = me.isle.gh.k === nightKey() ? me.isle.gh : { n: 0, got: 0 };
    body.append(el('p', null, '„Nachts kommen sie raus. Spuklinge, Laternixe, Schemen … Besiege oder fange fünf Geister in dieser Nacht, dann gibt es eine Belohnung. Und in den Westruinen soll ein Alpha-Nachtmahr spuken."'));
    body.append(el('p', null, `Diese Nacht: ${Math.min(5, G2.n)} / 5 Geister`), progressBar(Math.min(1, G2.n / 5)));
    if (G2.n >= 5 && !G2.got) { const b = el('button', 'btn gold', 'Belohnung abholen'); b.addEventListener('click', () => { me.isle.gh.got = 1; me.gold += 800; me.mon.cr.g += 3; if (Math.random() < .35) giveMg('schatten'); else me.mon.it.candy++; toast('Corvin: „Gute Jagd!" +800 Gold, 3 Große Bannkristalle und mehr.'); sfx.ach(); renderModal(); dirty(); }); body.append(b); }
    else if (G2.got) body.append(el('p', 'up', '✔ Diese Nacht erledigt. Komm in der nächsten wieder.'));
    body.append(el('small', 'muted', `Insgesamt ${me.isle.ghN} Geister gejagt.`));
  } else if (modal === 'tmaps') {
    const body = modalFrame('Schatzkarten');
    if (!me.isle.maps.length) body.append(el('p', 'muted', 'Keine Schatzkarten. Du findest sie in Flaschenposten beim Angeln, bei Alphas, in Raids, Inseltruhen und beim Schattenhändler.'));
    me.isle.maps.forEach((m, k) => { const c = el('div', 'card tmap'); c.append(mapCanvas(m)); const t = el('div'); t.append(el('b', null, `Schatzkarte ${k + 1}`), el('p', null, m.h), el('small', 'muted', 'Geh hin und tippe auf „Hier graben!", wenn du genau auf dem X stehst.')); c.append(t); body.append(c); });
    body.append(el('small', 'muted', `Schon ${me.isle.dug} Schätze ausgegraben.`));
  }
};
// Schatzkarten in der Tasche
const _renderSheetI = renderSheet;
renderSheet = function () {
  const r = _renderSheetI.apply(this, arguments);
  const body = $('sheet') && $('sheet').querySelector('.panel-body');
  if (body && sheet === 'bag' && me.isle.maps.length) { const b = el('button', 'btn small' + (me.isle.maps.length ? ' gold' : ''), `Schatzkarten (${me.isle.maps.length})`); b.addEventListener('click', () => { closeSheet(); openModal('tmaps'); }); body.append(b); }
  return r;
};
// Raid-Anzeige
(function () {
  const b = document.createElement('div'); b.className = 'rt-banner raid'; b.hidden = true; $('game').append(b);
  setInterval(() => {
    let t = '';
    if (RAID && isOut() && dungeon.def.raid) {
      const R = RAID, bo = R.boss, pct = bo.c ? Math.max(0, Math.round(bo.c.hp / (monStats(bo.c).hp * 4) * 100)) : 0;
      if (R.state === 'fight') t = `${R.R.n}: ${pct} % · ${Math.max(0, Math.ceil((R.until - Date.now()) / 1000))} s · Team ${raidTeam().length + R.allies.filter(a => a.c.hp > 0 && !me.mon.team.includes(a.c)).length}`;
      else if (R.state === 'won') t = `Besiegt! Fangversuche: ${R.tries}`;
      else if (R.state === 'lost') t = 'Raid verloren · Arena verlassen';
      else t = 'Raid vorbei · Arena verlassen';
    }
    b.hidden = !t; b.textContent = t;
  }, 300);
})();
if (typeof ACH !== 'undefined') ACH.push(
  { id: 'isle1', name: 'Neue Ufer', desc: 'Betritt die Sternenkrone.', ok: () => me.isle.visits >= 1, gold: 500 },
  { id: 'raid1', name: 'Raid-Held', desc: 'Schaffe einen Raid.', ok: () => Object.values(me.isle.rw).some(v => v > 0), gold: 1000 },
  { id: 'raid4', name: 'Bezwinger der Vier', desc: 'Schaffe alle vier Raids.', ok: () => Object.keys(RAIDS).every(k => me.isle.rw[k] > 0), gold: 5000 },
  { id: 'dig5', name: 'Schatzsucher', desc: 'Grabe 5 Schätze aus.', ok: () => me.isle.dug >= 5, gold: 800 },
  { id: 'ghost20', name: 'Geisterjäger', desc: 'Jage 20 Geister.', ok: () => me.isle.ghN >= 20, gold: 900 },
);
if (typeof TITLES !== 'undefined') TITLES.push(['raid', 'Raid-Legende', () => Object.keys(RAIDS).every(k => me.isle.rw[k] > 0)], ['geist', 'Geisterjäger', () => me.isle.ghN >= 20], ['stern', 'Sternenwanderer', () => me.isle.visits >= 1], ['schatz2', 'Schatzgräber', () => me.isle.dug >= 10]);
if (typeof BOT_CHAT !== 'undefined') BOT_CHAT.push('Raid Gletscherlöwe mit Glut-Team easy', 'wer hat Astralon schon??', 'Sternenkrone Truhen droppen Stufe 7', 'nachts so viele Spuklinge lol', 'hab ne Schatzkarte, wo ist der Schrein im Nordwald', 'Bergkoloss Raid erste Phase ist chill');
try { const sv = local.get('save'); if (sv) applyIsle(sv.isle); } catch (e) {}
const _renderOnlineI = renderOnline;
renderOnline = function () { const r = _renderOnlineI.apply(this, arguments); if (isOut()) $('online').textContent = dungeon.def.raid ? 'Raid' : 'Sternenkrone'; return r; };
