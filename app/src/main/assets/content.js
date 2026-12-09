'use strict';
// ================= Inhalts-Ausbau (v1.0.10): Welt-Daten =================
// Neue Monster, Dungeons, Deko-Objekte, Spawns und NPCs. Läuft direkt nach core.js, damit Minikarte und Lichter alles kennen.

// ---------- Monster 16–29 ----------
MT.push(
  { name: 'Räuber', pl: 'Räuber', hp: 85, dmg: 11, spd: 3.0, aggro: 6, reach: .95, cd: 1100, xp: 30, respawn: 24000, gold: [6, 14], loot: .24, tier: 1, leash: 13, top: 30, human: 1 },
  { name: 'Räuberschütze', pl: 'Räuberschützen', hp: 60, dmg: 9, spd: 2.6, aggro: 7, reach: 4.2, cd: 1700, xp: 32, respawn: 24000, gold: [6, 14], loot: .24, tier: 1, leash: 13, top: 30, ranged: 'arrow', human: 1 },
  { name: 'Räuberhauptmann Krähe', pl: 'Räuberhauptmänner', hp: 1100, dmg: 21, spd: 2.8, aggro: 8, reach: 1.5, cd: 1150, xp: 520, respawn: 1e12, gold: [120, 200], loot: 1, tier: 2, leash: 16, top: 62, boss: true, human: 1 },
  { name: 'Frostwicht', pl: 'Frostwichte', hp: 120, dmg: 15, spd: 2.8, aggro: 7, reach: 4.4, cd: 1800, xp: 52, respawn: 1e12, gold: [8, 16], loot: .26, tier: 2, leash: 13, top: 28, ranged: 'frost' },
  { name: 'Eisgolem', pl: 'Eisgolems', hp: 280, dmg: 23, spd: 1.7, aggro: 5, reach: 1.1, cd: 1600, xp: 75, respawn: 1e12, gold: [12, 22], loot: .3, tier: 2, leash: 12, top: 40 },
  { name: 'Frostkönigin Ysra', pl: 'Frostköniginnen', hp: 2000, dmg: 30, spd: 2.2, aggro: 9, reach: 1.7, cd: 1300, xp: 950, respawn: 1e12, gold: [200, 320], loot: 1, tier: 3, leash: 18, top: 72, boss: true },
  { name: 'Echsenkrieger', pl: 'Echsenkrieger', hp: 300, dmg: 29, spd: 3.0, aggro: 6.5, reach: 1.2, cd: 1150, xp: 100, respawn: 26000, gold: [14, 28], loot: .3, tier: 3, leash: 14, top: 36 },
  { name: 'Tempelwächter', pl: 'Tempelwächter', hp: 460, dmg: 35, spd: 1.6, aggro: 5, reach: 1.2, cd: 1700, xp: 130, respawn: 1e12, gold: [18, 34], loot: .34, tier: 3, leash: 12, top: 44 },
  { name: 'Schlangenpriester Ssaroth', pl: 'Schlangenpriester', hp: 3400, dmg: 40, spd: 2.4, aggro: 9, reach: 1.9, cd: 1300, xp: 1700, respawn: 1e12, gold: [320, 480], loot: 1, tier: 4, leash: 18, top: 78, boss: true },
  { name: 'Arkane Rüstung', pl: 'Arkane Rüstungen', hp: 480, dmg: 39, spd: 2.4, aggro: 6.5, reach: 1.1, cd: 1250, xp: 160, respawn: 1e12, gold: [22, 40], loot: .35, tier: 4, leash: 14, top: 40, human: 1 },
  { name: 'Schattenwesen', pl: 'Schattenwesen', hp: 320, dmg: 42, spd: 3.7, aggro: 7, reach: 1.0, cd: 1000, xp: 150, respawn: 28000, gold: [20, 38], loot: .34, tier: 4, leash: 15, top: 38 },
  { name: 'Erzmagier Vandor', pl: 'Erzmagier', hp: 5600, dmg: 50, spd: 2.3, aggro: 10, reach: 4.8, cd: 1500, xp: 3000, respawn: 1e12, gold: [500, 800], loot: 1, tier: 4, leash: 20, top: 74, boss: true, ranged: 'arcane', human: 1 },
  { name: 'Wüstenmumie', pl: 'Wüstenmumien', hp: 210, dmg: 23, spd: 2.1, aggro: 5.5, reach: 1.0, cd: 1300, xp: 70, respawn: 25000, gold: [10, 22], loot: .28, tier: 2, leash: 12, top: 32 },
  { name: 'Moorgeist', pl: 'Moorgeister', hp: 180, dmg: 21, spd: 2.6, aggro: 6, reach: 3.8, cd: 1700, xp: 66, respawn: 25000, gold: [10, 20], loot: .28, tier: 2, leash: 12, top: 34, ranged: 'ghost' },
);
const T_NEW = 16;

