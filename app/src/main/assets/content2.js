'use strict';
// ================= Inhalts-Ausbau (v1.0.10): Logik, Rätsel, Bosse, Nebenaufträge, Geschichte, Grafik =================

// ---------- Materialien, Rezepte, Abgrund ----------
Object.assign(MATS, {
  muenze: ['Räubermünze', '#d9b44a'], frost: ['Frostsplitter', '#bfeaff'], echse: ['Echsenschuppe', '#5aa070'], arkan: ['Arkanstaub', '#b58af0'],
  binde: ['Mumienbinde', '#e8dcc0'], ekto: ['Geisterschleim', '#9fe0b0'], schatten: ['Schattenessenz', '#5a4a7a'],
});
Object.assign(MAT_OF, { 16: 'muenze', 17: 'muenze', 18: 'muenze', 19: 'frost', 20: 'frost', 21: 'frost', 22: 'echse', 23: 'echse', 24: 'echse', 25: 'arkan', 26: 'schatten', 27: 'arkan', 28: 'binde', 29: 'ekto' });
RECIPES.push(
  { id: 'mpot3', name: '3 Manatränke', desc: 'Aus Geisterschleim destilliert.', need: { ekto: 3 }, gold: 30, make: () => { me.mpots = Math.min(99, (me.mpots || 0) + 3); return '3 Manatränke'; } },
  { id: 'raeuber', name: 'Räuberkluft', desc: 'Handschuhe oder Schuhe deiner Stufe, mindestens Selten.', need: { muenze: 6, fell: 2 }, gold: 120, make: () => craftItem(Math.random() < .5 ? 'g' : 'f', 0, 1) },
  { id: 'frostklinge', name: 'Frostklinge', desc: 'Eine Waffe eine Stufe über deiner, mindestens Episch.', need: { frost: 6, kristall: 1 }, gold: 500, make: () => craftItem('w', 1, 2) },
  { id: 'schuppen', name: 'Echsenschuppen-Panzer', desc: 'Brust oder Beine eine Stufe über deiner, mindestens Episch.', need: { echse: 6, ork: 2 }, gold: 600, make: () => craftItem(Math.random() < .5 ? 'a' : 'l', 1, 2) },
  { id: 'mumie', name: 'Bandagierte Handschuhe', desc: 'Handschuhe eine Stufe über deiner, mindestens Episch.', need: { binde: 6, knochen: 3 }, gold: 450, make: () => craftItem('g', 1, 2) },
  { id: 'geist', name: 'Geistermantel', desc: 'Ein Umhang eine Stufe über deiner, mindestens Episch.', need: { ekto: 5, seide: 3 }, gold: 450, make: () => craftItem('c', 1, 2) },
  { id: 'arkanring', name: 'Arkaner Ring', desc: 'Ring oder Amulett eine Stufe über deiner, mindestens Legendär.', need: { arkan: 6, kristall: 2, schatten: 2 }, gold: 1500, make: () => craftItem(Math.random() < .5 ? 'r' : 'n', 1, 3) },
  { id: 'schattenhelm', name: 'Schattenhelm', desc: 'Ein Helm der Stufe 7, mindestens Legendär.', need: { schatten: 5, arkan: 4, schuppe: 1 }, gold: 2500, make: () => craftItem('h', 'fix6', 3, .2) },
);
if (typeof ABYSS_MOBS !== 'undefined') { ABYSS_MOBS.push([16, 17, 19], [22, 28, 29], [25, 26, 23]); ABYSS_BOSS.push(18, 21, 24, 27); }

// ---------- Hauptaufträge von Hauptmann Brann (werden an die Liste angehängt) ----------
QUESTS.push(
  { t: 16, n: 8, title: 'Wegelagerer', text: 'Besiege 8 Räuber rund um die Räuberfestung westlich des Dorfes.', xp: 600, gold: 160 },
  { t: 18, n: 1, title: 'Der Hauptmann der Räuber', text: 'Besiege Räuberhauptmann Krähe in der Räuberfestung.', xp: 900, gold: 260 },
  { t: 28, n: 8, title: 'Fluch der Wüste', text: 'Besiege 8 Wüstenmumien in der äußeren Ostwüste.', xp: 900, gold: 220 },
  { t: 19, n: 10, title: 'Eiskalter Hauch', text: 'Besiege 10 Frostwichte in der Frostgrotte im hohen Norden.', xp: 1200, gold: 300 },
  { t: 29, n: 8, title: 'Lichter im Moor', text: 'Besiege 8 Moorgeister im tiefen Südsumpf.', xp: 1200, gold: 300 },
  { t: 22, n: 10, title: 'Schuppen und Speere', text: 'Besiege 10 Echsenkrieger im Sumpf oder im Versunkenen Tempel.', xp: 1600, gold: 380 },
  { t: 26, n: 10, title: 'Schatten in den Ruinen', text: 'Besiege 10 Schattenwesen in den äußeren Westruinen.', xp: 2000, gold: 450 },
  { t: 25, n: 10, title: 'Rüstungen ohne Ritter', text: 'Besiege 10 Arkane Rüstungen im Sternenturm.', xp: 2600, gold: 600 },
  { t: 27, n: 1, title: 'Der Erzmagier', text: 'Besiege Erzmagier Vandor auf der Spitze des Sternenturms.', xp: 4000, gold: 1000 },
);

// ---------- Einzigartige Beute ----------
const UNIQUE_OF = { 18: 'kraehe', 21: 'ysra', 24: 'ssaroth', 27: 'vandor' };
const UQ_BIT = { kraehe: 1, ysra: 2, ssaroth: 4, vandor: 8, runa: 16, liora: 32, brakk: 64, elva: 128 };
function makeUnique(key) {
  const u = UNIQUES[key], t = clamp(Math.floor(ST.lvl / 4) + 1, 1, 6);
  return { s: u.s, t, r: 3, q: .95, u: key };
}
function giveUnique(key) {
  const it = makeUnique(key);
  if (me.inv.length < INV_MAX) { me.inv.push(it); newLoot = true; }
  else drops.push({ k: 'i', it, x: me.x + .4, y: me.y + .3, born: performance.now() });
  me.uq |= UQ_BIT[key] || 0; me.stats.legend++;
  return UNIQUES[key].name;
}

// ---------- Dungeon-Themen und Rätsel ----------
Object.assign(THEMES, { fort: [G.DIRT, G.CWALL], frost: [G.CRYPT, G.KWALL], temple: [G.RUIN, G.KWALL], tower: [G.PLAZA, G.KWALL] });
const THEME_TINT = { frost: 'rgba(150,215,255,.16)', temple: 'rgba(70,170,100,.13)', tower: 'rgba(130,90,255,.13)', fort: 'rgba(255,170,90,.07)' };
const RUNE_SYM = ['◆', '▲', '●', '✦'], RUNE_COL = ['#7fd8ff', '#ffd23a', '#ff7a9a', '#b58aff'];
const _genDungeonC = genDungeon;
genDungeon = function (def) {
  const d = _genDungeonC.apply(this, arguments);
  if (!def.puzzle) return d;
  const I = (x, y) => y * DW + x, rooms = d.rooms.filter(r => r !== d.start && r !== d.boss).sort(() => Math.random() - .5);
  const spot = r => { for (let t = 0; t < 40; t++) { const x = rint(r.x + 1, r.x + r.w - 2), y = rint(r.y + 1, r.y + r.h - 2); if (d.map.o[I(x, y)] === O.NONE && !d.spawns.some(s => Math.abs(s.x - x - .5) < 1 && Math.abs(s.y - y - .5) < 1)) return [x, y]; } return [r.cx, r.cy]; };
  const room = k => rooms[k % rooms.length];
  d.puz = []; d.sealed = true; d.pk = def.puzzle;
  if (def.puzzle === 'cages') {
    for (let k = 0; k < 3; k++) { const [x, y] = spot(room(k)); d.map.o[I(x, y)] = O.NONE; d.puz.push({ k: 'cage', x, y, done: false, who: ['Bauer Gerd', 'Händlerin Sina', 'Knappe Timo'][k] }); }
  } else if (def.puzzle === 'runes') {
    const order = [0, 1, 2, 3].sort(() => Math.random() - .5); d.order = order; d.step = 0;
    for (let k = 0; k < 4; k++) { const [x, y] = spot(room(k)); d.puz.push({ k: 'rune', x, y, sym: k, done: false }); }
    d.puz.push({ k: 'tablet', x: d.start.cx + 2, y: d.start.cy - 1 });
  } else if (def.puzzle === 'levers') {
    d.lamps = [true, true, true, true];
    for (let n = 0, p = rint(1, 3); n < 2 || d.lamps.every(Boolean); n++) { const i = (p + n * 2 + rint(0, 3)) % 4; d.lamps[i] = !d.lamps[i]; d.lamps[(i + 1) % 4] = !d.lamps[(i + 1) % 4]; }
    for (let k = 0; k < 4; k++) { const [x, y] = spot(room(k)); d.puz.push({ k: 'lever', x, y, i: k, on: false }); }
    d.puz.push({ k: 'panel', x: d.boss.cx, y: d.boss.y + 1 });
  } else if (def.puzzle === 'crystals') {
    d.crystals = 0; d.puz.push({ k: 'altar', x: d.start.cx - 2, y: d.start.cy - 1 });
    const cand = d.spawns.map((s, i) => i).filter(i => i !== d.bossIdx).sort(() => Math.random() - .5).slice(0, 3);
    d.carriers = new Set(cand);
  }
  for (const p of d.puz) if (p.k !== 'panel' && inB(p.x, p.y)) d.map.o[I(p.x, p.y)] = O.NONE;
  return d;
};
const _enterDungeonC = enterDungeon;
enterDungeon = function (def) {
  const r = _enterDungeonC.apply(this, arguments);
  if (dungeon && dungeon.sealed) {
    const b = DM.get(dungeon.bossIdx); if (b) b.sealed = true;
    if (dungeon.carriers) for (const i of dungeon.carriers) { const m = DM.get(i); if (m) { m.elite = true; m.max = MT[m.t].hp * 3; m.hp = m.max; m.carrier = true; } }
    const hint = { cages: 'Ein magisches Siegel schützt den Hauptmann. Befreie die drei Gefangenen, dann öffnen sie das Tor!', runes: 'Ein Eissiegel umgibt die Königin. Lies die Steintafel am Eingang und aktiviere die Runen in der richtigen Reihenfolge.',
      levers: 'Ein Schlangensiegel schützt den Priester. Bringe mit den vier Hebeln alle Lampen vor seiner Kammer zum Leuchten.', crystals: 'Ein Sternensiegel schützt Vandor. Drei Wächter mit leuchtenden Kristallen streifen umher. Bring ihre Kristalle zum Altar am Eingang.' }[dungeon.pk];
    const hint2 = dungeon.def.id >= 8 ? { runes: 'Ein Siegel aus ewigem Eis schützt den Gletscherkönig. Lies die Steintafel am Eingang und aktiviere die Runen in der richtigen Reihenfolge.', levers: 'Ein Götzensiegel schützt die Hohepriesterin. Bringe mit den vier Hebeln alle Lampen vor ihrer Kammer zum Leuchten.', crystals: 'Ein Prismensiegel schützt den Fürsten. Drei Wächter mit leuchtenden Kristallen streifen umher. Bring ihre Kristalle zum Altar am Eingang.' }[dungeon.pk] : null;
    const hint3 = dungeon.def.id >= 11 ? { runes: 'Ein Wurzelsiegel schützt Ysera. Lies die Steintafel am Eingang und aktiviere die Runen in der richtigen Reihenfolge.', cages: 'Ein Nebelsiegel schützt Abt Mortan. Befreie die drei Gefangenen, dann öffnen sie das Tor!', levers: 'Ein Sonnensiegel schützt Sethos. Bringe mit den vier Hebeln alle Lampen vor seiner Kammer zum Leuchten.', crystals: 'Ein Glutsiegel schützt Vulkar. Drei Wächter mit leuchtenden Kristallen streifen umher. Bring ihre Kristalle zum Altar am Eingang.' }[dungeon.pk] : null;
    setTimeout(() => { toast(hint3 || hint2 || hint); addSys(hint3 || hint2 || hint); }, 900);
  }
  return r;
};
function unseal() {
  if (!dungeon || !dungeon.sealed) return;
  dungeon.sealed = false; const b = DM.get(dungeon.bossIdx); if (b) b.sealed = false;
  const bx = dungeon.boss.cx + .5, by = dungeon.boss.cy + .5;
  effects.push({ k: 'pillar', x: bx, y: by, t: performance.now(), col: '255,240,180' }); shake(6, 400); sfx.portal();
  toast('Das Siegel zerbricht! Der Boss erwacht.'); addSys('Das Siegel ist gebrochen. Der Weg zum Boss ist frei!');
}
function puzzleStatus() {
  const d = dungeon; if (!d || !d.puz) return '';
  if (d.pk === 'cages') return `Gefangene befreit: ${d.puz.filter(p => p.done).length}/3`;
  if (d.pk === 'runes') return `Runen: ${d.step}/4`;
  if (d.pk === 'levers') return `Lampen: ${d.lamps.filter(Boolean).length}/4`;
  if (d.pk === 'crystals') return `Kristalle: ${d.crystals}/3`;
  return '';
}

