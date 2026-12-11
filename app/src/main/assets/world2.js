'use strict';
// ================= Die neuen Länder (v1.0.19) =================
// Die Karte ist viermal so groß. Die alte Insel bleibt, wo sie war; im Süden liegt der Smaragddschungel,
// im Osten die Kristallöde und im Südosten die Frostlande. Läuft direkt nach content.js.

// ---------- Neue Objekte ----------
Object.assign(O, { SPINE: 60, ICEROCK: 61, JTREE: 62, JFLOWER: 63, CRYSTAL: 64, CSHARD: 65, OBSID: 66, IDOL: 67, SNOWPILE: 68, WAYSTONE: 69,
  N_ORE: 70, N_LOG: 71, N_HERB: 72, N_BERRY: 73, N_SHROOM: 74, N_PRISM: 75, N_ICE: 76, N_GOLD: 77, C_CHEST: 81, C_BENCH: 82, C_FLAG: 83, C_TROPHY: 84 });
for (const o of [O.JFLOWER, O.CSHARD, O.SNOWPILE]) ODECO.add(o);
for (const o of [O.SPINE, O.JTREE, O.JFLOWER]) SWAY.add(o);

// ---------- Monster der neuen Länder ----------
const T2 = MT.length;
MT.push(
  // Smaragddschungel (T2 .. T2+2)
  { name: 'Dschungelpanther', pl: 'Dschungelpanther', hp: 430, dmg: 46, spd: 3.9, aggro: 7, reach: 1.0, cd: 1050, xp: 220, respawn: 26000, gold: [24, 44], loot: .32, tier: 4, leash: 15, top: 26, lv: 20 },
  { name: 'Giftspucker', pl: 'Giftspucker', hp: 300, dmg: 38, spd: 1.2, aggro: 7.5, reach: 4.6, cd: 1800, xp: 200, respawn: 26000, gold: [22, 40], loot: .32, tier: 4, leash: 8, top: 34, ranged: 'ghost', lv: 21 },
  { name: 'Götzenwächter', pl: 'Götzenwächter', hp: 760, dmg: 58, spd: 1.7, aggro: 5.5, reach: 1.2, cd: 1650, xp: 330, respawn: 30000, gold: [30, 56], loot: .36, tier: 4, leash: 12, top: 44, lv: 23 },
  // Kristallöde (T2+3 .. T2+5)
  { name: 'Kristallkrabbler', pl: 'Kristallkrabbler', hp: 580, dmg: 58, spd: 3.5, aggro: 6.5, reach: 1.0, cd: 1000, xp: 300, respawn: 26000, gold: [30, 54], loot: .34, tier: 5, leash: 14, top: 22, lv: 26 },
  { name: 'Splittergeist', pl: 'Splittergeister', hp: 450, dmg: 54, spd: 2.6, aggro: 8, reach: 4.6, cd: 1700, xp: 290, respawn: 26000, gold: [30, 52], loot: .34, tier: 5, leash: 13, top: 36, ranged: 'arcane', lv: 27 },
  { name: 'Prismagolem', pl: 'Prismagolems', hp: 1100, dmg: 72, spd: 1.6, aggro: 5.5, reach: 1.25, cd: 1700, xp: 440, respawn: 32000, gold: [40, 70], loot: .38, tier: 5, leash: 12, top: 46, lv: 29 },
  // Frostlande (T2+6 .. T2+8)
  { name: 'Schneewolf', pl: 'Schneewölfe', hp: 740, dmg: 72, spd: 3.8, aggro: 7.5, reach: 1.0, cd: 1050, xp: 400, respawn: 26000, gold: [38, 66], loot: .34, tier: 5, leash: 16, top: 24, lv: 32 },
  { name: 'Eishexe', pl: 'Eishexen', hp: 820, dmg: 76, spd: 2.5, aggro: 8, reach: 4.8, cd: 1750, xp: 460, respawn: 28000, gold: [42, 72], loot: .36, tier: 5, leash: 13, top: 38, ranged: 'frost', lv: 34 },
  { name: 'Yeti', pl: 'Yetis', hp: 1500, dmg: 94, spd: 2.3, aggro: 6.5, reach: 1.3, cd: 1500, xp: 620, respawn: 34000, gold: [55, 95], loot: .4, tier: 5, leash: 13, top: 50, lv: 36 },
  // Herren der Länder (T2+9 .. T2+11), draußen in der Welt
  { name: 'Tzaka der Dschungelkönig', pl: 'Dschungelkönige', hp: 9500, dmg: 70, spd: 2.9, aggro: 9, reach: 1.9, cd: 1250, xp: 4200, respawn: 600000, gold: [500, 800], loot: 1, tier: 5, leash: 16, top: 64, boss: true, lv: 26 },
  { name: 'Kristallkoloss', pl: 'Kristallkolosse', hp: 15000, dmg: 92, spd: 1.7, aggro: 9, reach: 2.1, cd: 1600, xp: 6500, respawn: 600000, gold: [700, 1100], loot: 1, tier: 5, leash: 16, top: 84, boss: true, lv: 32 },
  { name: 'Frostwyrm Skadi', pl: 'Frostwyrme', hp: 22000, dmg: 118, spd: 2.4, aggro: 10, reach: 2.2, cd: 1450, xp: 9500, respawn: 600000, gold: [1000, 1500], loot: 1, tier: 5, leash: 18, top: 78, boss: true, lv: 40 },
  // Dungeon-Bosse (T2+12 .. T2+14)
  { name: 'Hohepriesterin Ixal', pl: 'Hohepriesterinnen', hp: 7500, dmg: 76, spd: 2.3, aggro: 10, reach: 4.6, cd: 1500, xp: 3800, respawn: 1e12, gold: [450, 700], loot: 1, tier: 5, leash: 20, top: 72, boss: true, ranged: 'ghost', lv: 25 },
  { name: 'Der Prismenfürst', pl: 'Prismenfürsten', hp: 11000, dmg: 96, spd: 2.2, aggro: 10, reach: 1.9, cd: 1350, xp: 5600, respawn: 1e12, gold: [650, 950], loot: 1, tier: 5, leash: 20, top: 78, boss: true, lv: 31 },
  { name: 'Gletscherkönig Hrim', pl: 'Gletscherkönige', hp: 16000, dmg: 122, spd: 2.0, aggro: 10, reach: 2.0, cd: 1500, xp: 8200, respawn: 1e12, gold: [900, 1300], loot: 1, tier: 5, leash: 20, top: 84, boss: true, lv: 38 },
);