// ---------- Neue Objekte ----------
Object.assign(O, { BUSH: 40, FERN: 41, TGRASS: 42, REED: 43, STUMP: 44, LOG: 45, TEMPLE: 46, TOWER: 47, FORT: 48, ICECAVE: 49, BERRY: 50, LILY: 51, BONFIRE: 52, OBELISK: 53, CART: 54 });
for (const o of [O.FERN, O.TGRASS, O.REED, O.LILY]) ODECO.add(o);
for (const o of [O.BUSH, O.FERN, O.TGRASS, O.REED, O.BERRY]) SWAY.add(o);
const DUNGEON_ENT = new Set([O.CAVE, O.TEMPLE, O.TOWER, O.FORT, O.ICECAVE]);

// ---------- Neue Dungeons ----------
const NEW_DUNGEONS = [
  { id: 4, name: 'Räuberfestung', sub: 'Dungeon · ab Stufe 5', lvl: 5, x: 44, y: 34, link: [CX - 12, CY - 1], theme: 'fort', mobs: [16, 16, 17], boss: 18, tier: 1, ent: O.FORT, puzzle: 'cages' },
  { id: 5, name: 'Frostgrotte', sub: 'Dungeon · ab Stufe 9', lvl: 9, x: 56, y: 10, link: [CX + 4, CY - 28], theme: 'frost', mobs: [19, 20, 19], boss: 21, tier: 2, ent: O.ICECAVE, puzzle: 'runes' },
  { id: 6, name: 'Versunkener Tempel', sub: 'Dungeon · ab Stufe 14', lvl: 14, x: 40, y: 84, link: [CX - 3, CY + 30], theme: 'temple', mobs: [22, 23, 22], boss: 24, tier: 3, ent: O.TEMPLE, puzzle: 'levers' },
  { id: 7, name: 'Sternenturm', sub: 'Dungeon · ab Stufe 18', lvl: 18, x: 118, y: 30, link: [CX + 34, CY - 10], theme: 'tower', mobs: [25, 26, 25], boss: 27, tier: 4, ent: O.TOWER, puzzle: 'crystals' },
];
for (const d of NEW_DUNGEONS) {
  const b = biome[idx(d.x, d.y)];
  clearArea(d.x, d.y, 3, b); clearArea(d.link[0], d.link[1], 1, biome[idx(d.link[0], d.link[1])]);
  road(d.link[0], d.link[1], d.x, d.y + 1);
  for (let y = d.y - 2; y <= d.y + 1; y++) for (let x = d.x - 2; x <= d.x + 2; x++) if (inB(x, y) && obj[idx(x, y)] && obj[idx(x, y)] !== O.HOUSE && obj[idx(x, y)] !== O.HPART) obj[idx(x, y)] = O.NONE;
  put(d.x, d.y, d.ent);
  if (d.ent === O.FORT) { put(d.x - 2, d.y + 1, O.BONFIRE); put(d.x + 2, d.y, O.CART); }
  if (d.ent === O.TOWER) { put(d.x - 2, d.y + 1, O.OBELISK); put(d.x + 2, d.y + 1, O.OBELISK); }
  lights.push({ x: d.x + .5, y: d.y + .6, r: 3.6, flick: true, col: { fort: '255,150,60', frost: '150,210,255', temple: '120,255,170', tower: '200,140,255' }[d.theme] });
  if (d.ent === O.FORT) lights.push({ x: d.x - 1.5, y: d.y + 1.4, r: 4.2, flick: true, col: '255,140,50', fire: true });
  if (d.ent === O.TOWER) { lights.push({ x: d.x - 1.5, y: d.y + 1, r: 2.6, flick: false, col: '200,140,255' }); lights.push({ x: d.x + 2.5, y: d.y + 1, r: 2.6, flick: false, col: '200,140,255' }); }
  DUNGEONS.push(d);
}