// ---------- Interaktion ----------
const SIDE_NPC = new Set(['aldo', 'mila', 'hannes', 'runa', 'quirin', 'liora', 'brakk', 'elva']);
const _interactablesC = interactables;
interactables = function () {
  const out = _interactablesC.apply(this, arguments);
  if (scene === 'dungeon' && dungeon && dungeon.puz) {
    for (const p of dungeon.puz) {
      if (p.k === 'cage' && !p.done) out.push({ kind: 'pz', ref: p, x: p.x + .5, y: p.y + .8, label: 'Befreien' });
      else if (p.k === 'rune') out.push({ kind: 'pz', ref: p, x: p.x + .5, y: p.y + .6, label: p.done ? 'Leuchtet' : 'Rune berühren' });
      else if (p.k === 'tablet') out.push({ kind: 'pz', ref: p, x: p.x + .5, y: p.y + .8, label: 'Tafel lesen' });
      else if (p.k === 'lever') out.push({ kind: 'pz', ref: p, x: p.x + .5, y: p.y + .6, label: 'Hebel umlegen' });
      else if (p.k === 'altar') out.push({ kind: 'pz', ref: p, x: p.x + .5, y: p.y + .8, label: dungeon.sealed ? `Kristalle einsetzen (${dungeon.crystals}/3)` : 'Altar' });
    }
  }
  if (scene === 'world') {
    for (const it of out) if (it.kind === 'side') it.label = 'Reden';
    const cat = me.side.mila; if (cat && cat.s === 0 && cat.on && !cat.v) out.push({ kind: 'cat', x: CAT_SPOT.x, y: CAT_SPOT.y, label: 'Katze locken' });
  }
  return out;
};
const _doInteractC = doInteract;
doInteract = function (it) {
  if (!it || me.dead) return;
  if (it.kind === 'pz') return puzzleUse(it.ref);
  if (it.kind === 'cat') { me.side.mila.v = 1; effects.push({ k: 'heal', x: CAT_SPOT.x, y: CAT_SPOT.y, t: performance.now() }); toast('Miau! Mauzi springt dir in die Arme. Bring sie zu Mila zurück.'); sfx.coin(); dirty(); return; }
  if (it.kind === 'side' && it.ref) { if (storyTalk(it.ref)) return; return sideTalk(it.ref); }
  return _doInteractC.apply(this, arguments);
};
function puzzleUse(p) {
  const d = dungeon, now = performance.now();
  if (p.k === 'cage') {
    p.done = true; effects.push({ k: 'pillar', x: p.x + .5, y: p.y + .5, t: now, col: '255,220,140' }); sfx.chest();
    const left = d.puz.filter(q => q.k === 'cage' && !q.done).length;
    dialog(p.who, [left ? ['Danke, Ritter! Die Räuber haben mich hier eingesperrt.', `Es sind noch ${left} weitere Gefangene in der Festung.`][0] + ` Noch ${left} ${left === 1 ? 'Gefangener' : 'Gefangene'}.` : 'Du hast uns alle befreit! Wir öffnen das Tor zum Hauptmann. Viel Glück!']);
    gainXp(60 + d.def.lvl * 10);
    if (!left) unseal(); dirty();
  } else if (p.k === 'tablet') {
    dialog('Steintafel', ['Eingeritzte Zeichen, kalt wie Eis:', `„Wer die Königin wecken will, berühre die Runen so: ${d.order.map(i => RUNE_SYM[i]).join('  →  ')}“`]);
  } else if (p.k === 'rune') {
    if (p.done || !d.sealed) { toast('Die Rune leuchtet bereits.'); return; }
    if (d.order[d.step] === p.sym) {
      p.done = true; d.step++; effects.push({ k: 'pillar', x: p.x + .5, y: p.y + .5, t: now, col: '150,220,255' }); sfx.shrine();
      toast(`Die Rune ${RUNE_SYM[p.sym]} leuchtet auf (${d.step}/4).`);
      if (d.step >= 4) unseal();
    } else {
      d.step = 0; for (const q of d.puz) if (q.k === 'rune') q.done = false;
      effects.push({ k: 'boom', x: me.x, y: me.y, t: now }); takeDamage(Math.round(ST.maxHp * .18), 19); sfx.frost && sfx.frost();
      toast('Falsche Rune! Eisige Kälte schießt durch dich und alle Runen erlöschen.');
    }
  } else if (p.k === 'lever') {
    if (!d.sealed) { toast('Der Mechanismus ist bereits offen.'); return; }
    p.on = !p.on; d.lamps[p.i] = !d.lamps[p.i]; d.lamps[(p.i + 1) % 4] = !d.lamps[(p.i + 1) % 4]; sfx.clang();
    toast(`Klack! Irgendwo verschiebt sich etwas. Lampen: ${d.lamps.map(l => l ? '●' : '○').join(' ')}`);
    if (d.lamps.every(Boolean)) unseal();
  } else if (p.k === 'altar') {
    if (!d.sealed) { toast('Der Altar ruht.'); return; }
    if (d.crystals < 3) { toast(`Dir fehlen noch ${3 - d.crystals} Sternenkristalle. Die Wächter mit dem Leuchten tragen sie.`); return; }
    effects.push({ k: 'pillar', x: p.x + .5, y: p.y + .5, t: now, col: '200,150,255' }); unseal();
  }
  dirty();
}

// ---------- Siegel, Boss-Mechaniken, Fernkämpfer ----------
const _dealDamageC = dealDamage;
dealDamage = function (m, mult, opts) {
  if (m && m.sealed) { if (performance.now() - (m.sealMsg || 0) > 900) { m.sealMsg = performance.now(); floatText(m.x, m.y - 2.5, 'Versiegelt!', '#bfeaff'); } return false; }
  return _dealDamageC.apply(this, arguments);
};
const bolts = [];
let summonKey = 900;
function summon(boss, t, n) {
  for (let k = 0; k < n; k++) {
    const a = Math.random() * 6.28, x = boss.x + Math.cos(a) * 1.8, y = boss.y + Math.sin(a) * 1.4;
    if (!walkable(Math.floor(x), Math.floor(y))) continue;
    const key = summonKey++; DM.set(key, newMonster(key, { x, y, t }, null, true));
    effects.push({ k: 'puff', x, y, t: performance.now() });
  }
}
const _simOneC = simOne;
simOne = function (m, players, dt, now, aggroMul, onAttack) {
  if (m.sealed) { m.hp = m.max; m.hpPct = 100; m.target = null; return; }
  const def = MT[m.t], hpBefore = m.hp, lungeBefore = m.lunge;
  // Bosse: eigene Fähigkeiten und Phasen
  if (scene === 'dungeon' && m.t >= T_NEW && m.t < T2 && BOSS(m.t) && m.target) {
    const tgt = players.find(p => p.peer === m.target);
    if (tgt) {
      const pct = m.hp / m.max;
      m.ph = m.ph || 0;
      const add = { 18: 16, 21: 19, 24: 22, 27: 26 }[m.t];
      if ((m.ph === 0 && pct < .6) || (m.ph === 1 && pct < .3)) { m.ph++; summon(m, add, m.t === 27 ? 3 : 2); toast({ 18: 'Krähe pfeift: „Jungs, zu mir!“', 21: 'Ysra ruft ihre Frostwichte!', 24: 'Ssaroth zischt und Echsen kriechen aus dem Wasser!', 27: 'Vandor beschwört Schatten aus dem Nichts!' }[m.t]); sfx.roar(); }
      if (now > (m.sk2 || 0)) {
        if (!m.sk2) m.sk2 = now + 3000;
        else {
          m.sk2 = now + ({ 18: 6000, 21: 7000, 24: 6500, 27: 5500 }[m.t]) * (pct < .3 ? .7 : 1);
          if (m.t === 18) { for (let k = 0; k < 3; k++) addTele(tgt.x + rnd(-1.6, 1.6), tgt.y + rnd(-1.2, 1.2), 1.1, 1000, Math.round(def.dmg * 1.2), m.t, true); toast('Krähe wirft Brandflaschen!'); }
          else if (m.t === 21) { for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28 + now; addTele(m.x + Math.cos(a) * 2.6, m.y + Math.sin(a) * 2, 1.0, 1300, Math.round(def.dmg * 1.3), m.t, true); } addTele(tgt.x, tgt.y, 1.3, 1300, Math.round(def.dmg * 1.3), m.t, true); }
          else if (m.t === 24) { for (let k = 0; k < 4; k++) addTele(tgt.x + rnd(-2.5, 2.5), tgt.y + rnd(-2, 2), 1.4, 1500, Math.round(def.dmg * 1.1), m.t, true); toast('Giftpfützen brodeln!'); }
          else if (m.t === 27) {
            const r = dungeon.boss; const nx = rint(r.x + 1, r.x + r.w - 2) + .5, ny = rint(r.y + 1, r.y + r.h - 2) + .5;
            effects.push({ k: 'puff', x: m.x, y: m.y, t: now }); m.x = nx; m.y = ny; effects.push({ k: 'pillar', x: nx, y: ny, t: now, col: '200,150,255' });
            for (let k = 0; k < 6; k++) addTele(tgt.x + rnd(-3, 3), tgt.y + rnd(-2.4, 2.4), 1.2, 1400, Math.round(def.dmg * 1.2), m.t, true); toast('Sternenregen!');
          }
        }
      }
    }
  }
  const r = _simOneC.apply(this, arguments);
  // Fernkampf: Geschoss anzeigen, Abstand halten
  if (def.ranged && m.lunge !== lungeBefore && m.target) {
    const tgt = players.find(p => p.peer === m.target);
    if (tgt) bolts.push({ x0: m.x, y0: m.y - .8, x1: tgt.x, y1: tgt.y - .6, t: now, k: def.ranged });
  }
  if (def.ranged && m.target && !BOSS(m.t)) {
    const tgt = players.find(p => p.peer === m.target);
    if (tgt) { const dx = m.x - tgt.x, dy = m.y - tgt.y, d = Math.hypot(dx, dy); if (d < 2.2 && d > .01) { const nx = m.x + dx / d * def.spd * .6 * dt, ny = m.y + dy / d * def.spd * .6 * dt; if (walkable(Math.floor(nx), Math.floor(ny))) { m.x = nx; m.y = ny; } } }
  }
  return r;
};