// ---------- Orte ----------
// Feinschliff der Werte: Kämpfe in den neuen Ländern sollen ein paar Hiebe länger dauern und spürbar wehtun
for (let i = T2; i < T2 + 15; i++) { const m = MT[i], boss = i >= T2 + 9; m.hp = Math.round(m.hp * (boss ? 2.1 : 2.4)); m.dmg = Math.round(m.dmg * (boss ? 2.7 : 2.85)); }
const LAND2 = {
  towns: [
    { name: 'Lianenheim', x: 58, y: 128, b: BI.JUNGLE, scout: 'Wirtin Naya', sub: 'Baumhausstadt im Dschungel', merchant: 'Händler Pako', smith: 'Schmiedin Tula', greif: 'Greifenmeister Ruk' },
    { name: 'Prismafurt', x: 172, y: 44, b: BI.CRYSTAL, scout: 'Wirt Lumen', sub: 'Glasbläserstadt in der Kristallöde', merchant: 'Händlerin Vira', smith: 'Schmied Kor', greif: 'Greifenmeisterin Sela' },
    { name: 'Eiswacht', x: 188, y: 140, b: BI.FROST, scout: 'Wirtin Gunda', sub: 'Letzte Festung vor dem ewigen Eis', merchant: 'Händler Sven', smith: 'Schmiedin Hild', greif: 'Greifenmeister Björn' },
  ],
  camps: [
    { name: 'Dschungelposten', x: 22, y: 150, b: BI.JUNGLE, scout: 'Kundschafter Imo' },
    { name: 'Flusslager', x: 100, y: 170, b: BI.JUNGLE, scout: 'Fährfrau Lita' },
    { name: 'Splitterrast', x: 150, y: 18, b: BI.CRYSTAL, scout: 'Kristallsucher Dax' },
    { name: 'Himmelsblick', x: 226, y: 62, b: BI.CRYSTAL, scout: 'Sternguckerin Ona' },
    { name: 'Tauwetterlager', x: 150, y: 118, b: BI.FROST, scout: 'Pelzjäger Arvid' },
    { name: 'Gletscherlager', x: 230, y: 170, b: BI.FROST, scout: 'Bergführerin Solveig' },
  ],
  shrines: [{ x: 34, y: 116, b: BI.JUNGLE }, { x: 212, y: 22, b: BI.CRYSTAL }, { x: 234, y: 118, b: BI.FROST }],
  dungeons: [
    { id: 8, name: 'Götzentempel', sub: 'Dungeon · ab Stufe 22', lvl: 22, x: 18, y: 176, link: [22, 154], theme: 'temple', mobs: [T2, T2 + 2, T2 + 1], boss: T2 + 12, tier: 4, ent: O.TEMPLE, puzzle: 'levers' },
    { id: 9, name: 'Prismaturm', sub: 'Dungeon · ab Stufe 28', lvl: 28, x: 236, y: 26, link: [226, 58], theme: 'tower', mobs: [T2 + 3, T2 + 5, T2 + 4], boss: T2 + 13, tier: 5, ent: O.TOWER, puzzle: 'crystals' },
    { id: 10, name: 'Gletscherspalte', sub: 'Dungeon · ab Stufe 34', lvl: 34, x: 160, y: 176, link: [184, 149], theme: 'frost', mobs: [T2 + 6, T2 + 8, T2 + 7], boss: T2 + 14, tier: 5, ent: O.ICECAVE, puzzle: 'runes' },
  ],
  // Felder der drei Herren
  lords: [{ t: T2 + 9, x: 96, y: 140, b: BI.JUNGLE, where: 'im Smaragddschungel' }, { t: T2 + 10, x: 204, y: 76, b: BI.CRYSTAL, where: 'in der Kristallöde' }, { t: T2 + 11, x: 224, y: 146, b: BI.FROST, where: 'in den Frostlanden' }],
};