// ---------- Deko: Büsche, Farne, hohes Gras, Schilf, Baumstümpfe ----------
{
  const busy = (x, y) => nearPOI(x, y, 4) || Math.hypot(x - CX, y - CY) < SAFE_R + 2 || DUNGEONS.some(d => Math.hypot(x - d.x, y - d.y) < 4);
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
    const i = idx(x, y), g = ground[i], b = biome[i];
    if (obj[i] !== O.NONE || g === G.PATH || g === G.BRIDGE || g === G.PLAZA) continue;
    if (g === G.WATER) { const nearLand = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, c]) => inB(x + a, y + c) && ground[idx(x + a, y + c)] !== G.WATER); if (nearLand && h2(x, y, 301) > .9 && (b === BI.SWAMP || b === BI.MEADOW)) obj[i] = O.LILY; continue; }
    if (busy(x, y)) continue;
    const r = h2(x, y, 303), r2 = h2(x, y, 307);
    if (b === BI.MEADOW && (g === G.GRASS || g === G.FLOWERS)) { if (r > .975) obj[i] = r2 > .7 ? O.BERRY : O.BUSH; else if (r > .955) obj[i] = O.TGRASS; else if (r > .951) obj[i] = O.STUMP; }
    else if (b === BI.FOREST && g === G.DGRASS) { if (r > .95) obj[i] = O.FERN; else if (r > .935) obj[i] = O.BUSH; else if (r > .927) obj[i] = r2 > .5 ? O.STUMP : O.LOG; }
    else if (b === BI.SWAMP) { if (r > .94) obj[i] = O.REED; else if (r > .93) obj[i] = O.LOG; }
    else if (b === BI.RUINS && r > .965) obj[i] = O.TGRASS;
    else if (b === BI.DESERT && r > .985) obj[i] = O.TGRASS;
  }
}

// ---------- Spawns der neuen Weltmonster ----------
{
  const free = (x, y) => walkable(x, y) && !nearPOI(x, y, 6) && Math.hypot(x - CX, y - CY) > SAFE_R + 6 && ground[idx(x, y)] !== G.PATH && !spawns.some(s => Math.abs(s.x - x - .5) < 2 && Math.abs(s.y - y - .5) < 2);
  const place = (t, n, test, seed) => {
    let k = 0;
    for (let tries = 0; tries < 6000 && k < n; tries++) {
      const x = 3 + Math.floor(h2(tries, seed, 911) * (W - 6)), y = 3 + Math.floor(h2(seed, tries, 913) * (H - 6));
      if (!free(x, y) || !test(x, y)) continue;
      addSpawn(x, y, t); k++;
      if (t === 16 && h2(x, y, 5) > .4 && free(x + 1, y + 1)) addSpawn(x + 1, y + 1, 17);
    }
  };
  // Räuber an Waldrand und Grünland rund um die Festung
  place(16, 10, (x, y) => Math.hypot(x - 44, y - 34) < 16 && (biome[idx(x, y)] === BI.FOREST || biome[idx(x, y)] === BI.MEADOW), 1);
  // Mumien in der äußeren Wüste
  place(28, 12, (x, y) => biome[idx(x, y)] === BI.DESERT && distN[idx(x, y)] > .6, 2);
  // Moorgeister und Echsen im tiefen Sumpf
  place(29, 10, (x, y) => biome[idx(x, y)] === BI.SWAMP && distN[idx(x, y)] > .55, 3);
  place(22, 8, (x, y) => biome[idx(x, y)] === BI.SWAMP && distN[idx(x, y)] > .7, 4);
  // Schattenwesen in den äußeren Ruinen
  place(26, 8, (x, y) => biome[idx(x, y)] === BI.RUINS && distN[idx(x, y)] > .65, 5);
}