// ---------- Kills: Kristalle, Unikate, Nebenaufträge ----------
const _handleKillC2 = handleKill;
handleKill = function (msg) {
  let carrier = false;
  if (scene === 'dungeon' && dungeon && dungeon.carriers && dungeon.carriers.has(msg.m)) carrier = true;
  const r = _handleKillC2.apply(this, arguments);
  const mine = msg && (msg.by === myPeer || (Array.isArray(msg.h) && msg.h.includes(myPeer)));
  if (!mine) return r;
  if (carrier && dungeon) { dungeon.crystals++; floatText(msg.x, msg.y - 1.6, `Sternenkristall ${dungeon.crystals}/3`, '#d0a8ff', true); sfx.shrine(); if (dungeon.crystals >= 3) toast('Alle drei Kristalle! Bring sie zum Altar am Eingang.'); }
  const uk = UNIQUE_OF[msg.t];
  if (uk && (!(me.uq & UQ_BIT[uk]) || Math.random() < .25)) { const name = giveUnique(uk); setTimeout(() => { toast(`Einzigartige Beute: ${name}!`); addSys(`Du erbeutest ${name}!`); sfx.ach(); }, 700); }
  for (const [id, st] of Object.entries(me.side)) {
    const q = sideQuest(id, st.s); if (!q || st.done) continue;
    if ((q.k === 'kill' && q.t === msg.t) || (q.k === 'elite' && msg.e)) { if (st.c < q.n) { st.c++; if (st.c >= q.n) toast(`Nebenauftrag „${q.title}“: Ziel erreicht! Kehre zu ${npcName(id)} zurück.`); } }
  }
  return r;
};

// ---------- Nebenaufträge ----------
// k: kill (t, n) · elite (n) · mat (m, n; wird abgegeben) · visit (x, y, place) · cat · dclear (d) · gold (n)
const SIDE = {
  aldo: [
    { k: 'kill', t: 16, n: 10, title: 'Sichere Straßen', intro: ['Räuber überfallen unsere Händler auf dem Weg nach Westen.', 'Vertreibe zehn von ihnen, dann können die Karren wieder rollen.'], outro: ['Die Händler sind dir dankbar. Und ich auch.'], xp: 500, gold: 200 },
    { k: 'dclear', d: 4, title: 'Das Räubernest', intro: ['Die Räuber kommen aus einer Festung im Wald westlich von hier.', 'Räum sie aus, und Glimmerholm hat endlich Ruhe.'], outro: ['Krähe ist erledigt? Das wird im Dorf gefeiert!'], xp: 900, gold: 400, item: ['c', 1, 2] },
    { k: 'gold', n: 500, title: 'Ein neuer Brunnen', intro: ['Der Dorfbrunnen ist alt. Spendest du 500 Gold für einen neuen?', 'Dein Name kommt auch auf eine Tafel!'], outro: ['Großzügig! Die Glimmerholmer werden dich nie vergessen.'], xp: 1500, gold: 0, mats: { kristall: 2 } },
  ],
  mila: [
    { k: 'cat', title: 'Wo ist Mauzi?', intro: ['Meine Katze Mauzi ist weggelaufen! Sie mag die Wiesen südwestlich vom Dorf.', 'Bitte, bitte bring sie zurück!'], outro: ['MAUZI! Danke, danke, danke! Du bist der beste Ritter der Welt!'], xp: 300, gold: 80 },
    { k: 'kill', t: 0, n: 15, title: 'Schleim-Alarm', intro: ['Die Schleime haben meinen Garten zerquetscht!', 'Kannst du fünfzehn davon wegmachen?'], outro: ['Mein Garten ist gerettet. Hier, ich habe dir was gebastelt!'], xp: 200, gold: 60, item: ['n', 0, 1] },
  ],
  hannes: [
    { k: 'kill', t: 3, n: 10, title: 'Krötenplage', intro: ['Die Giftkröten aus dem Sumpf vertreiben meine Fische.', 'Zehn weniger, und mein Netz bleibt sauber.'], outro: ['Gut gemacht! Morgen gibt es wieder Forelle.'], xp: 400, gold: 140 },
    { k: 'mat', m: 'gel', n: 10, title: 'Köder aus Schleim', intro: ['Weißt du, was Fische lieben? Schleimgel!', 'Bring mir zehn Portionen, und ich zeige dir einen Kniff.'], outro: ['Herrlich glibberig. Hier, das hat mir mal ein Meeresriese geschenkt.'], xp: 300, gold: 100, item: ['r', 0, 2] },
  ],
  runa: [
    { k: 'mat', m: 'fell', n: 8, title: 'Pelze für den Winter', intro: ['Der Winter in Tannwacht ist hart. Ich brauche acht Wolfsfelle.'], outro: ['Die halten warm. Danke, Jäger.'], xp: 500, gold: 160 },
    { k: 'kill', t: 1, n: 20, title: 'Das große Heulen', intro: ['Die Wölfe werden mehr und dreister.', 'Erlege zwanzig, bevor sie die Stadt angreifen.'], outro: ['Ruhe im Wald. Du bist ein echter Jäger.'], xp: 800, gold: 220 },
    { k: 'elite', n: 5, title: 'Jagd auf Champions', intro: ['Die stärksten Tiere tragen einen goldenen Schimmer. Champions nennen wir sie.', 'Bezwinge fünf Champions, egal welcher Art, und ich gebe dir meine besten Stiefel.'], outro: ['Fünf Champions! Hier, meine Pirschstiefel. Du hast sie dir verdient.'], xp: 1500, gold: 300, uniq: 'runa' },
  ],
  quirin: [
    { k: 'mat', m: 'kroete', n: 6, title: 'Zutat Nummer eins', intro: ['Für meinen Heiltrank der Extraklasse fehlt mir Krötenschleim.', 'Sechs Portionen, bitte. Frisch!'], outro: ['Blubb! Perfekt. Hier, probier mal.'], xp: 500, gold: 120, potions: 5 },
    { k: 'kill', t: 29, n: 8, title: 'Geisterstaub', intro: ['Moorgeister hinterlassen einen ganz besonderen Staub.', 'Besiege acht von ihnen im tiefen Sumpf.'], outro: ['Fantastisch! Damit braue ich Manatränke, die Tote wecken. Fast.'], xp: 1100, gold: 260, mpots: 5 },
    { k: 'mat', m: 'frost', n: 5, title: 'Kalte Alchemie', intro: ['Frostsplitter aus der Frostgrotte! Damit gelingt mir endlich mein Eistrank.'], outro: ['Brrr. Das wird groß. Nimm das als Anzahlung.'], xp: 1200, gold: 400, item: ['n', 1, 2] },
  ],
  liora: [
    { k: 'visit', places: [[CX - 40, CY - 4, 'Ruinenwacht'], [CX + 34, CY - 10, 'Oase'], [CX - 44, CY + 4, 'Gruft der Ahnen']], title: 'Spuren der Vorzeit', intro: ['Ich suche die drei Orte aus einer alten Karte: die Ruinenwacht, die Oase und den Eingang der Gruft.', 'Geh zu allen dreien und erzähl mir, was du gesehen hast.'], outro: ['Die Zeichen passen! Die Vorzeit war hier, überall.'], xp: 900, gold: 240 },
    { k: 'kill', t: 28, n: 10, title: 'Der Mumienfluch', intro: ['Die Mumien in der Wüste stören meine Ausgrabung.', 'Zehn Stück, dann kann ich in Ruhe graben.'], outro: ['Ruhe in der Wüste! Hier, ein Fund aus der Grabung. Nimm ihn.'], xp: 1300, gold: 300, uniq: 'liora' },
  ],
  brakk: [
    { k: 'kill', t: 5, n: 10, title: 'Orkköpfe', intro: ['Kopfgeld: zehn Orks. Bezahlung bar.'], outro: ['Saubere Arbeit. Hier ist dein Gold.'], xp: 1000, gold: 500 },
    { k: 'kill', t: 26, n: 8, title: 'Jagd auf Schatten', intro: ['Die Schattenwesen in den Ruinen fressen meine Leute.', 'Acht Stück. Danach reden wir über ein Geschenk.'], outro: ['Du hast Mumm. Hier, mein alter Faustkeil. Hat mir oft das Leben gerettet.'], xp: 1600, gold: 400, uniq: 'brakk' },
  ],
  elva: [
    { k: 'mat', m: 'kristall', n: 2, title: 'Sternensplitter', intro: ['Sturmkristalle leiten die Sternenkraft. Zwei würden mir reichen.'], outro: ['Sie singen! Hörst du das? Danke dir.'], xp: 900, gold: 300 },
    { k: 'dclear', d: 7, title: 'Das Licht im Turm', intro: ['Im Sternenturm im Osten hat sich jemand eingenistet, der die Sterne missbraucht.', 'Wenn du stark genug bist, beende es.'], outro: ['Die Sterne sind wieder still. Nimm meinen Ring. Er gehört jetzt dir.'], xp: 2500, gold: 600, uniq: 'elva' },
  ],
};
const npcName = id => (NPCS.find(n => n.id === id) || {}).name || id;
const sideQuest = (id, s) => (SIDE[id] || [])[s];
const visitDone = (st, q) => q.places.every((p, i) => st.v & (1 << i));
function sideReady(id) {
  const st = me.side[id]; if (!st) return false; const q = sideQuest(id, st.s); if (!q) return false;
  if (q.k === 'kill' || q.k === 'elite') return st.c >= q.n;
  if (q.k === 'mat') return (me.mat[q.m] || 0) >= q.n;
  if (q.k === 'visit') return visitDone(st, q);
  if (q.k === 'cat') return !!st.v;
  if (q.k === 'dclear') return !!(me.dclear & (1 << q.d));
  if (q.k === 'gold') return me.gold >= q.n;
  return false;
}
function sideState(id) { // 'new' | 'active' | 'ready' | 'done'
  const st = me.side[id];
  if (!st) return sideQuest(id, 0) ? 'new' : 'done';
  if (!sideQuest(id, st.s)) return 'done';
  if (!st.on) return 'new';
  return sideReady(id) ? 'ready' : 'active';
}
function sideProgress(id) {
  const st = me.side[id], q = sideQuest(id, st.s);
  if (q.k === 'kill') return `${Math.min(st.c, q.n)}/${q.n} ${MT[q.t].pl}`;
  if (q.k === 'elite') return `${Math.min(st.c, q.n)}/${q.n} Champions`;
  if (q.k === 'mat') return `${Math.min(me.mat[q.m] || 0, q.n)}/${q.n} ${MATS[q.m][0]}`;
  if (q.k === 'visit') return q.places.map((p, i) => `${st.v & (1 << i) ? '✔' : '○'} ${p[2]}`).join('  ');
  if (q.k === 'cat') return st.v ? 'Mauzi gefunden, zurück zu Mila' : 'Suche Mauzi südwestlich vom Dorf';
  if (q.k === 'dclear') return me.dclear & (1 << q.d) ? 'Erledigt, kehre zurück' : `Schließe ${DUNGEONS.find(d => d.id === q.d).name} ab`;
  if (q.k === 'gold') return `${Math.min(me.gold, q.n)}/${q.n} Gold`;
  return '';
}
function sideTalk(n) {
  const id = n.id, state = sideState(id);
  if (state === 'done') { toast(`${n.name}: „${pick(n.lines)}“`); return; }
  if (!me.side[id]) me.side[id] = { s: 0, c: 0, v: 0 };
  const st = me.side[id], q = sideQuest(id, st.s);
  if (state === 'new') {
    dialog(n.name, [...q.intro, `Nebenauftrag: ${q.title}. Belohnung: ${q.xp} EP${q.gold ? `, ${q.gold} Gold` : ''}${q.item || q.uniq ? ' und ein Gegenstand' : ''}.`], () => {
      st.on = 1; st.c = 0; st.v = 0; toast(`Neuer Nebenauftrag: ${q.title}`); addSys(`Nebenauftrag angenommen: ${q.title} (${n.name})`); sfx.chest(); dirty();
    });
  } else if (state === 'active') {
    dialog(n.name, [`Wie läuft es mit „${q.title}“?`, sideProgress(id)]);
  } else {
    dialog(n.name, q.outro, () => {
      if (q.k === 'mat') me.mat[q.m] -= q.n;
      if (q.k === 'gold') me.gold -= q.n;
      me.gold += q.gold || 0; gainXp(q.xp);
      const extra = [];
      if (q.item) { const r = craftItem(...q.item); if (r) extra.push(r); }
      if (q.uniq) extra.push(giveUnique(q.uniq));
      if (q.potions) { me.potions = Math.min(99, me.potions + q.potions); extra.push(`${q.potions} Heiltränke`); }
      if (q.mpots) { me.mpots = Math.min(99, (me.mpots || 0) + q.mpots); extra.push(`${q.mpots} Manatränke`); }
      if (q.mats) for (const [k, v] of Object.entries(q.mats)) { addMat(k, v); extra.push(`${v}× ${MATS[k][0]}`); }
      me.stats.side = (me.stats.side || 0) + 1;
      st.s++; st.on = 0; st.c = 0; st.v = 0;
      toast(`Nebenauftrag erledigt: ${q.title}. +${q.xp} EP${q.gold ? `, +${q.gold} Gold` : ''}${extra.length ? ', ' + extra.join(', ') : ''}`); sfx.ach();
      const nx = sideQuest(id, st.s); if (nx) addSys(`${n.name} hat noch etwas für dich: ${nx.title}.`);
      dirty();
    });
  }
}
// Orte besuchen
setInterval(() => {
  if (scene !== 'world' || !me.side) return;
  const st = me.side.liora; if (!st || !st.on) return; const q = sideQuest('liora', st.s); if (!q || q.k !== 'visit') return;
  q.places.forEach((p, i) => { if (!(st.v & (1 << i)) && Math.hypot(me.x - p[0], me.y - p[1]) < 5) { st.v |= 1 << i; toast(`Liora wird sich freuen: ${p[2]} untersucht (${q.places.filter((_, j) => st.v & (1 << j)).length}/3).`); sfx.coin(); dirty(); } });
}, 1000);

