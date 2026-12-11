'use strict';
// ================= Welt, dritter Ring: Goldhain, Nebelmoor, Aschelande, Dünenmeer =================
// Liegt südlich und östlich der bisherigen Welt (W1 x H1). Läuft direkt nach world2.js.
const T4 = MT.length;
MT.push(
  // Goldhain (T4 .. T4+2)
  { name: 'Wildeber', pl: 'Wildeber', hp: 2100, dmg: 400, spd: 3.6, aggro: 7, reach: 1.05, cd: 1100, xp: 760, respawn: 26000, gold: [60, 100], loot: .34, tier: 6, leash: 15, top: 26, lv: 40 },
  { name: 'Dornfee', pl: 'Dornfeen', hp: 1500, dmg: 365, spd: 2.6, aggro: 8, reach: 4.8, cd: 1700, xp: 740, respawn: 26000, gold: [60, 100], loot: .34, tier: 6, leash: 13, top: 34, ranged: 'arcane', lv: 41 },
  { name: 'Laubgolem', pl: 'Laubgolems', hp: 3600, dmg: 485, spd: 1.8, aggro: 5.5, reach: 1.25, cd: 1650, xp: 1050, respawn: 32000, gold: [80, 130], loot: .38, tier: 6, leash: 12, top: 46, lv: 43 },
  // Nebelmoor (T4+3 .. T4+5)
  { name: 'Moorleiche', pl: 'Moorleichen', hp: 2700, dmg: 470, spd: 2.4, aggro: 6.5, reach: 1.1, cd: 1300, xp: 980, respawn: 26000, gold: [75, 120], loot: .34, tier: 6, leash: 14, top: 40, lv: 46 },
  { name: 'Irrlicht', pl: 'Irrlichter', hp: 1900, dmg: 435, spd: 3.0, aggro: 8.5, reach: 4.8, cd: 1650, xp: 960, respawn: 26000, gold: [75, 120], loot: .34, tier: 6, leash: 14, top: 36, ranged: 'ghost', lv: 47 },
  { name: 'Sumpfhydra', pl: 'Sumpfhydren', hp: 4600, dmg: 570, spd: 1.9, aggro: 6, reach: 1.4, cd: 1600, xp: 1400, respawn: 34000, gold: [100, 160], loot: .4, tier: 6, leash: 12, top: 48, lv: 49 },
  // Dünenmeer (T4+6 .. T4+8)
  { name: 'Skarabäus', pl: 'Skarabäen', hp: 1900, dmg: 365, spd: 3.5, aggro: 6.5, reach: 1.0, cd: 1000, xp: 700, respawn: 26000, gold: [55, 95], loot: .34, tier: 6, leash: 14, top: 22, lv: 38 },
  { name: 'Sandmagier', pl: 'Sandmagier', hp: 1500, dmg: 350, spd: 2.5, aggro: 8, reach: 4.8, cd: 1750, xp: 720, respawn: 26000, gold: [58, 98], loot: .34, tier: 6, leash: 13, top: 40, ranged: 'arcane', lv: 39 },
  { name: 'Dünenwurm', pl: 'Dünenwürmer', hp: 3300, dmg: 450, spd: 2.2, aggro: 6, reach: 1.35, cd: 1500, xp: 980, respawn: 32000, gold: [75, 125], loot: .38, tier: 6, leash: 13, top: 44, lv: 41 },
  // Aschelande (T4+9 .. T4+11)
  { name: 'Magmakriecher', pl: 'Magmakriecher', hp: 3300, dmg: 550, spd: 3.3, aggro: 7, reach: 1.05, cd: 1050, xp: 1300, respawn: 26000, gold: [95, 150], loot: .34, tier: 6, leash: 15, top: 24, lv: 52 },
  { name: 'Aschedämon', pl: 'Aschedämonen', hp: 2700, dmg: 535, spd: 2.7, aggro: 8.5, reach: 4.8, cd: 1700, xp: 1350, respawn: 28000, gold: [95, 150], loot: .36, tier: 6, leash: 13, top: 42, ranged: 'ghost', lv: 54 },
  { name: 'Lavagolem', pl: 'Lavagolems', hp: 5900, dmg: 690, spd: 1.7, aggro: 5.5, reach: 1.3, cd: 1700, xp: 1900, respawn: 34000, gold: [130, 200], loot: .4, tier: 6, leash: 12, top: 50, lv: 56 },
  // Herren (T4+12 .. T4+15): Goldhain, Nebelmoor, Dünenmeer, Aschelande
  { name: 'Der Alte Hirsch', pl: 'Alte Hirsche', hp: 46000, dmg: 625, spd: 3.0, aggro: 9, reach: 2.0, cd: 1300, xp: 16000, respawn: 600000, gold: [1500, 2200], loot: 1, tier: 6, leash: 17, top: 80, boss: true, lv: 46 },
  { name: 'Die Nebelmutter', pl: 'Nebelmütter', hp: 60000, dmg: 720, spd: 2.2, aggro: 10, reach: 4.8, cd: 1500, xp: 21000, respawn: 600000, gold: [1900, 2700], loot: 1, tier: 6, leash: 17, top: 78, boss: true, ranged: 'ghost', lv: 52 },
  { name: 'Sonnenkönig Anhur', pl: 'Sonnenkönige', hp: 42000, dmg: 590, spd: 2.5, aggro: 9, reach: 2.0, cd: 1350, xp: 14500, respawn: 600000, gold: [1400, 2000], loot: 1, tier: 6, leash: 17, top: 80, boss: true, lv: 44 },
  { name: 'Ignar der Weltenbrand', pl: 'Weltenbrände', hp: 82000, dmg: 895, spd: 2.3, aggro: 10, reach: 2.3, cd: 1450, xp: 30000, respawn: 600000, gold: [2600, 3600], loot: 1, tier: 6, leash: 18, top: 90, boss: true, lv: 60 },
  // Dungeon-Bosse (T4+16 .. T4+19)
  { name: 'Wurzelmutter Ysera', pl: 'Wurzelmütter', hp: 44000, dmg: 610, spd: 2.0, aggro: 10, reach: 2.0, cd: 1450, xp: 13000, respawn: 1e12, gold: [1300, 1800], loot: 1, tier: 6, leash: 20, top: 78, boss: true, lv: 44 },
  { name: 'Abt Mortan', pl: 'Äbte', hp: 56000, dmg: 705, spd: 2.2, aggro: 10, reach: 4.6, cd: 1500, xp: 17000, respawn: 1e12, gold: [1600, 2300], loot: 1, tier: 6, leash: 20, top: 76, boss: true, ranged: 'ghost', lv: 50 },
  { name: 'Grabwächter Sethos', pl: 'Grabwächter', hp: 40000, dmg: 570, spd: 2.1, aggro: 10, reach: 2.0, cd: 1400, xp: 12000, respawn: 1e12, gold: [1200, 1700], loot: 1, tier: 6, leash: 20, top: 80, boss: true, lv: 42 },
  { name: 'Schmiedefürst Vulkar', pl: 'Schmiedefürsten', hp: 76000, dmg: 855, spd: 2.0, aggro: 10, reach: 2.1, cd: 1500, xp: 24000, respawn: 1e12, gold: [2200, 3000], loot: 1, tier: 6, leash: 20, top: 84, boss: true, lv: 58 },
  // Besondere Gegner (T4+20 .. T4+25): Nachtmahr, Blutmond-Schnitter, Der Namenlose, Schatzwächter, Arenameister, Uralter Baumgeist
  { name: 'Nachtmahr', pl: 'Nachtmahre', hp: 1300, dmg: 110, spd: 3.4, aggro: 9, reach: 1.1, cd: 1100, xp: 600, respawn: 1e12, gold: [80, 160], loot: 1, tier: 3, leash: 30, top: 44, lv: 12 },
  { name: 'Blutmond-Schnitter', pl: 'Schnitter', hp: 9000, dmg: 150, spd: 2.6, aggro: 12, reach: 2.0, cd: 1350, xp: 3200, respawn: 1e12, gold: [400, 700], loot: 1, tier: 4, leash: 40, top: 80, boss: true, lv: 15 },
  { name: 'Der Namenlose', pl: 'Namenlose', hp: 14000, dmg: 170, spd: 2.2, aggro: 12, reach: 2.0, cd: 1400, xp: 5200, respawn: 1e12, gold: [600, 1000], loot: 1, tier: 5, leash: 40, top: 80, boss: true, lv: 20 },
  { name: 'Schatzwächter', pl: 'Schatzwächter', hp: 1700, dmg: 110, spd: 2.0, aggro: 8, reach: 1.3, cd: 1500, xp: 500, respawn: 1e12, gold: [60, 120], loot: 1, tier: 3, leash: 20, top: 62, lv: 12 },
  { name: 'Arenameister Krag', pl: 'Arenameister', hp: 8000, dmg: 135, spd: 2.4, aggro: 14, reach: 2.2, cd: 1400, xp: 2600, respawn: 1e12, gold: [300, 500], loot: 1, tier: 4, leash: 40, top: 92, boss: true, lv: 15 },
  { name: 'Uralter Baumgeist', pl: 'Baumgeister', hp: 7000, dmg: 130, spd: 1.9, aggro: 10, reach: 1.9, cd: 1600, xp: 2400, respawn: 1e12, gold: [300, 500], loot: 1, tier: 4, leash: 30, top: 70, boss: true, lv: 12 },
);
const LAND4 = {
  towns: [
    { name: 'Ahornruh', x: 60, y: 240, b: BI.GOLD, scout: 'Wirtin Maren', sub: 'Fachwerkstadt unter goldenen Kronen', merchant: 'Händler Odo', smith: 'Schmied Harro', greif: 'Greifenmeisterin Jule' },
    { name: 'Laternenhafen', x: 190, y: 242, b: BI.MOOR, scout: 'Wirt Kaspar', sub: 'Pfahlstadt im ewigen Nebel', merchant: 'Händlerin Esme', smith: 'Schmiedin Rike', greif: 'Greifenmeister Tjark' },
    { name: 'Sonnentor', x: 320, y: 62, b: BI.DUNES, scout: 'Wirtin Samira', sub: 'Karawanenstadt an der großen Oase', merchant: 'Händler Faruk', smith: 'Schmied Idris', greif: 'Greifenmeisterin Leyla' },
    { name: 'Glutschmiede', x: 322, y: 214, b: BI.VULKAN, scout: 'Wirt Brom', sub: 'Schmiedestadt am Rand des Feuers', merchant: 'Händlerin Kessa', smith: 'Meisterschmied Durgan', greif: 'Greifenmeister Varn' },
  ],
  camps: [
    { name: 'Eichelrast', x: 22, y: 262, b: BI.GOLD, scout: 'Sammlerin Fenja' },
    { name: 'Hirschlichtung', x: 104, y: 214, b: BI.GOLD, scout: 'Wildhüter Till' },
    { name: 'Bohlenweg', x: 150, y: 214, b: BI.MOOR, scout: 'Torfstecher Ole' },
    { name: 'Irrlichtrast', x: 232, y: 266, b: BI.MOOR, scout: 'Laternenfrau Ida' },
    { name: 'Karawanenrast', x: 288, y: 22, b: BI.DUNES, scout: 'Karawanenführer Nabil' },
    { name: 'Dünenblick', x: 356, y: 110, b: BI.DUNES, scout: 'Späherin Zahra' },
    { name: 'Aschenposten', x: 284, y: 168, b: BI.VULKAN, scout: 'Wächter Garm' },
    { name: 'Glutrast', x: 358, y: 262, b: BI.VULKAN, scout: 'Erzsucherin Thyra' },
  ],
  shrines: [{ x: 36, y: 218, b: BI.GOLD }, { x: 214, y: 218, b: BI.MOOR }, { x: 360, y: 34, b: BI.DUNES }, { x: 364, y: 190, b: BI.VULKAN }],
  dungeons: [
    { id: 11, name: 'Wurzelgruft', sub: 'Dungeon · ab Stufe 42', lvl: 42, x: 100, y: 268, link: [70, 246], theme: 'crypt', mobs: [T4, T4 + 2, T4 + 1], boss: T4 + 16, tier: 6, ent: O.CAVE, puzzle: 'runes' },
    { id: 12, name: 'Versunkene Abtei', sub: 'Dungeon · ab Stufe 48', lvl: 48, x: 240, y: 222, link: [198, 240], theme: 'fort', mobs: [T4 + 3, T4 + 5, T4 + 4], boss: T4 + 17, tier: 6, ent: O.FORT, puzzle: 'cages' },
    { id: 13, name: 'Grab des Sonnenkönigs', sub: 'Dungeon · ab Stufe 40', lvl: 40, x: 362, y: 76, link: [328, 64], theme: 'temple', mobs: [T4 + 6, T4 + 8, T4 + 7], boss: T4 + 18, tier: 6, ent: O.TEMPLE, puzzle: 'levers' },
    { id: 14, name: 'Glutkern', sub: 'Dungeon · ab Stufe 56', lvl: 56, x: 300, y: 262, link: [318, 222], theme: 'magma', mobs: [T4 + 9, T4 + 11, T4 + 10], boss: T4 + 19, tier: 6, ent: O.CAVE, puzzle: 'crystals' },
  ],
  lords: [{ t: T4 + 12, x: 30, y: 240, b: BI.GOLD, where: 'im Goldhain' }, { t: T4 + 13, x: 160, y: 262, b: BI.MOOR, where: 'im Nebelmoor' }, { t: T4 + 14, x: 300, y: 104, b: BI.DUNES, where: 'im Dünenmeer' }, { t: T4 + 15, x: 350, y: 228, b: BI.VULKAN, where: 'in den Aschelanden' }],
};
try { ZONE_SUB[9] = 'Ewiger Herbst · ab Stufe 40'; ZONE_SUB[10] = 'Nebel und alte Gräber · ab Stufe 46'; ZONE_SUB[11] = 'Feuer und Asche · ab Stufe 52'; ZONE_SUB[12] = 'Sand bis zum Horizont · ab Stufe 38'; } catch (e) {}