// ---------- Neue NPCs (Nebenaufträge, Geschichte) ----------
const TOWN_S = TOWNS[0], TOWN_T = TOWNS[1];
NPCS.push(
  { id: 'aldo', name: 'Bürgermeister Aldo', x: CX + .5, y: CY - 5.6, kind: 'side', look: { col: '#2f4f7a', hair: '#bdbdbd', robe: true, hat: true, face: 1 }, lines: ['Glimmerholm blüht, solange Helden wie du da sind.', 'Die Steuern? Reden wir nicht darüber.'] },
  { id: 'mila', name: 'Mila', x: CX + 7.5, y: CY + 6.4, kind: 'side', look: { col: '#e07aa0', hair: '#c9a04a', face: -1, small: true }, lines: ['Hast du meine Katze gesehen?', 'Wenn ich groß bin, werde ich Ritterin!'] },
  { id: 'hannes', name: 'Fischer Hannes', x: CX - 8.5, y: CY + 4.6, kind: 'side', look: { col: '#3a6a8a', hair: '#7a4a22', hat: true, face: 1 }, lines: ['Die Fische beißen heute gut.', 'Früher war der Teich voller Frösche, heute voller Schleim.'] },
  { id: 'runa', name: 'Jägerin Runa', x: TOWN_T.x + 6.5, y: TOWN_T.y + 1.4, kind: 'side', look: { col: '#4a6a30', hair: '#b8562a', face: -1 }, lines: ['Im Nordwald musst du leise sein.', 'Ein guter Pfeil trifft immer zweimal: das Tier und den Hunger.'] },
  { id: 'quirin', name: 'Alchemist Quirin', x: TOWN_T.x - 6.5, y: TOWN_T.y + 1.6, kind: 'side', look: { col: '#5a3a7a', hair: '#e8e2cf', robe: true, face: 1 }, lines: ['Blubb. Das war nicht geplant.', 'Alles ist Gift, es kommt nur auf die Dosis an.'] },
  { id: 'liora', name: 'Archäologin Liora', x: TOWN_S.x - 5.5, y: TOWN_S.y - 1.6, kind: 'side', look: { col: '#b8862b', hair: '#3a2416', hat: true, face: 1 }, lines: ['Jeder Stein erzählt eine Geschichte.', 'Die alten Völker wussten mehr, als wir glauben.'] },
  { id: 'brakk', name: 'Söldner Brakk', x: TOWN_S.x + 5.5, y: TOWN_S.y + 2.6, kind: 'side', look: { col: '#6a2a22', hair: '#2b1d12', beard: true, face: -1 }, lines: ['Gold ist Gold. Egal, wessen Blut dran klebt.', 'Kopfgeld gefällig?'] },
  { id: 'elva', name: 'Sternkundige Elva', x: CX + 33.5, y: CY - 6.6, kind: 'side', look: { col: '#2a2a5a', hair: '#e8e8ff', robe: true, face: -1 }, lines: ['Die Sterne über der Wüste sind die klarsten der Insel.', 'Der Turm im Osten … dort stimmt etwas nicht.'] },
);
// Mauzi, Milas Katze, versteckt sich im Grünland
const CAT_SPOT = (() => { for (let k = 0; k < 400; k++) { const x = CX - 26 + Math.floor(h2(k, 3, 77) * 14), y = CY + 8 + Math.floor(h2(3, k, 79) * 12); if (walkable(x, y) && !nearPOI(x, y, 3)) return { x: x + .5, y: y + .5 }; } return { x: CX - 20.5, y: CY + 12.5 }; })();