// ---------- Geschichte: 7 neue Kapitel ----------
STORY.push(
  { npc: 'seer', title: 'Ein neuer Schatten', goal: 'Sprich mit Seherin Maelis über die Unruhe in den Sternen.',
    talk: ['Das Herz des Sturms ist zerschlagen … doch die Sterne sind nicht ruhig.', 'Jemand hat den Titanen damals gerufen. Jemand, der noch lebt.', 'Hauptmann Brann hat von Räubern gehört, die eine Sternenkarte gestohlen haben. Frag ihn.'], xp: 600, gold: 150 },
  { npc: 'brann', title: 'Die gestohlene Karte', goal: 'Sprich mit Hauptmann Brann im Dorf.',
    talk: ['Die Karte? Ja. Räuber haben sie einer Karawane abgenommen und in ihre Festung im Westwald gebracht.', 'Ihr Anführer nennt sich Krähe. Hol die Karte zurück, Ritter.'], xp: 400, gold: 100 },
  { npc: 'brann', dclear: 4, title: 'Die Räuberfestung', goal: 'Schließe die Räuberfestung westlich des Dorfes ab und kehre zu Brann zurück.',
    talk: ['Du hast es geschafft! Und das hier lag in Krähes Truhe: die Karte … und ein Brief.', '„An Krähe. Bring mir die Karte, und du wirst reich. Gezeichnet: V.“', 'V? Liora, die Archäologin in Sandhafen, kann alte Schriften lesen. Zeig ihr den Brief.'], xp: 1200, gold: 300 },
  { npc: 'liora', title: 'Der Brief des V.', goal: 'Zeig Archäologin Liora in Sandhafen den Brief.',
    talk: ['Diese Sterne am Rand … das ist eine Sternwartenschrift. Uralt.', 'Die Karte zeigt drei Siegel: eines aus Eis im hohen Norden, eines im Sumpf, eines im Osten.', 'Fang im Norden an. Die Frostgrotte. Wenn Ysra, die Frostkönigin, dort wacht, ist das erste Siegel in Gefahr.'], xp: 800, gold: 200 },
  { npc: 'liora', dclear: 5, title: 'Die Krone aus Eis', goal: 'Schließe die Frostgrotte im Norden ab und kehre zu Liora zurück.',
    talk: ['Ysra ist gefallen? Dann hat V. das Eissiegel nicht bekommen.', 'Aber er wird es im Sumpf versuchen. Im Versunkenen Tempel dient ein Schlangenpriester namens Ssaroth einem Herrn aus den Sternen.', 'Beeil dich. Morla, die Kräuterhexe an der Sumpfhütte, kennt den Weg.'], xp: 2000, gold: 450 },
  { npc: 'seer', dclear: 6, title: 'Schlangen im Tempel', goal: 'Schließe den Versunkenen Tempel im Südsumpf ab und berichte Maelis.',
    talk: ['Ssaroth ist tot, und ich sehe nun klar: V. ist Vandor, ein Erzmagier, der vor hundert Jahren aus der Akademie verstoßen wurde.', 'Er hat den Sturmtitanen gerufen, um die Insel zu schwächen. Jetzt will er die Sterne selbst zu sich holen.', 'Er sitzt im Sternenturm im fernen Osten. Das ist der letzte Kampf, Ritter.'], xp: 2500, gold: 600 },
  { npc: 'seer', dclear: 7, title: 'Der Sternenturm', goal: 'Besiege Erzmagier Vandor im Sternenturm und kehre zu Maelis zurück.',
    talk: ['Die Sterne leuchten wieder in ihren alten Bahnen. Du hast Vandor besiegt.', 'Glimmerholm wird sich ewig an dich erinnern. Die Lieder über dich werden schon gesungen.', 'Nimm dies, das Größte, was ich geben kann.'], xp: 6000, gold: 2000, reward: () => craftItem(null, 'fix6', 3, .6) },
);
const _storyTalkC = storyTalk;
storyTalk = function (n) {
  const st = STORY[me.story];
  if (st && st.npc === n.id && st.dclear != null && !(me.dclear & (1 << st.dclear))) { dialog(n.name, [`Noch ist es nicht vollbracht. ${st.goal}`]); return true; }
  return _storyTalkC.apply(this, arguments);
};

// ---------- Erfolge ----------
ACH.push(
  { id: 'dg4', name: 'Festungsbrecher', desc: 'Schließe die Räuberfestung ab.', ok: () => !!(me.dclear & 16), gold: 200 },
  { id: 'dg5', name: 'Eisbrecher', desc: 'Schließe die Frostgrotte ab.', ok: () => !!(me.dclear & 32), gold: 300 },
  { id: 'dg6', name: 'Tempelräuber', desc: 'Schließe den Versunkenen Tempel ab.', ok: () => !!(me.dclear & 64), gold: 500 },
  { id: 'dg7', name: 'Sternenstürmer', desc: 'Schließe den Sternenturm ab.', ok: () => !!(me.dclear & 128), gold: 900 },
  { id: 'dgall', name: 'Dungeonmeister', desc: 'Schließe alle sieben Dungeons ab.', ok: () => (me.dclear & 247) === 247, gold: 1500 },
  { id: 'side5', name: 'Hilfsbereit', desc: 'Erledige 5 Nebenaufträge.', ok: () => (me.stats.side || 0) >= 5, gold: 300 },
  { id: 'side15', name: 'Held des Volkes', desc: 'Erledige 15 Nebenaufträge.', ok: () => (me.stats.side || 0) >= 15, gold: 1200 },
  { id: 'uq4', name: 'Sammler', desc: 'Besitze 4 einzigartige Gegenstände.', ok: () => Object.values(UQ_BIT).filter(b => me.uq & b).length >= 4, gold: 800 },
  { id: 'story14', name: 'Bezwinger der Sterne', desc: 'Beende die Geschichte um Erzmagier Vandor.', ok: () => me.story >= STORY.length, gold: 2000 },
);

// ---------- Auftrags-Übersicht ----------
const _renderQuestsC = renderQuests;
renderQuests = function (body) {
  _renderQuestsC.apply(this, arguments);
  const c = el('div', 'card story'); c.append(el('h3', null, 'Nebenaufträge'));
  let any = false;
  for (const id of Object.keys(SIDE)) {
    const s = sideState(id);
    if (s === 'active' || s === 'ready') { any = true; const q = sideQuest(id, me.side[id].s); c.append(el('div', 'sq', `${s === 'ready' ? '✔' : '•'} ${q.title} (${npcName(id)}): ${sideProgress(id)}`)); }
  }
  const open = Object.keys(SIDE).filter(id => sideState(id) === 'new').map(npcName);
  if (!any) c.append(el('p', 'muted', 'Keine laufenden Nebenaufträge.'));
  if (open.length) c.append(el('p', 'muted', `Neue Aufträge bei: ${open.join(', ')}. Ein blaues ! zeigt sie dir.`));
  const done = Object.values(me.side).reduce((a, st) => a + (st.s || 0), 0), total = Object.values(SIDE).reduce((a, l) => a + l.length, 0);
  c.append(el('p', 'muted', `Erledigt: ${done} von ${total}`));
  body.append(c);
};

// ---------- NPCs zeichnen ----------
const _drawNpcC = drawNpc;
drawNpc = function (n, X, Y, z, now) {
  if (n.kind === 'side') {
    const lk = { ...n.look }; if (lk.small) { drawPeasant(X, Y, z * .78, lk, now); } else drawPeasant(X, Y, z, lk, now);
    const st = STORY[me.story], storyHere = st && st.npc === n.id && !(st.dclear != null && !(me.dclear & (1 << st.dclear)));
    const s = sideState(n.id), mark = storyHere ? ['!', '#ffd23a'] : s === 'new' ? ['!', '#6ac8ff'] : s === 'ready' ? ['?', '#ffd23a'] : null;
    if (mark) { const b = Math.sin(now / 200) * 3 * z; ctx.font = `700 ${22 * z}px "Pixelify Sans", monospace`; ctx.textAlign = 'center'; ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.lineWidth = 4; ctx.strokeText(mark[0], X, Y - 78 * z + b); ctx.fillStyle = mark[1]; ctx.fillText(mark[0], X, Y - 78 * z + b); ctx.textAlign = 'left'; }
    return;
  }
  return _drawNpcC.apply(this, arguments);
};