(function buildLand4() {
  const isNew = (x, y) => x >= W1 || y >= H1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!isNew(x, y)) continue;
    const i = idx(x, y), wob = (noise(x, y, 11, 204) - .5) * 16;
    let b;
    if (x >= W1) b = y + wob < 142 ? BI.DUNES : BI.VULKAN;
    else b = x + wob < 128 ? BI.GOLD : BI.MOOR;
    const eb = Math.min(W - 1 - x, H - 1 - y, x, y, x >= W1 && y < H1 ? x - W1 : 99, y >= H1 && x < W1 ? y - H1 : 99, (x >= W1 && y >= H1) ? Math.max(x - W1, y - H1) : 99);
    let e = .5 * noise(x, y, 18, 201) + .3 * noise(x, y, 7, 202) + .2 * noise(x, y, 3, 203) + .25 - Math.max(0, (11 - eb) / 11) * .62;
    if (x >= W1 + 4 && Math.abs(y + wob - 142) < 2.2) e = 0;
    if (y >= H1 + 4 && x < W1 + 4 && Math.abs(x + wob - 128) < 2.2) e = 0;
    biome[i] = b; distN[i] = b === BI.DUNES ? 1.6 : b === BI.GOLD ? 1.7 : b === BI.MOOR ? 1.85 : 2;
    let g, o = O.NONE;
    const r = h2(x, y, 9), r2 = h2(x, y, 4), r3 = h2(x, y, 3);
    if (b === BI.GOLD) {
      if (e < .3) g = G.WATER;
      else {
        g = e < .33 ? G.SAND : noise(x, y, 6, 211) > .68 ? G.FLOWERS : noise(x, y, 7, 212) > .6 ? G.DGRASS : G.GRASS;
        if (g !== G.SAND) { if (noise(x, y, 5, 220) > .47 && r > .36) o = O.TREE; else if (r2 > .95) o = r3 > .5 ? O.BUSH : O.TGRASS; else if (r2 < .014) o = O.MUSH; else if (r3 > .985) o = O.ROCK; else if (r3 < .006) o = O.HAY; }
      }
    } else if (b === BI.MOOR) {
      if (e < .3) g = G.WATER;
      else {
        const n = noise(x, y, 5, 213);
        g = e < .33 ? G.DIRT : n > .74 ? G.BOG : n > .5 ? G.SWAMP : noise(x, y, 6, 214) > .7 ? G.RUIN : G.DIRT;
        if (g === G.SWAMP) { if (r2 > .88) o = O.REED; else if (r3 > .95) o = O.DEAD; else if (r3 < .02) o = O.MUSH; }
        else if (g === G.RUIN) { if (r2 > .9) o = O.GRAVE; else if (r2 < .07) o = O.WALL; else if (r3 > .95) o = O.BONES; }
        else if (g === G.DIRT) { if (noise(x, y, 5, 221) > .55 && r > .55) o = O.DEAD; else if (r2 > .97) o = O.GRAVE; else if (r3 > .975) o = O.ROCK; else if (r3 < .012) o = O.BONES; }
      }
    } else if (b === BI.DUNES) {
      const oasis = noise(x, y, 9, 215) > .78;
      if (e < .3) g = G.WATER;
      else if (oasis && noise(x, y, 4, 216) > .62) g = G.WATER;
      else {
        g = oasis ? G.GRASS : noise(x, y, 6, 217) > .6 ? G.SAND : G.DSAND;
        if (oasis) { if (r > .6) o = O.PALM; else if (r2 > .9) o = O.BUSH; }
        else if (r2 > .972) o = O.CACTUS; else if (r2 < .02) o = O.SROCK; else if (r3 > .985) o = O.BONES; else if (r3 < .004) o = O.OBELISK; else if (r3 > .975 && r > .5) o = O.PALM;
      }
    } else {
      if (e < .3) g = e > .24 ? G.LAVA : G.WATER;
      else {
        g = noise(x, y, 4, 218) > .76 ? G.LAVA : noise(x, y, 6, 219) > .66 ? G.MAGMA : G.ASH;
        if (g !== G.LAVA) { if (r2 > .955) o = O.OBSID; else if (r2 < .03) o = O.DEAD; else if (r3 > .975) o = O.ROCK; else if (r3 < .012) o = O.BONES; }
      }
    }
    ground[i] = g; obj[i] = GBLOCK.has(g) ? O.NONE : o;
  }
  const L = LAND4;
  for (const t of L.towns) clearArea(t.x, t.y, 10, t.b);
  for (const c of L.camps) clearArea(c.x, c.y, 3, c.b);
  for (const s of L.shrines) clearArea(s.x, s.y, 2, s.b);
  for (const d of L.dungeons) { d.b = biome[idx(d.x, d.y)]; clearArea(d.x, d.y, 3, d.b); }
  for (const f of L.lords) clearArea(f.x, f.y, 6, f.b);
  // Lava und Moor dürfen Plätze nicht zerschneiden: clearArea ersetzt Blocker schon durch den Grundboden
  const roads = [
    // Übergänge aus der bisherigen Welt
    [100, 172, 104, 212], [22, 152, 22, 258], [160, 178, 152, 212], [230, 172, 282, 168], [228, 62, 310, 62], [150, 20, 286, 22],
    // Goldhain
    [104, 216, 68, 238], [52, 242, 24, 260], [52, 240, 36, 220], [66, 246, 98, 267], [52, 240, 34, 240],
    // Nebelmoor
    [68, 242, 182, 242], [152, 216, 184, 236], [198, 244, 230, 264], [196, 238, 214, 220], [198, 240, 238, 224], [184, 248, 164, 260],
    // Dünenmeer
    [290, 24, 314, 56], [328, 64, 360, 76], [326, 58, 358, 36], [324, 70, 354, 108], [314, 68, 302, 100],
    // Aschelande
    [286, 170, 316, 208], [322, 72, 322, 206], [198, 246, 314, 218], [318, 222, 302, 260], [330, 218, 348, 228], [328, 220, 356, 260], [330, 210, 362, 192],
  ];
  for (const [a, b, c, d] of roads) road(a, b, c, d);
  // Lava auf Wegen wird zu Brücke (road macht aus Blockern Brücken), Bohlenwege im Moor ebenso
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
    const deco = t.b === BI.GOLD ? O.TREE : t.b === BI.MOOR ? O.DEAD : t.b === BI.DUNES ? O.PALM : O.OBSID;
    for (const [x, y] of [[tx - 8, ty + 3], [tx + 8, ty - 1], [tx - 2, ty + 8], [tx + 3, ty - 8]]) if (ground[idx(x, y)] === base) put(x, y, deco);
    TOWNS.push(t);
    CAMPS.push({ name: t.name, x: tx, y: ty, b: t.b, scout: t.scout, town: t, r: 8.2, sub: t.sub });
    const k = TOWNS.length - 1, ci = CAMPS.length - 1;
    NPCS.push({ id: 'scout' + ci, name: t.scout, x: tx + 1.5, y: ty + 1.5, kind: 'scout', camp: ci, lines: ['Wer so weit gereist ist, hat sich ein Bett verdient.', 'Fällst du da draußen, wachst du hier wieder auf.', 'Am Rand der Welt erzählt man sich die besten Geschichten.'] });
    NPCS.push({ id: 'tm' + k, name: t.merchant, x: tx + 3, y: ty - 1.6, kind: 'merchant', lines: ['Seltene Ware, nur hier am Rand der Welt!', 'Ich kaufe alles, was glänzt.'] });
    NPCS.push({ id: 'ts' + k, name: t.smith, x: tx - 3.5, y: ty + 3.6, kind: 'smith', lines: ['Bring mir Runen, dann zeige ich dir, was ein Sockel kann.'] });
    NPCS.push({ id: 'tg' + k, name: t.greif, x: tx - 2, y: ty - 2.4, kind: 'travel', lines: ['Mein Greif kennt jeden Wind zwischen hier und Glimmerholm.'] });
  }
  for (const c of L.camps) {
    put(c.x, c.y, O.CAMPFIRE); put(c.x + 1, c.y - 2, O.TENT); put(c.x + 2, c.y - 2, O.TPART); put(c.x - 2, c.y - 1, O.WAYSTONE);
    CAMPS.push(c); const ci = CAMPS.length - 1;
    NPCS.push({ id: 'scout' + ci, name: c.scout, x: c.x - .5, y: c.y + 1.5, kind: 'scout', camp: ci, lines: ['Setz dich ans Feuer und ruh dich aus.', 'Weiter draußen gibt es keine Karten mehr.', 'Die Herren dieser Länder sind älter als jedes Lied.'] });
  }
  for (const s of L.shrines) { s.i = SHRINES.length; put(s.x, s.y, O.SHRINE); SHRINES.push(s); }
  for (const d of L.dungeons) {
    for (let y = d.y - 2; y <= d.y + 1; y++) for (let x = d.x - 2; x <= d.x + 2; x++) if (inB(x, y)) { const i = idx(x, y); obj[i] = O.NONE; if (GBLOCK.has(ground[i])) ground[i] = BIOME_GROUND[d.b]; }
    put(d.x, d.y, d.ent);
    lights.push({ x: d.x + .5, y: d.y + .6, r: 3.6, flick: true, col: { crypt: '150,200,255', fort: '255,150,60', temple: '255,220,120', magma: '255,110,40' }[d.theme] });
    DUNGEONS.push(d);
  }
  const mix = { [BI.GOLD]: [0, 0, 1, 2], [BI.MOOR]: [3, 3, 4, 5], [BI.DUNES]: [6, 6, 7, 8], [BI.VULKAN]: [9, 9, 10, 11] };
  for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) {
    if (!isNew(x, y) || !walkable(x, y)) continue;
    const i = idx(x, y), b = biome[i]; if (!mix[b]) continue;
    if (ground[i] === G.PATH || ground[i] === G.BRIDGE || ground[i] === G.PLAZA || nearPOI(x, y, 7) || L.lords.some(f => Math.hypot(x - f.x, y - f.y) < 9)) continue;
    if (h2(x, y, 77) < .98) continue;
    const t = T4 + mix[b][Math.floor(h2(x, y, 79) * 4)];
    addSpawn(x, y, t);
    if ((t === T4 || t === T4 + 6 || t === T4 + 9) && walkable(x + 1, y + 1) && h2(x, y, 78) > .5) addSpawn(x + 1, y + 1, t);
  }
  for (const f of L.lords) { f.sp = spawns.length; spawns.push({ x: f.x + .5, y: f.y + .5, t: f.t }); }
  for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) {
    if (!isNew(x, y) || !walkable(x, y)) continue;
    const i = idx(x, y); if (ground[i] === G.PATH || ground[i] === G.BRIDGE || ground[i] === G.PLAZA || nearPOI(x, y, 3) || h2(x, y, 55) < .9966) continue;
    chests.push({ i: chests.length, x, y, tier: 6 });
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!isNew(x, y)) continue;
    const o = obj[idx(x, y)];
    if (o === O.LANTERN) lights.push({ x: x + .5, y: y - .3, r: 3.2, flick: true, col: '255,190,90' });
    else if (o === O.CAMPFIRE) lights.push({ x: x + .5, y: y + .4, r: 4.5, flick: true, col: '255,140,50', fire: true });
    else if (o === O.ANVIL) lights.push({ x: x + .5, y: y + .5, r: 2.6, flick: true, col: '255,120,40' });
    else if (o === O.SHRINE) lights.push({ x: x + .5, y: y, r: 3, flick: false, col: '120,220,255' });
    else if (o === O.WAYSTONE) lights.push({ x: x + .5, y: y, r: 2.4, flick: false, col: '150,255,220' });
    else if (ground[idx(x, y)] === G.LAVA && h2(x, y, 88) > .93) lights.push({ x: x + .5, y: y + .5, r: 3, flick: true, col: '255,110,40' });
  }
  SIGNS.push({ x: 101, y: 176, text: 'Süden: der Goldhain und Ahornruh. Ab Stufe 40.' }, { x: 161, y: 181, text: 'Süden: das Nebelmoor und Laternenhafen. Ab Stufe 46.' }, { x: 231, y: 60, text: 'Osten: das Dünenmeer und Sonnentor. Ab Stufe 38.' }, { x: 233, y: 170, text: 'Osten: die Aschelande und Glutschmiede. Ab Stufe 52.' });
  for (const s of SIGNS.slice(-4)) { const i = idx(s.x, s.y); if (!GBLOCK.has(ground[i]) && ground[i] !== G.PATH && ground[i] !== G.BRIDGE) obj[i] = O.SIGN; }
})();
try { SCALES[9] = [62, 64, 65, 69, 71, 74]; SCALES[10] = [58, 60, 61, 65, 67, 68]; SCALES[11] = [57, 58, 61, 64, 65, 69]; SCALES[12] = [60, 61, 64, 65, 67, 70]; } catch (e) {}