(function buildLand2() {
  const isNew = (x, y) => (x >= W0 || y >= H0) && x < W1 && y < H1;
  // ---------- Gelände ----------
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!isNew(x, y)) continue;
    const i = idx(x, y), wob = (noise(x, y, 11, 104) - .5) * 16;
    let b;
    if (x >= W0 && y + wob < H0 + 4) b = BI.CRYSTAL;
    else if (y >= H0 && x + wob < W0 + 4) b = BI.JUNGLE;
    else if (x >= W0 && y >= H0) b = BI.FROST;
    else b = x < W0 ? BI.JUNGLE : BI.CRYSTAL;
    const eb = Math.min(W1 - 1 - x, H1 - 1 - y, x < W0 ? x : 99, y < H0 ? y : 99);
    let e = .5 * noise(x, y, 18, 101) + .3 * noise(x, y, 7, 102) + .2 * noise(x, y, 3, 103) + .24 - Math.max(0, (13 - eb) / 13) * .62;
    // Flüsse zwischen den Ländern
    if (x >= W0 + 5 && Math.abs(y + wob - (H0 + 4)) < 2.3) e = 0;
    if (y >= H0 + 5 && Math.abs(x + wob - (W0 + 4)) < 2.3) e = 0;
    biome[i] = b; distN[i] = b === BI.JUNGLE ? 1.05 : b === BI.CRYSTAL ? 1.25 : 1.45;
    let g, o = O.NONE;
    const r = h2(x, y, 9), r2 = h2(x, y, 4), r3 = h2(x, y, 3);
    if (e < .3) g = (b === BI.FROST && e > .22) ? G.ICE : G.WATER;
    else if (b === BI.JUNGLE) {
      g = e < .335 ? G.SAND : noise(x, y, 5, 111) > .74 ? G.SWAMP : G.JUNGLE;
      if (g === G.JUNGLE) { if (noise(x, y, 5, 120) > .46 && r > .34) o = r > .82 ? O.PALM : O.JTREE; else if (r2 > .93) o = r3 > .6 ? O.FERN : r3 > .3 ? O.JFLOWER : O.BUSH; else if (r2 < .012) o = O.IDOL; else if (r3 > .975) o = O.TGRASS; }
      else if (g === G.SWAMP && r2 > .9) o = O.REED;
    } else if (b === BI.CRYSTAL) {
      g = noise(x, y, 5, 112) > .63 ? G.CRACK : G.CRYS;
      if (r2 > .955) o = O.CRYSTAL; else if (r2 > .92) o = O.CSHARD; else if (r3 > .975) o = O.OBSID; else if (r3 < .004) o = O.OBELISK;
    } else {
      g = noise(x, y, 6, 113) > .7 ? G.ICE : G.SNOW;
      if (g === G.SNOW) { if (noise(x, y, 5, 121) > .5 && r > .32) o = O.SPINE; else if (r2 > .972) o = O.ICEROCK; else if (r2 > .94) o = O.SNOWPILE; else if (r3 > .988) o = O.DEAD; }
      else if (r2 > .975) o = O.ICEROCK;
    }
    ground[i] = g; obj[i] = (GBLOCK.has(g) || g === G.SAND) ? O.NONE : o;
  }
  // ---------- Plätze freiräumen ----------
  const L = LAND2;
  for (const t of L.towns) clearArea(t.x, t.y, 10, t.b);
  for (const c of L.camps) clearArea(c.x, c.y, 3, c.b);
  for (const s of L.shrines) clearArea(s.x, s.y, 2, s.b);
  for (const d of L.dungeons) { clearArea(d.x, d.y, 3, d.b = biome[idx(d.x, d.y)] === BI.SEA ? BI.JUNGLE : biome[idx(d.x, d.y)]); }
  for (const f of L.lords) clearArea(f.x, f.y, 6, f.b);
  // ---------- Straßen ----------
  const roads = [
    [64, 92, 59, 118], [52, 131, 25, 149], [66, 132, 98, 168], [36, 118, 50, 126], [22, 154, 18, 177], [67, 128, 92, 139],
    [124, 48, 163, 45], [172, 35, 152, 21], [181, 46, 223, 61], [210, 24, 180, 40], [226, 58, 236, 27], [179, 52, 200, 74],
    [174, 53, 187, 130], [67, 134, 147, 119], [153, 120, 180, 137], [197, 143, 227, 168], [184, 149, 161, 177], [197, 138, 232, 120], [197, 141, 219, 146],
  ];
  for (const [a, b, c, d] of roads) road(a, b, c, d);
  // ---------- Städte ----------
  for (const t of L.towns) {
    const tx = t.x, ty = t.y, base = BIOME_GROUND[t.b];
    for (let y = ty - 9; y <= ty + 9; y++) for (let x = tx - 9; x <= tx + 9; x++) {
      if (!inB(x, y) || Math.hypot(x - tx, y - ty) > 8.6) continue;
      const i = idx(x, y); if (ground[i] === G.PATH || ground[i] === G.BRIDGE) { obj[i] = O.NONE; continue; }
      ground[i] = Math.abs(x - tx) <= 3 && Math.abs(y - ty) <= 3 ? G.PLAZA : base; obj[i] = O.NONE;
    }
    put(tx, ty, O.WELL);
    t.houses = [[tx - 7, ty - 6], [tx + 4, ty - 6], [tx - 7, ty + 4], [tx + 4, ty + 4]];
    for (const [hx, hy] of t.houses) for (let y = hy; y < hy + 2; y++) for (let x = hx; x < hx + 3; x++) put(x, y, (x === hx && y === hy) ? O.HOUSE : O.HPART);
    put(tx + 2, ty - 3, O.STALL); put(tx + 3, ty - 3, O.SPART); put(tx - 3, ty + 2, O.ANVIL);
    for (const [x, y] of [[tx - 4, ty - 4], [tx + 4, ty - 3], [tx - 4, ty + 4], [tx + 3, ty + 3], [tx, ty - 7], [tx, ty + 7]]) put(x, y, O.LANTERN);
    put(tx + 6, ty - 3, O.BARREL); put(tx + 6, ty + 2, O.CRATE); put(tx - 8, ty - 1, O.HAY);
    const deco = t.b === BI.JUNGLE ? O.PALM : t.b === BI.CRYSTAL ? O.CRYSTAL : O.SPINE;
    for (const [x, y] of [[tx - 8, ty + 3], [tx + 8, ty - 1], [tx - 2, ty + 8], [tx + 3, ty - 8]]) if (ground[idx(x, y)] === base) put(x, y, deco);
    TOWNS.push(t);
    CAMPS.push({ name: t.name, x: tx, y: ty, b: t.b, scout: t.scout, town: t, r: 8.2, sub: t.sub });
    const k = TOWNS.length - 1, ci = CAMPS.length - 1;
    NPCS.push({ id: 'scout' + ci, name: t.scout, x: tx + 1.5, y: ty + 1.5, kind: 'scout', camp: ci, lines: ['Ein warmes Bett und eine heiße Suppe, mehr braucht ein Ritter nicht.', 'Fällst du da draußen, wachst du hier wieder auf.', 'So weit vom alten Dorf waren bisher nur wenige.'] });
    NPCS.push({ id: 'tm' + k, name: t.merchant, x: tx + 3, y: ty - 1.6, kind: 'merchant', lines: ['Waren aus aller Welt!', 'So etwas findest du auf der alten Insel nicht.'] });
    NPCS.push({ id: 'ts' + k, name: t.smith, x: tx - 3.5, y: ty + 3.6, kind: 'smith', lines: ['Mein Feuer brennt heißer als jedes andere.'] });
    NPCS.push({ id: 'tg' + k, name: t.greif, x: tx - 2, y: ty - 2.4, kind: 'travel', lines: ['Mein Greif fliegt dich überall hin.'] });
  }
  // ---------- Lager, Schreine, Dungeons ----------
  for (const c of L.camps) {
    put(c.x, c.y, O.CAMPFIRE); put(c.x + 1, c.y - 2, O.TENT); put(c.x + 2, c.y - 2, O.TPART); put(c.x - 2, c.y - 1, O.WAYSTONE);
    CAMPS.push(c); const ci = CAMPS.length - 1;
    NPCS.push({ id: 'scout' + ci, name: c.scout, x: c.x - .5, y: c.y + 1.5, kind: 'scout', camp: ci, lines: ['Setz dich ans Feuer und ruh dich aus.', 'Hier draußen ist man nie ganz allein.', 'Die Herren dieser Länder dulden keine Fremden.'] });
  }
  for (const s of L.shrines) { s.i = SHRINES.length; put(s.x, s.y, O.SHRINE); SHRINES.push(s); }
  for (const d of L.dungeons) {
    for (let y = d.y - 2; y <= d.y + 1; y++) for (let x = d.x - 2; x <= d.x + 2; x++) if (inB(x, y)) obj[idx(x, y)] = O.NONE;
    put(d.x, d.y, d.ent);
    if (d.ent === O.TOWER) { put(d.x - 2, d.y + 1, O.OBELISK); put(d.x + 2, d.y + 1, O.OBELISK); }
    if (d.ent === O.TEMPLE) { put(d.x - 2, d.y + 1, O.IDOL); put(d.x + 2, d.y + 1, O.IDOL); }
    lights.push({ x: d.x + .5, y: d.y + .6, r: 3.6, flick: true, col: { frost: '150,210,255', temple: '120,255,170', tower: '200,140,255' }[d.theme] });
    DUNGEONS.push(d);
  }
  // ---------- Gegner ----------
  const mix = { [BI.JUNGLE]: [0, 0, 1, 2], [BI.CRYSTAL]: [3, 3, 4, 5], [BI.FROST]: [6, 6, 7, 8] };
  for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) {
    if (!isNew(x, y) || !walkable(x, y)) continue;
    const i = idx(x, y), b = biome[i]; if (!mix[b]) continue;
    if (ground[i] === G.PATH || ground[i] === G.BRIDGE || ground[i] === G.PLAZA || nearPOI(x, y, 7) || L.lords.some(f => Math.hypot(x - f.x, y - f.y) < 9)) continue;
    if (h2(x, y, 77) < .974) continue;
    const t = T2 + mix[b][Math.floor(h2(x, y, 79) * 4)];
    addSpawn(x, y, t);
    if ((t === T2 || t === T2 + 3 || t === T2 + 6) && walkable(x + 1, y + 1) && h2(x, y, 78) > .4) addSpawn(x + 1, y + 1, t);
  }
  for (const f of L.lords) { f.sp = spawns.length; spawns.push({ x: f.x + .5, y: f.y + .5, t: f.t }); }
  // ---------- Truhen ----------
  for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) {
    if (!isNew(x, y) || !walkable(x, y)) continue;
    const i = idx(x, y); if (ground[i] === G.PATH || ground[i] === G.BRIDGE || ground[i] === G.PLAZA || nearPOI(x, y, 3) || h2(x, y, 55) < .9962) continue;
    chests.push({ i: chests.length, x, y, tier: biome[i] === BI.JUNGLE ? 3 : 5 });
  }
  // ---------- Lichter ----------
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!isNew(x, y)) continue;
    const o = obj[idx(x, y)];
    if (o === O.LANTERN) lights.push({ x: x + .5, y: y - .3, r: 3.2, flick: true, col: '255,190,90' });
    else if (o === O.CAMPFIRE) lights.push({ x: x + .5, y: y + .4, r: 4.5, flick: true, col: '255,140,50', fire: true });
    else if (o === O.ANVIL) lights.push({ x: x + .5, y: y + .5, r: 2.6, flick: true, col: '255,120,40' });
    else if (o === O.SHRINE) lights.push({ x: x + .5, y: y, r: 3, flick: false, col: '120,220,255' });
    else if (o === O.WAYSTONE) lights.push({ x: x + .5, y: y, r: 2.4, flick: false, col: '150,255,220' });
    else if (o === O.CRYSTAL && h2(x, y, 88) > .55) lights.push({ x: x + .5, y: y - .2, r: 2.6, flick: false, col: h2(x, y, 89) > .5 ? '200,140,255' : '120,220,255' });
  }
  // Wegweiser am Übergang
  SIGNS.push({ x: 66, y: 91, text: 'Süden: der Smaragddschungel und Lianenheim. Ab Stufe 20.' }, { x: 123, y: 46, text: 'Osten: die Kristallöde und Prismafurt. Ab Stufe 26. Dahinter, im Südosten: die Frostlande.' });
  for (const s of SIGNS.slice(-2)) { const i = idx(s.x, s.y); if (!GBLOCK.has(ground[i])) { obj[i] = O.SIGN; } }
})();
// Musik: die neuen Länder bekommen eigene Tonleitern
try { SCALES[6] = [57, 59, 62, 64, 66, 69]; SCALES[7] = [60, 63, 65, 67, 70, 72]; SCALES[8] = [61, 64, 66, 68, 71, 73]; } catch (e) {}