// ---------- Monster zeichnen ----------
function newMoving(m) { const mv = Math.abs(m.x - (m._lx ?? m.x)) + Math.abs(m.y - (m._ly ?? m.y)) > .003; m._lx = m.x; m._ly = m.y; if (mv) m._mvAt = performance.now(); return performance.now() - (m._mvAt || 0) < 150; }
function drawNewMonster(m, X, Y, z, now) {
  const t = m.t, f = m.face < 0 ? -1 : 1, mv = newMoving(m), lung = now - m.lunge < 300, tn = (m.frozenUntil && now < m.frozenUntil) ? 0 : now;
  const P = 2.1 * z;
  if (t === 16 || t === 17) {
    drawPeasant(X, Y, z, { col: t === 16 ? '#5a4632' : '#3e5a32', hair: '#2a2018', face: f, moving: mv }, tn);
    ctx.save(); ctx.translate(Math.round(X), Math.round(Y)); ctx.scale(f, 1);
    const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x * P, y * P, w * P, h * P); };
    r(-4, -21, 8, 3, t === 16 ? '#3a2e22' : '#2a4022'); r(-4, -19, 1, 4, t === 16 ? '#3a2e22' : '#2a4022'); r(3, -19, 1, 4, t === 16 ? '#3a2e22' : '#2a4022'); r(-3, -16, 6, 1.5, '#222');
    if (t === 16) { ctx.save(); ctx.translate(5 * P, -9 * P); ctx.rotate(lung ? 1.2 : -.3); r(-.5, -5, 1, 5, '#c8ced6'); r(-1, 0, 2, 1, '#6b4a2b'); ctx.restore(); }
    else { ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 1.3 * z; ctx.beginPath(); ctx.arc(5 * P, -9 * P, 5 * P, -1.2, 1.2); ctx.stroke(); ctx.strokeStyle = 'rgba(230,230,230,.8)'; ctx.lineWidth = .6 * z; ctx.beginPath(); ctx.moveTo(5 * P + Math.cos(-1.2) * 5 * P, -9 * P + Math.sin(-1.2) * 5 * P); ctx.lineTo((lung ? 4 : 3) * P, -9 * P); ctx.lineTo(5 * P + Math.cos(1.2) * 5 * P, -9 * P + Math.sin(1.2) * 5 * P); ctx.stroke(); }
    ctx.restore(); return;
  }
  if (t === 18) { drawKnight(X, Y, z * 1.45, { dir: f < 0 ? 3 : 1, color: '#1e1e24', a: 0, w: 2, s: 0, c: 0, h: 0, moving: mv, swingAt: m.lunge, seed: 2 }, tn); ctx.save(); ctx.translate(X, Y); ctx.scale(f, 1); tri(ctx, -2 * z, -70 * z, 8 * z, -82 * z, 4 * z, -66 * z, '#111'); tri(ctx, 0, -70 * z, 10 * z, -78 * z, 5 * z, -66 * z, '#2a2a3a'); ctx.restore(); return; }
  if (t === 25) { drawKnight(X, Y, z * 1.1, { dir: f < 0 ? 3 : 1, color: '#5a2a8a', a: 6, w: 5, s: 6, h: 6, l: 6, f: 6, g: 6, c: 6, moving: mv, swingAt: m.lunge, seed: m.sp }, tn); ctx.save(); ctx.globalAlpha = .7 + .3 * Math.sin(now / 150); ctx.fillStyle = '#d0a8ff'; ctx.fillRect(X + (f > 0 ? 1 : -5) * z, Y - 38 * z, 4 * z, 1.8 * z); ctx.restore(); return; }
  ctx.save(); ctx.translate(Math.round(X), Math.round(Y));
  if (t === 19) {
    const b = Math.sin(tn / 300 + m.sp) * 3 * z; ell(ctx, 0, 0, 7 * z, 2.2 * z, 'rgba(0,0,0,.2)');
    ctx.translate(0, -16 * z + b); ctx.save(); ctx.globalAlpha = .35; circ(ctx, 0, 0, 13 * z, '#9fdcff'); ctx.restore();
    ctx.fillStyle = '#e8f8ff'; ctx.beginPath(); ctx.moveTo(0, -12 * z); ctx.lineTo(8 * z, 0); ctx.lineTo(0, 11 * z); ctx.lineTo(-8 * z, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#9fdcff'; ctx.beginPath(); ctx.moveTo(0, -12 * z); ctx.lineTo(8 * z, 0); ctx.lineTo(0, 11 * z); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5ab8ff'; ctx.fillRect(-4 * z, -2 * z, 2 * z, 2.4 * z); ctx.fillRect(2 * z, -2 * z, 2 * z, 2.4 * z);
    for (let k = 0; k < 3; k++) { const a = tn / 400 + k * 2.1; ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.cos(a) * 12 * z, Math.sin(a) * 6 * z, 2 * z, 2 * z); }
  } else if (t === 20) {
    const st = mv ? Math.floor(tn / 160) % 2 : 0; ell(ctx, 0, 0, 14 * z, 4 * z, 'rgba(0,0,0,.28)'); ctx.scale(f, 1);
    const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x * z, y * z, w * z, h * z); };
    r(-9, -10 + st, 7, 10 - st, '#7ab8d8'); r(2, -10 - st + 1, 7, 10 + st - 1, '#7ab8d8'); r(-12, -30, 24, 20, '#9fd0ea'); r(-12, -30, 24, 3, '#d8f2ff'); r(6, -28, 6, 18, '#6aa8c8');
    r(-17, -28 + (lung ? -4 : 0), 6, 16, '#8ac4e0'); r(11, -28 + (lung ? -6 : 0), 7, 17, '#8ac4e0'); r(-9, -40, 16, 11, '#b8e2f6'); r(-9, -40, 16, 2, '#effaff');
    r(-5, -36, 3, 2, '#2a6aa0'); r(2, -36, 3, 2, '#2a6aa0'); r(-6, -24, 3, 3, '#effaff'); r(0, -20, 4, 2, '#5a98b8');
  } else if (t === 21 || t === 27) {
    const ice = t === 21, k = 1.9, robe = ice ? '#cfe8ff' : '#3a2466', robeD = ice ? '#8ab8e0' : '#24164a', trim = ice ? '#ffffff' : '#e8c547';
    ell(ctx, 0, 0, 16 * z, 4.5 * z, 'rgba(0,0,0,.3)');
    ctx.save(); ctx.globalAlpha = .22 + .1 * Math.sin(now / 300); circ(ctx, 0, -32 * z, 30 * z, ice ? '#9fdcff' : '#a070ff'); ctx.restore();
    ctx.scale(f, 1); const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x * k * z, y * k * z, w * k * z, h * k * z); };
    const sw = Math.sin(tn / 400) * .5;
    r(-7 - sw, -22, 14 + sw * 2, 22, robe); r(-7, -22, 2, 22, robeD); r(5, -22, 2, 22, robeD); r(-1, -22, 2, 22, trim); r(-7 - sw, -2, 14 + sw * 2, 2, robeD);
    r(-5, -30, 10, 8, robe); r(-8, -30, 3, 6, robeD); r(5, -30, 3, 6, robeD);
    r(-3, -36, 6, 6, ice ? '#e8f0ff' : '#e8b98a'); r(-2, -34, 1, 1, ice ? '#2a6aa0' : '#222'); r(1, -34, 1, 1, ice ? '#2a6aa0' : '#222');
    if (ice) { r(-4, -38, 8, 2, '#ffffff'); for (const [x, h] of [[-4, 4], [-1.5, 6], [1, 5], [3, 4]]) r(x, -38 - h, 1, h, '#bfeaff'); r(-4, -36, 1, 8, '#e8f8ff'); r(3, -36, 1, 8, '#e8f8ff'); }
    else { r(-3, -32, 6, 4, '#e8e8e8'); r(-2, -28, 4, 2, '#e8e8e8'); r(-5, -42, 10, 6, robe); r(-2, -46, 4, 4, robe); r(-1, -48, 2, 2, robe); for (let s = 0; s < 4; s++) r(-6 + s * 4, -16 + (s % 2) * 6, 1, 1, '#e8c547'); }
    ctx.save(); ctx.translate(9 * k * z, -24 * k * z); ctx.rotate(lung ? .5 : .1); r(-.5, -12, 1, 26, ice ? '#d8f2ff' : '#5a3a1f');
    ctx.save(); ctx.globalAlpha = .5 + .3 * Math.sin(now / 150); circ(ctx, 0, -13 * k * z, 4.5 * k * z, ice ? '#9fdcff' : '#c070ff'); ctx.restore(); circ(ctx, 0, -13 * k * z, 2.2 * k * z, '#ffffff'); ctx.restore();
  } else if (t === 22) {
    const st = mv ? Math.floor(tn / 120) % 4 : 0; ell(ctx, 0, 0, 10 * z, 3 * z, 'rgba(0,0,0,.25)'); ctx.scale(f, 1);
    const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x * P, y * P, w * P, h * P); };
    ctx.strokeStyle = '#3f7a4a'; ctx.lineWidth = 3 * z; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-3 * P, -6 * P); ctx.quadraticCurveTo(-8 * P, -4 * P, -10 * P, -1 * P + Math.sin(tn / 200) * z * 2); ctx.stroke();
    r(-3, -6, 2, 6 - (st === 1 ? 1 : 0), '#3f7a4a'); r(1, -6, 2, 6 - (st === 3 ? 1 : 0), '#3f7a4a'); r(-3, -1, 3, 1, '#2a5232'); r(1, -1, 3, 1, '#2a5232');
    r(-4, -14, 8, 8, '#4f9a5a'); r(-2, -13, 4, 7, '#c8d890'); for (let i = 0; i < 3; i++) r(-2, -12 + i * 2, 4, .5, '#a8b870'); r(-4, -8, 8, 1, '#6b4a2b');
    r(-2, -19, 6, 5, '#4f9a5a'); r(3, -17, 3, 2, '#4f9a5a'); r(1, -18, 1, 1, '#ffd23a'); r(-2, -20, 5, 1, '#3f7a4a'); for (let i = 0; i < 3; i++) r(-3 + i * 2, -21 + (i % 2), 1, 1, '#c84a3a');
    ctx.save(); ctx.translate(4 * P, -10 * P); ctx.rotate(lung ? 1.4 : .2); r(-.4, -9, .8, 14, '#8a6a3a'); tri(ctx, -1.2 * P, -9 * P, 1.2 * P, -9 * P, 0, -12 * P, '#c8ced6'); ctx.restore();
  } else if (t === 23) {
    ell(ctx, 0, 0, 13 * z, 4 * z, 'rgba(0,0,0,.28)'); ctx.scale(f, 1);
    const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x * z, y * z, w * z, h * z); }, st = mv ? Math.floor(tn / 200) % 2 : 0;
    r(-9, -10, 7, 10 - st, '#7a7a6a'); r(2, -10, 7, 10 - (1 - st), '#7a7a6a'); r(-11, -32, 22, 22, '#8f8f7c'); r(-11, -32, 22, 3, '#b0b09a'); r(7, -30, 4, 20, '#6a6a5a');
    r(-15, -30, 5, 16, '#858572'); r(10, -30 + (lung ? -5 : 0), 5, 16, '#858572'); r(-8, -44, 16, 12, '#9a9a86'); r(-8, -44, 16, 2, '#c0c0aa');
    ctx.save(); ctx.globalAlpha = .7 + .3 * Math.sin(now / 200); r(-5, -39, 3, 2, '#6aff9a'); r(2, -39, 3, 2, '#6aff9a'); r(-3, -24, 6, 6, '#4aca7a'); ctx.restore();
    r(-11, -20, 22, 1, '#5f5f50'); r(-4, -28, 1, 6, '#5f5f50'); r(4, -14, 1, 4, '#5f5f50'); r(-11, -12, 6, 2, '#5f8a44'); r(6, -42, 2, 3, '#5f8a44');
  } else if (t === 24) {
    const k = 2.0, D = z * k; ell(ctx, 0, 0, 22 * z, 6 * z, 'rgba(0,0,0,.3)'); ctx.scale(f, 1);
    for (let i = 0; i < 5; i++) { const a = tn / 500 + i; ell(ctx, (-8 + i * 3) * D + Math.sin(a) * D, -2 * D - i * 1.5 * D, (9 - i) * D, 3.2 * D, i % 2 ? '#3f8a4a' : '#4f9a5a'); }
    const sw = Math.sin(tn / 300) * 1.5;
    ctx.fillStyle = '#4f9a5a'; ctx.fillRect(-3 * D, -22 * D + sw, 6 * D, 14 * D); ctx.fillStyle = '#d8d890'; ctx.fillRect(-1.5 * D, -21 * D + sw, 3 * D, 12 * D);
    ctx.fillStyle = '#3f8a4a'; ctx.beginPath(); ctx.ellipse(0, -24 * D + sw, 8 * D, 6 * D, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#c84a3a'; for (let i = -1; i <= 1; i++) ctx.fillRect(i * 4 * D - .8 * D, -27 * D + sw, 1.6 * D, 1.6 * D);
    ell(ctx, 1 * D, -24 * D + sw, 3.4 * D, 2.6 * D, '#5fb06a'); ctx.fillStyle = '#ffd23a'; ctx.fillRect(1.5 * D, -25 * D + sw, 1.2 * D, 1 * D); ctx.fillStyle = '#c84a3a'; ctx.fillRect(3.5 * D, -23 * D + sw, 2.5 * D, .5 * D);
    ctx.fillStyle = '#e8c547'; ctx.fillRect(-4 * D, -17 * D + sw, 8 * D, 1 * D);
    ctx.save(); ctx.translate(7 * D, -18 * D + sw); ctx.rotate(lung ? .6 : .15); ctx.fillStyle = '#6b4a2b'; ctx.fillRect(-.4 * D, -6 * D, .8 * D, 18 * D); ctx.save(); ctx.globalAlpha = .6 + .3 * Math.sin(now / 160); circ(ctx, 0, -7 * D, 2.5 * D, '#6aff9a'); ctx.restore(); circ(ctx, 0, -7 * D, 1.2 * D, '#e8ffe8'); ctx.restore();
  } else if (t === 26) {
    const b = Math.sin(tn / 250 + m.sp) * 2 * z; ell(ctx, 0, 0, 9 * z, 2.5 * z, 'rgba(0,0,0,.3)'); ctx.scale(f, 1); ctx.translate(0, b);
    for (let i = 0; i < 5; i++) { const a = tn / 200 + i * 1.3; ell(ctx, Math.sin(a) * 3 * z - 4 * z + i * 2 * z, -4 * z - i * .5 * z, 4 * z, 5 * z, 'rgba(20,10,30,.55)'); }
    ell(ctx, 0, -18 * z, 9 * z, 14 * z, '#1a1226'); ell(ctx, 0, -30 * z, 7 * z, 7 * z, '#1a1226'); ell(ctx, -2 * z, -22 * z, 4 * z, 8 * z, '#2a1e3a');
    ctx.strokeStyle = '#1a1226'; ctx.lineWidth = 3 * z; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(4 * z, -22 * z); ctx.quadraticCurveTo((lung ? 18 : 12) * z, -18 * z, (lung ? 20 : 12) * z, -10 * z); ctx.stroke();
    ctx.fillStyle = '#ff3a4a'; ctx.fillRect(1 * z, -32 * z, 2.5 * z, 1.6 * z); ctx.fillRect(5 * z, -32 * z, 2.5 * z, 1.6 * z);
  } else if (t === 28) {
    ctx.scale(f, 1); drawPeasantLike(z, tn, mv, lung);
  } else if (t === 29) {
    const b = Math.sin(tn / 350 + m.sp) * 3 * z; ctx.save(); ctx.globalAlpha = .5; ell(ctx, 0, 0, 8 * z, 2 * z, 'rgba(0,0,0,.3)'); ctx.restore(); ctx.scale(f, 1); ctx.translate(0, -8 * z + b);
    ctx.save(); ctx.globalAlpha = .78;
    ctx.fillStyle = '#9fe0b0'; ctx.beginPath(); ctx.moveTo(-9 * z, 0); for (let i = 0; i <= 6; i++) ctx.lineTo(-9 * z + i * 3 * z, (i % 2 ? -3 : 2) * z + Math.sin(tn / 150 + i) * z); ctx.lineTo(9 * z, -16 * z); ctx.quadraticCurveTo(0, -34 * z, -9 * z, -16 * z); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c8f5d8'; ctx.fillRect(-6 * z, -22 * z, 4 * z, 6 * z); ctx.restore();
    ctx.fillStyle = '#1a3a2a'; ctx.fillRect(-4 * z, -21 * z, 2.5 * z, 3 * z); ctx.fillRect(2 * z, -21 * z, 2.5 * z, 3 * z); ctx.fillRect(-1 * z, -15 * z, 3 * z, 2 * z);
    ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = z; ctx.beginPath(); ctx.moveTo(9 * z, -12 * z); ctx.lineTo(13 * z, -6 * z); ctx.stroke(); ctx.save(); ctx.globalAlpha = .6 + .3 * Math.sin(now / 120); circ(ctx, 13 * z, -3 * z, 4 * z, '#ffe27a'); ctx.restore(); circ(ctx, 13 * z, -3 * z, 1.8 * z, '#fff6c8');
  }
  ctx.restore();
}
function drawPeasantLike(z, tn, mv, lung) { // Mumie (ctx ist am Fußpunkt, gespiegelt)
  const P = 2.1 * z, r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x * P, y * P, w * P, h * P); }, st = mv ? Math.floor(tn / 180) % 4 : 0;
  ell(ctx, 0, 0, 8 * z, 3 * z, 'rgba(0,0,0,.25)');
  r(-3, -6, 2, 6 - (st === 1 ? 1 : 0), '#d8cca8'); r(1, -6, 2, 6 - (st === 3 ? 1 : 0), '#d8cca8');
  r(-4, -13, 8, 8, '#e8dcc0'); r(-6, -12, 2, 2, '#e8dcc0'); r(4, -12, 2, 2, '#e8dcc0'); r(-6, -12, 2, 2, '#e8dcc0');
  r(4, -12, lung ? 7 : 5, 2, '#e8dcc0'); r(-6, -11, lung ? -3 : -1, 2, '#e8dcc0');
  r(-3, -19, 6, 6, '#e8dcc0'); r(-2, -17, 1.2, 1.2, '#ffd23a'); r(1, -17, 1.2, 1.2, '#ffd23a');
  for (let i = 0; i < 7; i++) r(-4, -18 + i * 2.2, 8, .5, '#b8a880'); r(-1, -4, 1, 5, '#b8a880'); r(4.5, -10, 1, 3, '#e8dcc0');
}
const BOSS_BOX = { 18: [-40, -95, 40, 10], 21: [-50, -150, 50, 12], 24: [-55, -120, 60, 14], 27: [-50, -150, 50, 12] };
const _drawMonsterC = drawMonster;
drawMonster = function (m, X, Y, z, now) {
  if (m.t < T_NEW) return _drawMonsterC.apply(this, arguments);
  const big = BOSS(m.t), elite = !!m.elite && !big;
  if (!big) { // Normale Monster: gfx2 ruft das hier im Umriss-Puffer auf und malt Leiste und Namen selbst
    ctx.save(); if (elite && ctx.canvas === cv) { ctx.translate(X, Y); ctx.scale(1.25, 1.25); ctx.translate(-X, -Y); }
    drawNewMonster(m, X, Y, z, now); ctx.restore();
    if (m.carrier) { ctx.save(); ctx.globalAlpha = .6 + .3 * Math.sin(now / 150); circ(ctx, X, Y - MT[m.t].top * z * 1.6, 5 * z, '#d0a8ff'); ctx.restore(); circ(ctx, X, Y - MT[m.t].top * z * 1.6, 2.4 * z, '#ffffff'); }
    if (ctx.canvas === cv) drawMonsterBars(m, X, Y, z, now, false);
    return;
  }
  // Bosse
  if (!G2A.skip()) G2A.run(drawNewMonster, this, [m, X, Y, z, now], X, Y, z, BOSS_BOX[m.t] || [-50, -120, 50, 12]); else drawNewMonster(m, X, Y, z, now);
  if (m.sealed) {
    const R = 34 * z, cy = Y - 30 * z; ctx.save(); ctx.globalAlpha = .25 + .1 * Math.sin(now / 250);
    const g = ctx.createRadialGradient(X, cy, R * .3, X, cy, R * 1.4); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.8, 'rgba(190,220,255,.6)'); g.addColorStop(1, 'rgba(190,220,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X, cy, R * 1.4, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = .7; ctx.strokeStyle = '#e8f4ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X, cy, R * 1.2, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }
  drawMonsterBars(m, X, Y, z, now, true);
};
function drawMonsterBars(m, X, Y, z, now, big) {
  const elite = !!m.elite && !big, sc = elite ? 1.25 : 1, top = MT[m.t].top * z * sc;
  if (m.frozenUntil && now < m.frozenUntil || m.frozen) { ctx.save(); ctx.globalAlpha = .45; ell(ctx, X, Y - top * .4, (big ? 30 : 12) * z, (big ? 26 : 12) * z, '#9fdcff'); ctx.restore(); }
  if (now - (m.hitAt || 0) < 110) { ctx.save(); ctx.globalAlpha = .5; ell(ctx, X, Y - top * .45, (big ? 30 : 11) * z, (big ? 22 : 10) * z, '#fff'); ctx.restore(); }
  if (m.alertAt && now - m.alertAt < 900) { ctx.font = `700 ${18 * z}px "Pixelify Sans", monospace`; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.fillStyle = '#ff5a3a'; const yy = Y - top - 14 * z; ctx.strokeText('!', X, yy); ctx.fillText('!', X, yy); }
  if (m.hpPct < 100 || big || elite) {
    const bw = (big ? 80 : 26) * z, by = Y - top - (big ? 8 : 4) * z;
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(X - bw / 2 - 1, by - 1, bw + 2, 5 * z + 2);
    ctx.fillStyle = m.sealed ? '#bfeaff' : m.hpPct > 50 ? '#7bd35b' : m.hpPct > 25 ? '#f0c040' : '#e5533f'; ctx.fillRect(X - bw / 2, by, bw * clamp(m.hpPct, 0, 100) / 100, 5 * z);
    if (big || elite) { const lbl = (big ? MT[m.t].name : (window.eliteTag ? window.eliteTag(m) : 'Champion: ') + MT[m.t].name) + (m.sealed ? ' (versiegelt)' : ''); ctx.font = `700 ${(big ? 13 : 11) * z}px "Pixelify Sans", monospace`; ctx.textAlign = 'center'; ctx.fillStyle = big ? '#ffb27a' : '#ffd23a'; ctx.strokeStyle = 'rgba(0,0,0,.75)'; ctx.lineWidth = 3; ctx.strokeText(lbl, X, by - 4 * z); ctx.fillText(lbl, X, by - 4 * z); }
  }
  ctx.textAlign = 'left';
}

// ---------- Neue Objekte zeichnen ----------
OBJ[O.BUSH] = { ox: 0, oy: -6, c: mk(32, 38, g => { ell(g, 16, 34, 13, 3.5, 'rgba(0,0,0,.2)'); circ(g, 9, 26, 8, '#2b6a34'); circ(g, 23, 26, 8, '#2b6a34'); circ(g, 16, 20, 10, '#357a3e'); circ(g, 12, 18, 5, '#4a944f'); circ(g, 20, 16, 3, '#5aa85c'); }) };
OBJ[O.BERRY] = { ox: 0, oy: -6, c: mk(32, 38, g => { ell(g, 16, 34, 13, 3.5, 'rgba(0,0,0,.2)'); circ(g, 9, 26, 8, '#2b6a34'); circ(g, 23, 26, 8, '#2b6a34'); circ(g, 16, 20, 10, '#357a3e'); circ(g, 12, 18, 5, '#4a944f'); for (const [x, y] of [[10, 24], [18, 19], [23, 26], [14, 28], [21, 14], [8, 19]]) { circ(g, x, y, 2, '#c8304a'); g.fillStyle = '#ff9aaa'; g.fillRect(x - 1, y - 1, 1, 1); } }) };
OBJ[O.FERN] = { ox: 0, oy: -4, c: mk(32, 36, g => { g.strokeStyle = '#2f7a3a'; g.lineWidth = 2; g.lineCap = 'round'; for (const [ex, ey] of [[3, 18], [29, 18], [8, 8], [24, 8], [16, 4]]) { g.beginPath(); g.moveTo(16, 32); g.quadraticCurveTo((16 + ex) / 2, ey + 4, ex, ey); g.stroke(); } g.strokeStyle = '#4fa356'; g.lineWidth = 1; for (const [ex, ey] of [[5, 16], [27, 16], [10, 9], [22, 9]]) { g.beginPath(); g.moveTo(16, 30); g.quadraticCurveTo((16 + ex) / 2, ey + 4, ex, ey); g.stroke(); } }) };
OBJ[O.TGRASS] = { ox: 0, oy: -2, c: mk(32, 34, g => { for (let k = 0; k < 9; k++) { const x = 5 + k * 2.7, h = 10 + hash(k + 40) * 12; g.strokeStyle = k % 3 ? '#5f9a40' : '#78b555'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, 32); g.quadraticCurveTo(x + (k % 2 ? 3 : -3), 32 - h / 2, x + (k % 2 ? 4 : -2), 32 - h); g.stroke(); } g.fillStyle = '#d8c060'; g.fillRect(11, 12, 2, 3); g.fillRect(20, 10, 2, 3); }) };
OBJ[O.REED] = { ox: 0, oy: -10, c: mk(32, 42, g => { for (let k = 0; k < 6; k++) { const x = 7 + k * 3.6, h = 22 + hash(k + 70) * 12; g.strokeStyle = '#4a6a30'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, 40); g.lineTo(x + (k % 2 ? 2 : -1), 40 - h); g.stroke(); if (k % 2) { g.fillStyle = '#6b4a2b'; g.fillRect(x + 1, 40 - h - 1, 3, 7); } } }) };
OBJ[O.STUMP] = { ox: 0, oy: -2, c: mk(32, 34, g => { ell(g, 16, 30, 11, 3.5, 'rgba(0,0,0,.22)'); g.fillStyle = '#6b4a2b'; g.fillRect(8, 18, 16, 12); g.fillStyle = '#5a3d22'; g.fillRect(20, 18, 4, 12); ell(g, 16, 18, 8, 3.5, '#c9a46a'); g.strokeStyle = '#a07a48'; g.lineWidth = 1; g.beginPath(); g.ellipse(16, 18, 4.5, 2, 0, 0, Math.PI * 2); g.stroke(); g.fillStyle = '#4a8a3a'; g.fillRect(6, 27, 4, 3); }) };
OBJ[O.LOG] = { ox: 0, oy: -2, c: mk(32, 34, g => { ell(g, 16, 29, 14, 3, 'rgba(0,0,0,.22)'); g.fillStyle = '#6b4a2b'; g.fillRect(4, 19, 24, 9); g.fillStyle = '#5a3d22'; g.fillRect(4, 25, 24, 3); g.fillStyle = '#7e5a36'; g.fillRect(4, 19, 24, 2); ell(g, 28, 23.5, 3, 4.5, '#c9a46a'); g.fillStyle = '#4a8a3a'; g.fillRect(10, 17, 6, 2); circ(g, 12, 18, 1.5, '#d6453a'); }) };
OBJ[O.LILY] = { ox: 0, oy: 0, c: mk(32, 32, g => { ell(g, 12, 18, 7, 4, '#3f8a3a'); ell(g, 22, 22, 5, 3, '#4a9a42'); g.fillStyle = '#2f6a2a'; g.fillRect(12, 15, 1, 3); circ(g, 13, 16, 2.4, '#f4b8d0'); circ(g, 13, 16, 1, '#ffe27a'); }) };
OBJ[O.BONFIRE] = { ox: 0, oy: -4, c: mk(32, 36, g => { ell(g, 16, 31, 12, 3.5, 'rgba(0,0,0,.25)'); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28; circ(g, 16 + Math.cos(a) * 9, 28 + Math.sin(a) * 3, 2.4, '#7a7a72'); } g.fillStyle = '#5a3a1f'; g.fillRect(9, 25, 14, 3); g.fillRect(12, 22, 8, 3); tri(g, 10, 26, 16, 6, 22, 26, '#e8541d'); tri(g, 12, 26, 16, 12, 20, 26, '#f39c12'); tri(g, 14, 26, 16, 17, 18, 26, '#ffe27a'); }) };
OBJ[O.CART] = { ox: -4, oy: -10, c: mk(40, 42, g => { ell(g, 20, 38, 18, 3.5, 'rgba(0,0,0,.22)'); g.fillStyle = '#8a5a2b'; g.fillRect(4, 16, 30, 14); g.fillStyle = '#6b4325'; g.fillRect(4, 26, 30, 4); for (let x = 8; x < 34; x += 6) g.fillRect(x, 16, 1, 14); circ(g, 10, 32, 6, '#4a3020'); circ(g, 10, 32, 2, '#a07a48'); circ(g, 28, 32, 6, '#4a3020'); circ(g, 28, 32, 2, '#a07a48'); g.fillStyle = '#c9b48a'; g.fillRect(6, 10, 10, 7); g.fillStyle = '#b39d72'; g.fillRect(18, 12, 12, 5); g.fillStyle = '#d9b44a'; g.fillRect(9, 12, 3, 2); }) };
OBJ[O.OBELISK] = { ox: 0, oy: -34, c: mk(32, 66, g => { ell(g, 16, 62, 10, 3, 'rgba(0,0,0,.25)'); g.fillStyle = '#3a3448'; g.fillRect(8, 56, 16, 7); g.fillStyle = '#4a4260'; g.beginPath(); g.moveTo(10, 58); g.lineTo(12, 10); g.lineTo(16, 4); g.lineTo(20, 10); g.lineTo(22, 58); g.closePath(); g.fill(); g.fillStyle = '#5a5278'; g.fillRect(12, 12, 3, 44); g.fillStyle = '#c070ff'; for (let y = 18; y < 52; y += 9) { g.fillRect(15, y, 2, 4); } g.fillStyle = '#e8d0ff'; g.fillRect(15, 6, 2, 3); }) };
OBJ[O.ICECAVE] = { ox: -16, oy: -30, c: mk(64, 62, g => {
  ell(g, 32, 58, 30, 5, 'rgba(0,0,0,.3)');
  g.fillStyle = '#9fc8e0'; g.beginPath(); g.moveTo(0, 60); g.lineTo(4, 30); g.lineTo(14, 12); g.lineTo(30, 2); g.lineTo(46, 8); g.lineTo(58, 22); g.lineTo(64, 60); g.closePath(); g.fill();
  g.fillStyle = '#d8f2ff'; g.beginPath(); g.moveTo(14, 12); g.lineTo(30, 2); g.lineTo(42, 7); g.lineTo(26, 16); g.closePath(); g.fill(); g.beginPath(); g.moveTo(0, 60); g.lineTo(4, 30); g.lineTo(10, 34); g.lineTo(8, 60); g.fill();
  g.fillStyle = '#0c1a2a'; g.beginPath(); g.moveTo(18, 60); g.quadraticCurveTo(18, 26, 32, 24); g.quadraticCurveTo(46, 26, 46, 60); g.closePath(); g.fill();
  g.fillStyle = '#e8f8ff'; for (const [x, h] of [[21, 8], [26, 5], [31, 9], [36, 6], [41, 8]]) tri(g, x - 2, 27, x, 27 + h, x + 2, 27, '#e8f8ff');
  g.fillStyle = '#ffffff'; g.fillRect(6, 40, 3, 1); g.fillRect(52, 30, 2, 1); g.fillRect(28, 6, 4, 1);
}) };
OBJ[O.FORT] = { ox: -32, oy: -58, c: mk(96, 90, g => {
  ell(g, 48, 86, 46, 6, 'rgba(0,0,0,.25)');
  const pal = (x, w, h) => { for (let k = 0; k < w; k += 6) { const hh = h + (hash(x + k) * 6 | 0); g.fillStyle = k % 12 ? '#7a5230' : '#6b4728'; g.fillRect(x + k, 86 - hh, 6, hh); g.fillStyle = '#5a3a1f'; g.fillRect(x + k + 5, 86 - hh, 1, hh); tri(g, x + k, 86 - hh, x + k + 3, 80 - hh, x + k + 6, 86 - hh, '#8a6238'); } };
  pal(0, 30, 48); pal(66, 30, 48);
  g.fillStyle = '#6b4728'; g.fillRect(4, 8, 22, 34); g.fillRect(70, 8, 22, 34); g.fillStyle = '#5a3a1f'; for (let x = 4; x < 26; x += 6) g.fillRect(x, 2, 4, 8); for (let x = 70; x < 92; x += 6) g.fillRect(x, 2, 4, 8);
  g.fillStyle = '#3a2412'; g.fillRect(12, 18, 6, 8); g.fillRect(78, 18, 6, 8); g.fillStyle = '#ffb050'; g.fillRect(14, 20, 2, 4); g.fillRect(80, 20, 2, 4);
  g.fillStyle = '#5a3a1f'; g.fillRect(28, 26, 40, 60); g.fillStyle = '#2a1a0e'; g.beginPath(); g.moveTo(34, 86); g.lineTo(34, 44); g.quadraticCurveTo(48, 30, 62, 44); g.lineTo(62, 86); g.closePath(); g.fill();
  g.fillStyle = '#4a4a4a'; for (let x = 36; x < 62; x += 5) g.fillRect(x, 44, 2, 30);
  g.fillStyle = '#2a2a30'; g.fillRect(44, 0, 2, 28); g.fillStyle = '#1a1a1a'; g.beginPath(); g.moveTo(46, 2); g.lineTo(62, 6); g.lineTo(46, 12); g.fill(); g.fillStyle = '#e8e2cf'; g.fillRect(50, 5, 3, 3);
}) };
OBJ[O.TEMPLE] = { ox: -32, oy: -54, c: mk(96, 86, g => {
  ell(g, 48, 82, 46, 6, 'rgba(0,0,0,.25)');
  for (let s = 0; s < 4; s++) { g.fillStyle = s % 2 ? '#7a8a70' : '#8a9a80'; g.fillRect(6 + s * 3, 74 - s * 0, 84 - s * 6, 4); }
  g.fillStyle = '#8a9a80'; g.fillRect(14, 30, 68, 46); g.fillStyle = '#6a7a62'; g.fillRect(14, 30, 68, 3);
  for (const x of [16, 32, 58, 74]) { g.fillStyle = '#a0b098'; g.fillRect(x, 32, 7, 42); g.fillStyle = '#7a8a70'; g.fillRect(x + 5, 32, 2, 42); }
  g.fillStyle = '#7a8a70'; g.beginPath(); g.moveTo(8, 32); g.lineTo(48, 6); g.lineTo(88, 32); g.closePath(); g.fill(); g.fillStyle = '#5a6a52'; g.beginPath(); g.moveTo(20, 30); g.lineTo(48, 12); g.lineTo(76, 30); g.closePath(); g.fill();
  g.fillStyle = '#0c1a12'; g.fillRect(40, 46, 16, 28); g.beginPath(); g.arc(48, 46, 8, Math.PI, 0); g.fill();
  g.fillStyle = '#4a9a5a'; g.beginPath(); g.ellipse(48, 22, 6, 4, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#ffd23a'; g.fillRect(47, 21, 2, 2);
  g.fillStyle = '#4a7a3a'; for (const [x, y, w, h] of [[14, 40, 3, 20], [80, 36, 3, 28], [30, 30, 10, 3], [60, 28, 8, 3], [8, 70, 10, 4]]) g.fillRect(x, y, w, h);
  g.fillStyle = '#5a9a4a'; for (const [x, y] of [[15, 46], [81, 42], [81, 54], [32, 29]]) g.fillRect(x, y, 2, 2);
}) };
OBJ[O.TOWER] = { ox: -16, oy: -104, c: mk(64, 136, g => {
  ell(g, 32, 132, 28, 5, 'rgba(0,0,0,.28)');
  g.fillStyle = '#4a4262'; g.fillRect(12, 30, 40, 102); g.fillStyle = '#5a5278'; g.fillRect(12, 30, 12, 102); g.fillStyle = '#3a3450'; g.fillRect(44, 30, 8, 102);
  for (let y = 36; y < 130; y += 8) { g.fillStyle = '#3a3450'; g.fillRect(12, y, 40, 1); for (let x = 12 + ((y / 8) % 2) * 6; x < 52; x += 12) g.fillRect(x, y, 1, 8); }
  g.fillStyle = '#5a5278'; g.fillRect(8, 26, 48, 6); g.fillStyle = '#2a2440'; g.beginPath(); g.moveTo(6, 28); g.lineTo(32, 0); g.lineTo(58, 28); g.closePath(); g.fill(); g.fillStyle = '#3a3058'; g.beginPath(); g.moveTo(6, 28); g.lineTo(32, 0); g.lineTo(32, 28); g.closePath(); g.fill();
  g.fillStyle = '#e8c547'; g.fillRect(31, 0, 2, 6); g.fillStyle = '#fff0a0'; g.fillRect(30, 0, 4, 2);
  for (const y of [46, 72, 96]) { g.fillStyle = '#1a1428'; g.fillRect(28, y, 8, 12); g.beginPath(); g.arc(32, y, 4, Math.PI, 0); g.fill(); g.fillStyle = '#c070ff'; g.fillRect(30, y + 2, 4, 8); }
  g.fillStyle = '#0c0a18'; g.fillRect(24, 110, 16, 22); g.beginPath(); g.arc(32, 110, 8, Math.PI, 0); g.fill();
  g.fillStyle = '#e8d0ff'; for (const [x, y] of [[18, 40], [46, 60], [16, 88], [48, 112], [20, 120]]) g.fillRect(x, y, 1, 1);
}) };

// ---------- Rätsel-Elemente, Dungeon-Stimmung und Geschosse zeichnen ----------
window.afterGround2 = function (cam, now) {
  if (scene === 'world') {
    const cat = me.side && me.side.mila;
    if (cat && cat.s === 0 && cat.on && !cat.v) { const z = cam.zoom, X = CAT_SPOT.x * cam.s - cam.cx, Y = CAT_SPOT.y * cam.s - cam.cy, b = Math.abs(Math.sin(now / 300)) * 2 * z; ell(ctx, X, Y, 6 * z, 2 * z, 'rgba(0,0,0,.25)'); ell(ctx, X, Y - 5 * z - b, 6 * z, 4 * z, '#e8a04a'); circ(ctx, X + 5 * z, Y - 10 * z - b, 3.5 * z, '#e8a04a'); tri(ctx, X + 3 * z, Y - 12 * z - b, X + 4 * z, Y - 16 * z - b, X + 6 * z, Y - 13 * z - b, '#c8802a'); tri(ctx, X + 5.5 * z, Y - 13 * z - b, X + 7.5 * z, Y - 16 * z - b, X + 8 * z, Y - 12 * z - b, '#c8802a'); ctx.fillStyle = '#222'; ctx.fillRect(X + 5.5 * z, Y - 11 * z - b, z, z); ctx.strokeStyle = '#e8a04a'; ctx.lineWidth = 2 * z; ctx.beginPath(); ctx.moveTo(X - 5 * z, Y - 6 * z - b); ctx.quadraticCurveTo(X - 10 * z, Y - 10 * z, X - 8 * z, Y - 16 * z + Math.sin(now / 200) * 2 * z); ctx.stroke(); }
    return;
  }
  if (scene !== 'dungeon' || !dungeon) return;
  const s = cam.s, z = cam.zoom, th = dungeon.def.theme;
  if (THEME_TINT[th]) { ctx.save(); ctx.fillStyle = THEME_TINT[th]; ctx.globalCompositeOperation = 'overlay'; ctx.fillRect(0, 0, vw, vh); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = THEME_TINT[th]; ctx.globalAlpha = .6; ctx.fillRect(0, 0, vw, vh); ctx.restore(); }
  if (!dungeon.puz) return;
  for (const p of dungeon.puz) {
    const X = p.x * s - cam.cx + s / 2, Y = p.y * s - cam.cy + s / 2;
    if (X < -80 || Y < -80 || X > vw + 80 || Y > vh + 80) continue;
    if (p.k === 'rune') {
      const lit = p.done, c = RUNE_COL[p.sym];
      ctx.save(); ctx.globalAlpha = lit ? .55 + .2 * Math.sin(now / 200) : .25; circ(ctx, X, Y, 16 * z, c); ctx.restore();
      ctx.fillStyle = '#4a4a5a'; ctx.beginPath(); ctx.ellipse(X, Y, 12 * z, 7 * z, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#6a6a7a'; ctx.beginPath(); ctx.ellipse(X, Y - 1.5 * z, 11 * z, 5.5 * z, 0, 0, Math.PI * 2); ctx.fill();
      ctx.font = `700 ${12 * z}px "Pixelify Sans", monospace`; ctx.textAlign = 'center'; ctx.fillStyle = lit ? '#ffffff' : c; ctx.fillText(RUNE_SYM[p.sym], X, Y + 2.5 * z); ctx.textAlign = 'left';
    } else if (p.k === 'tablet') {
      ell(ctx, X, Y + 6 * z, 10 * z, 3 * z, 'rgba(0,0,0,.3)'); ctx.fillStyle = '#7a8a96'; ctx.fillRect(X - 8 * z, Y - 18 * z, 16 * z, 24 * z); ctx.fillStyle = '#9aaab6'; ctx.fillRect(X - 8 * z, Y - 18 * z, 16 * z, 2 * z);
      ctx.fillStyle = '#bfeaff'; for (let k = 0; k < 4; k++) ctx.fillRect(X - 5 * z + k * 3 * z, Y - 12 * z, 2 * z, 2 * z); ctx.fillStyle = '#5a6a76'; for (let k = 0; k < 3; k++) ctx.fillRect(X - 5 * z, Y - 7 * z + k * 3 * z, 10 * z, 1 * z);
    } else if (p.k === 'cage') {
      ell(ctx, X, Y + 6 * z, 12 * z, 3.5 * z, 'rgba(0,0,0,.3)');
      if (!p.done) drawPeasant(X, Y + 4 * z, z * .9, { col: '#8a7a5a', hair: '#5a3a1f', face: 1 }, 0);
      ctx.fillStyle = '#5a3a1f'; ctx.fillRect(X - 12 * z, Y + 3 * z, 24 * z, 3 * z); ctx.fillRect(X - 12 * z, Y - 30 * z, 24 * z, 3 * z);
      ctx.fillStyle = p.done ? 'rgba(80,80,80,.5)' : '#4a4a4a'; for (let k = 0; k < 6; k++) ctx.fillRect(X - 11 * z + k * 4.4 * z, Y - 28 * z, 1.6 * z, p.done ? 10 * z : 31 * z);
    } else if (p.k === 'lever') {
      ell(ctx, X, Y + 4 * z, 9 * z, 3 * z, 'rgba(0,0,0,.3)'); ctx.fillStyle = '#5a5a4a'; ctx.fillRect(X - 7 * z, Y - 4 * z, 14 * z, 8 * z); ctx.fillStyle = '#7a7a6a'; ctx.fillRect(X - 7 * z, Y - 4 * z, 14 * z, 2 * z);
      ctx.save(); ctx.translate(X, Y - 2 * z); ctx.rotate(p.on ? .7 : -.7); ctx.fillStyle = '#8a6a3a'; ctx.fillRect(-1 * z, -14 * z, 2 * z, 14 * z); circ(ctx, 0, -14 * z, 2.6 * z, '#c84a3a'); ctx.restore();
      ctx.font = `700 ${9 * z}px "Pixelify Sans", monospace`; ctx.textAlign = 'center'; ctx.fillStyle = '#e8e2cf'; ctx.fillText(String(p.i + 1), X, Y + 3 * z); ctx.textAlign = 'left';
    } else if (p.k === 'panel') {
      for (let k = 0; k < 4; k++) { const lx = X + (k - 1.5) * 14 * z, on = dungeon.lamps[k]; ctx.fillStyle = '#3a3a30'; ctx.fillRect(lx - 5 * z, Y - 14 * z, 10 * z, 16 * z); if (on) { ctx.save(); ctx.globalAlpha = .45 + .2 * Math.sin(now / 200 + k); circ(ctx, lx, Y - 8 * z, 10 * z, '#6aff9a'); ctx.restore(); } circ(ctx, lx, Y - 8 * z, 3.5 * z, on ? '#c8ffd8' : '#2a3a2a'); ctx.fillStyle = '#e8e2cf'; ctx.font = `700 ${8 * z}px "Pixelify Sans", monospace`; ctx.textAlign = 'center'; ctx.fillText(String(k + 1), lx, Y + 1 * z); ctx.textAlign = 'left'; }
    } else if (p.k === 'altar') {
      ell(ctx, X, Y + 6 * z, 13 * z, 4 * z, 'rgba(0,0,0,.3)'); ctx.fillStyle = '#4a4262'; ctx.fillRect(X - 11 * z, Y - 10 * z, 22 * z, 16 * z); ctx.fillStyle = '#6a5a8a'; ctx.fillRect(X - 12 * z, Y - 12 * z, 24 * z, 4 * z);
      for (let k = 0; k < 3; k++) { const cx2 = X + (k - 1) * 7 * z, has = k < dungeon.crystals; if (has) { ctx.save(); ctx.globalAlpha = .5 + .3 * Math.sin(now / 150 + k); circ(ctx, cx2, Y - 16 * z, 6 * z, '#c070ff'); ctx.restore(); } tri(ctx, cx2 - 2.5 * z, Y - 12 * z, cx2, Y - 20 * z, cx2 + 2.5 * z, Y - 12 * z, has ? '#e8d0ff' : '#3a3450'); }
    }
  }
};
const _drawParticlesC = drawParticles;
drawParticles = function (now, cam) {
  const r = _drawParticlesC.apply(this, arguments);
  const s = cam.s;
  for (let i = bolts.length - 1; i >= 0; i--) {
    const b = bolts[i], k = (now - b.t) / 260; if (k > 1) { bolts.splice(i, 1); continue; }
    if (TP.on) TP.at(b.y0 + (b.y1 - b.y0) * k, null, b.x0 + (b.x1 - b.x0) * k);
    const x = (b.x0 + (b.x1 - b.x0) * k) * s - cam.cx, y = (b.y0 + (b.y1 - b.y0) * k) * s - cam.cy - Math.sin(k * Math.PI) * 14 * cam.zoom;
    const col = { arrow: '#e8e2cf', frost: '#9fdcff', ghost: '#9fe0b0', arcane: '#c070ff' }[b.k];
    if (b.k === 'arrow') { const a = Math.atan2(b.y1 - b.y0, b.x1 - b.x0); ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = '#6b4a2b'; ctx.fillRect(-8 * cam.zoom, -.7 * cam.zoom, 12 * cam.zoom, 1.4 * cam.zoom); ctx.fillStyle = col; ctx.fillRect(4 * cam.zoom, -1.5 * cam.zoom, 3 * cam.zoom, 3 * cam.zoom); ctx.restore(); }
    else { ctx.save(); ctx.globalAlpha = .4; circ(ctx, x, y, 9 * cam.zoom, col); ctx.restore(); circ(ctx, x, y, 4 * cam.zoom, col); circ(ctx, x, y, 2 * cam.zoom, '#ffffff'); }
  }
  // Partikel der neuen Dungeons
  if (scene === 'dungeon' && dungeon && !g2low()) {
    const th = dungeon.def.theme, rx = () => me.x + rnd(-14, 14), ry = () => me.y + rnd(-9, 9);
    if (th === 'frost' && Math.random() < .25) spawnPart('mote', rx(), ry() - 4, { vx: rnd(-.2, .2), vy: rnd(.3, .8), life: 6, glow: .6 });
    if (th === 'temple' && Math.random() < .04) spawnPart('wisp', rx(), ry(), { life: 6, glow: 1 });
    if (th === 'tower' && Math.random() < .08) spawnPart('spark', rx(), ry(), { vx: rnd(-.3, .3), vy: -rnd(.2, .6), life: 2, glow: .8 });
  }
  return r;
};

// Rätsel-Fortschritt als kleine Anzeige oben in der Mitte
setInterval(() => {
  let b = document.getElementById('pzst');
  const show = scene === 'dungeon' && dungeon && dungeon.sealed;
  if (!show) { if (b) b.hidden = true; return; }
  if (!b) { b = document.createElement('div'); b.id = 'pzst'; document.getElementById('game').append(b); }
  b.hidden = false; b.textContent = '🔒 ' + puzzleStatus();
}, 400);
