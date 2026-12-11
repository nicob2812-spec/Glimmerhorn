'use strict';
// ================= Grundlagen =================
// Die Welt ist seit v1.0.19 viermal so groß. Die alte Insel (W0 x H0) liegt unverändert oben links, damit alte Spielstände passen; die neuen Länder baut world2.js.
const W0 = 128, H0 = 96, W1 = 256, H1 = 192, W = 384, H = 288, TS = 32, CX = 64, CY = 48, SAFE_R = 10;
const LAIR = { x: 104, y: 16 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const rint = (a, b) => Math.floor(rnd(a, b + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
function hash(n) {
  n = (n ^ 61) ^ (n >>> 16); n = n + (n << 3); n = n ^ (n >>> 4);
  n = Math.imul(n, 0x27d4eb2d); n = n ^ (n >>> 15);
  return (n >>> 0) / 4294967296;
}
const h2 = (x, y, s) => hash((Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 982451653)) | 0);
function noise(x, y, sc, s) {
  const gx = x / sc, gy = y / sc, x0 = Math.floor(gx), y0 = Math.floor(gy);
  const fx = gx - x0, fy = gy - y0, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = h2(x0, y0, s), b = h2(x0 + 1, y0, s), c = h2(x0, y0 + 1, s), d = h2(x0 + 1, y0 + 1, s);
  const top = a + (b - a) * sx, bot = c + (d - c) * sx;
  return top + (bot - top) * sy;
}
const shadeCache = new Map();
function shade(hex, f) {
  const k = hex + f; if (shadeCache.has(k)) return shadeCache.get(k);
  const n = parseInt(hex.slice(1), 16); let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (f < 0) { r *= 1 + f; g *= 1 + f; b *= 1 + f; } else { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
  const out = `rgb(${r | 0},${g | 0},${b | 0})`; shadeCache.set(k, out); return out;
}
let scene = 'world';
// Boni aus Klasse, Skills und Begleiter (App-Ausbau), wird in recalc gefüllt
const CB = { crit: 0, critM: 1.8, spd: 1, cd: [1, 1, 1, 1], dodge: 1, leech: 0, gold: 1, xp: 1, mpr: 1, pot: 1, petM: 1, petFreeze: false };

// ================= Tag, Nacht, Wetter =================
const DAY_MS = 12 * 60000;
function dayInfo() {
  if (scene === 'dungeon') return { p: 0, dk: .74, dusk: 0, label: 'Unterirdisch', night: false };
  const p = (Date.now() % DAY_MS) / DAY_MS;
  let dk = 0, dusk = 0, label = 'Tag';
  if (p < .5) label = 'Tag';
  else if (p < .6) { const k = (p - .5) / .1; dk = .7 * k; dusk = Math.sin(k * Math.PI); label = 'Abend'; }
  else if (p < .9) { dk = .7; label = 'Nacht'; }
  else { const k = (p - .9) / .1; dk = .7 * (1 - k); dusk = Math.sin(k * Math.PI) * .8; label = 'Morgen'; }
  return { p, dk, dusk, label, night: dk > .4 };
}
const raining = () => scene === 'world' && hash(Math.floor(Date.now() / 240000) * 7919 + 13) > .7;
let DI = dayInfo();

// ================= Karten =================
const G = { WATER: 0, SAND: 1, GRASS: 2, FLOWERS: 3, DGRASS: 4, DSAND: 5, SWAMP: 6, BOG: 7, DIRT: 8, RUIN: 9, PATH: 10, PLAZA: 11, ASH: 12, LAVA: 13, BRIDGE: 14,
  CAVE: 15, CWALL: 16, CRYPT: 17, KWALL: 18, MAGMA: 19, MWALL: 20, SNOW: 21, ICE: 22, JUNGLE: 23, CRYS: 24, CRACK: 25 };
const NG = 26;
const GBLOCK = new Set([G.WATER, G.BOG, G.LAVA, G.CWALL, G.KWALL, G.MWALL]);
const GWALL = new Set([G.CWALL, G.KWALL, G.MWALL]);
const O = { NONE: 0, TREE: 1, PINE: 2, CACTUS: 3, ROCK: 4, SROCK: 5, DEAD: 6, GRAVE: 7, WALL: 8, BONES: 9, MUSH: 10, HOUSE: 11, HPART: 12, WELL: 13,
  LANTERN: 14, FENCE: 15, BARREL: 16, CRATE: 17, STALL: 18, SPART: 19, HAY: 20, CAMPFIRE: 21, TENT: 22, TPART: 23, SHRINE: 24, SIGN: 25, PALM: 26, BRAZIER: 27, ANVIL: 28, DBONES: 29, FLOWERBED: 30,
  CAVE: 31, TORCH: 32, PORTAL: 33 };
const ODECO = new Set([O.NONE, O.BONES, O.MUSH, O.DBONES, O.FLOWERBED, O.PORTAL, O.TORCH]);
const SWAY = new Set([O.TREE, O.PINE, O.DEAD, O.PALM]);
const DYN = new Set([O.LANTERN, O.CAMPFIRE, O.SHRINE, O.BRAZIER, O.TORCH, O.PORTAL]);
const BI = { MEADOW: 0, FOREST: 1, DESERT: 2, SWAMP: 3, RUINS: 4, LAIR: 5, FROST: 6, JUNGLE: 7, CRYSTAL: 8, GOLD: 9, MOOR: 10, VULKAN: 11, DUNES: 12, SEA: 31 };
const ZONE_NAMES = ['Grünland', 'Nordwald', 'Ostwüste', 'Südsumpf', 'Westruinen', 'Aschehort', 'Frostlande', 'Smaragddschungel', 'Kristallöde', 'Goldhain', 'Nebelmoor', 'Aschelande', 'Dünenmeer']; ZONE_NAMES[31] = 'Offenes Meer';
const ZONE_SUB = ['Schleime und Sonnenschein', 'Wölfe zwischen den Tannen', 'Skorpione unter glühender Sonne', 'Giftkröten im Nebel', 'Skelette zwischen alten Gräbern', 'Hier haust der Aschedrache', 'Ewiger Schnee und heulende Yetis', 'Ranken, Raubkatzen und alte Götzen', 'Singende Kristalle unter violettem Himmel']; ZONE_SUB[31] = 'Nichts als Wasser';
const BIOME_GROUND = [G.GRASS, G.DGRASS, G.DSAND, G.SWAMP, G.DIRT, G.ASH, G.SNOW, G.JUNGLE, G.CRYS, G.GRASS, G.SWAMP, G.ASH, G.DSAND];
const ground = new Uint8Array(W * H), obj = new Uint8Array(W * H), biome = new Uint8Array(W * H), variant = new Uint8Array(W * H), distN = new Float32Array(W * H);
const lights = [];
// aktuelle Karte (Welt oder Dungeon)
let MW = W, MH = H, GR = ground, OB = obj, VAR = variant, LIGHTS = lights;
function setMap(m) { MW = m.w; MH = m.h; GR = m.g; OB = m.o; VAR = m.v; LIGHTS = m.lights; }
const WORLD_MAP = { w: W, h: H, g: ground, o: obj, v: variant, lights };
const idx = (x, y) => y * MW + x;
const inB = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH;
const gAt = (x, y) => inB(x, y) ? GR[idx(x, y)] : (scene === 'world' ? G.WATER : G.CWALL);
const walkable = (x, y) => inB(x, y) && !GBLOCK.has(GR[idx(x, y)]) && ODECO.has(OB[idx(x, y)]);
const put = (x, y, o) => { if (inB(x, y)) OB[idx(x, y)] = o; };

// ================= Welt erzeugen =================
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = idx(x, y);
  const dx = (x - CX) / CX, dy = (y - CY) / CY, d = Math.hypot(dx, dy);
  distN[i] = d; variant[i] = Math.floor(h2(x, y, 11) * 4);
  if (x >= W0 || y >= H0) { biome[i] = BI.SEA; ground[i] = G.WATER; continue; }
  const dl = Math.hypot(x - LAIR.x, y - LAIR.y);
  let e = .55 * noise(x, y, 14, 1) + .3 * noise(x, y, 6, 2) + .15 * noise(x, y, 3, 5) - d * .8 + .42;
  if (dl < 10) e = Math.max(e, .3);
  if (d < .2) e = Math.max(e, .3);
  const ang = Math.atan2(dy, dx) + (noise(x, y, 9, 7) - .5) * .7;
  let b;
  if (dl < 9) b = BI.LAIR;
  else if (d < .38) b = BI.MEADOW;
  else if (ang > -Math.PI / 4 && ang <= Math.PI / 4) b = BI.DESERT;
  else if (ang > Math.PI / 4 && ang <= 3 * Math.PI / 4) b = BI.SWAMP;
  else if (ang > -3 * Math.PI / 4 && ang <= -Math.PI / 4) b = BI.FOREST;
  else b = BI.RUINS;
  biome[i] = b;
  let g;
  if (e < .06) g = G.WATER;
  else if (e < .11 && b !== BI.LAIR) g = b === BI.DESERT ? G.DSAND : G.SAND;
  else if (b === BI.MEADOW) g = h2(x, y, 5) > .9 ? G.FLOWERS : G.GRASS;
  else if (b === BI.FOREST) g = G.DGRASS;
  else if (b === BI.DESERT) g = G.DSAND;
  else if (b === BI.SWAMP) g = noise(x, y, 5, 8) > .64 ? G.BOG : G.SWAMP;
  else if (b === BI.RUINS) g = noise(x, y, 6, 9) > .56 ? G.RUIN : G.DIRT;
  else g = (h2(x, y, 6) > .9 && dl > 3 && dl < 8) ? G.LAVA : G.ASH;
  ground[i] = g;
  if (GBLOCK.has(g) || g === G.SAND) continue;
  let o = O.NONE;
  const r = h2(x, y, 9);
  if (b === BI.MEADOW) { if (d > .17) { if (noise(x, y, 6, 3) > .63 && r > .35) o = O.TREE; else if (h2(x, y, 4) > .985) o = O.ROCK; } }
  else if (b === BI.FOREST) { if (noise(x, y, 5, 3) > .45 && r > .22) o = r > .6 ? O.PINE : O.TREE; else if (h2(x, y, 4) > .97) o = O.MUSH; }
  else if (b === BI.DESERT) { if (h2(x, y, 4) > .965) o = O.CACTUS; else if (h2(x, y, 3) > .98) o = O.SROCK; else if (h2(x, y, 2) > .985) o = O.BONES; }
  else if (b === BI.SWAMP) { if (h2(x, y, 4) > .95) o = O.DEAD; else if (h2(x, y, 3) > .97) o = O.MUSH; }
  else if (b === BI.RUINS) { if (g === G.RUIN && h2(x, y, 4) > .86) o = h2(x, y, 12) > .82 ? O.BRAZIER : O.WALL; else if (g === G.DIRT && h2(x, y, 3) > .95) o = O.GRAVE; else if (h2(x, y, 2) > .985) o = O.BONES; }
  else { if (h2(x, y, 4) > .94 && dl > 2.5) o = O.ROCK; else if (h2(x, y, 3) > .95) o = O.BONES; }
  obj[i] = o;
}
// Dorf
for (let y = CY - 14; y <= CY + 14; y++) for (let x = CX - 16; x <= CX + 16; x++) {
  if (!inB(x, y) || Math.hypot(x - CX, y - CY) > SAFE_R + 3) continue;
  const i = idx(x, y);
  ground[i] = h2(x, y, 5) > .92 ? G.FLOWERS : G.GRASS; obj[i] = O.NONE;
  if (Math.abs(x - CX) <= 5 && Math.abs(y - CY) <= 5) ground[i] = G.PLAZA;
}
put(CX, CY, O.WELL);
const HOUSES = [[CX - 11, CY - 9], [CX + 9, CY - 9], [CX - 11, CY + 7], [CX + 9, CY + 7]];
for (const [hx, hy] of HOUSES) for (let y = hy; y < hy + 2; y++) for (let x = hx; x < hx + 3; x++) put(x, y, (x === hx && y === hy) ? O.HOUSE : O.HPART);
function clearArea(cx, cy, r, b) {
  for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) {
    if (!inB(x, y) || Math.hypot(x - cx, y - cy) > r + .3) continue;
    const i = idx(x, y);
    if (GBLOCK.has(ground[i]) || ground[i] === G.SAND) ground[i] = BIOME_GROUND[b];
    if (b === BI.MEADOW && ground[i] !== G.PATH && ground[i] !== G.BRIDGE) ground[i] = G.GRASS;
    obj[i] = O.NONE;
  }
}
// Dungeon-Eingänge (vor den Straßen freiräumen, damit Wege dorthin führen)
const DUNGEONS = [
  { id: 0, name: 'Spinnenhöhle', sub: 'Dungeon · ab Stufe 3', lvl: 3, x: CX + 6, y: CY + 18, link: [CX, CY + 18], theme: 'cave', mobs: [11, 11, 0, 3], boss: 12, tier: 1 },
  { id: 1, name: 'Gruft der Ahnen', sub: 'Dungeon · ab Stufe 7', lvl: 7, x: CX - 44, y: CY + 4, link: [CX - 44, CY], theme: 'crypt', mobs: [4, 4, 11], boss: 8, tier: 2 },
  { id: 2, name: 'Feuerschlund', sub: 'Dungeon · ab Stufe 12', lvl: 12, x: 95, y: 24, link: [95, 20], theme: 'magma', mobs: [10, 5, 10], boss: 9, tier: 3 },
];
for (const d of DUNGEONS) { const b = biome[idx(d.x, d.y)]; clearArea(d.x, d.y, 2, b); clearArea(d.link[0], d.link[1], 1, biome[idx(d.link[0], d.link[1])]); }
// Straßen
function road(x0, y0, x1, y1) {
  const pts = []; let x = x0, y = y0;
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let err = dx + dy;
  for (;;) { pts.push([x, y]); if (x === x1 && y === y1) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x += sx; } if (e2 <= dx) { err += dx; y += sy; } }
  let last = -1; pts.forEach(([px, py], k) => { if (gAt(px, py) !== G.WATER) last = k; });
  const vertical = dx < -dy;
  for (let k = 0; k <= last; k++) {
    const [px, py] = pts[k];
    for (const [ax, ay] of [[px, py], vertical ? [px + 1, py] : [px, py + 1]]) {
      if (!inB(ax, ay)) continue;
      const i = idx(ax, ay);
      if (obj[i] === O.HOUSE || obj[i] === O.HPART || obj[i] === O.WELL || ground[i] === G.PLAZA) continue;
      ground[i] = GBLOCK.has(ground[i]) ? G.BRIDGE : G.PATH; obj[i] = O.NONE;
    }
  }
}
road(CX, CY - 6, CX, CY - 44); road(CX + 6, CY, CX + 60, CY); road(CX, CY + 6, CX, CY + 44); road(CX - 6, CY, CX - 60, CY);
road(CX + 1, CY - 14, LAIR.x, LAIR.y);
for (const d of DUNGEONS) { road(d.link[0], d.link[1], d.x, d.y + 1); put(d.x, d.y, O.CAVE); }
for (let y = LAIR.y - 3; y <= LAIR.y + 3; y++) for (let x = LAIR.x - 3; x <= LAIR.x + 3; x++) if (inB(x, y)) { ground[idx(x, y)] = G.ASH; obj[idx(x, y)] = O.NONE; }
// Lager
const CAMPS = [
  { name: 'Waldlager', x: CX + 4, y: CY - 30, b: BI.FOREST, scout: 'Späherin Ylva' },
  { name: 'Wüstenrast', x: CX + 40, y: CY + 4, b: BI.DESERT, scout: 'Karawanenführer Tarek' },
  { name: 'Sumpfhütte', x: CX - 3, y: CY + 30, b: BI.SWAMP, scout: 'Kräuterhexe Morla' },
  { name: 'Ruinenwacht', x: CX - 40, y: CY - 4, b: BI.RUINS, scout: 'Wächter Edric' },
];
for (const c of CAMPS) { clearArea(c.x, c.y, 3, c.b); put(c.x, c.y, O.CAMPFIRE); put(c.x + 1, c.y - 2, O.TENT); put(c.x + 2, c.y - 2, O.TPART); }
const SHRINES = [
  { x: CX - 12, y: CY - 26, b: BI.FOREST, ring: true },
  { x: CX + 28, y: CY + 16, b: BI.DESERT },
  { x: CX + 14, y: CY + 26, b: BI.SWAMP },
  { x: CX - 30, y: CY + 12, b: BI.RUINS },
];
SHRINES.forEach((s, i) => {
  s.i = i; clearArea(s.x, s.y, 2, s.b); put(s.x, s.y, O.SHRINE);
  if (s.ring) for (let k = 0; k < 8; k++) { if (k % 4 === 1) continue; const a = k / 8 * Math.PI * 2; const rx = Math.round(s.x + Math.cos(a) * 3), ry = Math.round(s.y + Math.sin(a) * 3); if (inB(rx, ry) && !GBLOCK.has(gAt(rx, ry))) put(rx, ry, O.ROCK); }
});
{ // Oase
  const ox = CX + 34, oy = CY - 10;
  for (let y = oy - 4; y <= oy + 4; y++) for (let x = ox - 4; x <= ox + 4; x++) {
    if (!inB(x, y)) continue; const d = Math.hypot(x - ox, y - oy), i = idx(x, y);
    if (d <= 2.2) { ground[i] = G.WATER; obj[i] = O.NONE; } else if (d <= 3.8) { ground[i] = G.GRASS; obj[i] = O.NONE; }
  }
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 + .4; put(Math.round(ox + Math.cos(a) * 3.2), Math.round(oy + Math.sin(a) * 3.2), O.PALM); }
}
// Weitere Städte (App-Ausbau): zählen als große Rastplätze mit eigener Händlerin, Schmied, Wirtin und Greifenmeister
const TOWNS = [
  { name: 'Sandhafen', x: CX + 40, y: CY + 22, b: BI.DESERT, scout: 'Wirtin Hanne', sub: 'Hafenstadt am Wüstenrand', merchant: 'Händler Rashid', smith: 'Schmiedin Kara', greif: 'Greifenmeister Odo', link: [CX + 38, CY + 1] },
  { name: 'Tannwacht', x: CX - 24, y: CY - 30, b: BI.FOREST, scout: 'Wirt Bodo', sub: 'Holzfällerstadt im Nordwald', merchant: 'Händlerin Fenja', smith: 'Schmied Haldor', greif: 'Greifenmeisterin Ilka', link: [CX - 1, CY - 30] },
];
for (const t of TOWNS) {
  const tx = t.x, ty = t.y;
  for (let y = ty - 9; y <= ty + 9; y++) for (let x = tx - 9; x <= tx + 9; x++) {
    if (!inB(x, y) || Math.hypot(x - tx, y - ty) > 8.6) continue;
    const i = idx(x, y);
    ground[i] = Math.abs(x - tx) <= 3 && Math.abs(y - ty) <= 3 ? G.PLAZA : (t.b === BI.DESERT ? G.DSAND : (h2(x, y, 5) > .9 ? G.FLOWERS : G.GRASS)); obj[i] = O.NONE;
  }
  if (t.link[1] === CY + 1) road(t.link[0], t.link[1], t.link[0], ty - 4); else road(t.link[0], t.link[1], tx + 4, ty);
  put(tx, ty, O.WELL);
  t.houses = [[tx - 7, ty - 6], [tx + 4, ty - 6], [tx - 7, ty + 4], [tx + 4, ty + 4]];
  for (const [hx, hy] of t.houses) for (let y = hy; y < hy + 2; y++) for (let x = hx; x < hx + 3; x++) put(x, y, (x === hx && y === hy) ? O.HOUSE : O.HPART);
  put(tx + 2, ty - 3, O.STALL); put(tx + 3, ty - 3, O.SPART);
  put(tx - 3, ty + 2, O.ANVIL);
  for (const [x, y] of [[tx - 4, ty - 4], [tx + 4, ty - 3], [tx - 4, ty + 4], [tx + 3, ty + 3], [tx, ty - 7], [tx, ty + 7]]) put(x, y, O.LANTERN);
  for (const [hx, hy] of t.houses) { put(hx - 1, hy + 1, O.FLOWERBED); }
  put(tx + 6, ty - 3, O.BARREL); put(tx + 6, ty + 2, O.CRATE); put(tx - 8, ty - 1, O.HAY);
  CAMPS.push({ name: t.name, x: tx, y: ty, b: t.b, scout: t.scout, town: t, r: 8.2, sub: t.sub });
}
// Dorfleben
put(CX + 2, CY - 4, O.STALL); put(CX + 3, CY - 4, O.SPART);
put(CX - 4, CY + 2, O.ANVIL);
for (const [x, y] of [[CX - 6, CY - 6], [CX + 6, CY - 6], [CX - 6, CY + 6], [CX + 6, CY + 6], [CX - 1, CY - 10], [CX + 2, CY + 10], [CX + 10, CY - 1], [CX - 10, CY + 2]]) put(x, y, O.LANTERN);
for (const [x, y] of [[CX - 7, CY - 8], [CX + 13, CY - 8]]) put(x, y, O.BARREL);
for (const [x, y] of [[CX - 7, CY + 8], [CX + 13, CY + 8], [CX - 8, CY + 8]]) put(x, y, O.CRATE);
put(CX + 12, CY + 4, O.HAY); put(CX + 12, CY + 5, O.HAY);
for (const [hx, hy] of HOUSES) { put(hx - 1, hy + 1, O.FLOWERBED); put(hx + 3, hy + 1, O.FLOWERBED); }
for (let x = CX - 14; x <= CX - 7; x++) if (walkable(x, CY + 12)) put(x, CY + 12, O.FENCE);
for (let x = CX + 7; x <= CX + 14; x++) if (walkable(x, CY - 12)) put(x, CY - 12, O.FENCE);
const SIGNS = [
  { x: CX + 2, y: CY - 12, text: 'Norden: Nordwald und Waldlager. Nordosten: Aschehort und Feuerschlund. Nur für Mutige.' },
  { x: CX + 12, y: CY + 2, text: 'Osten: Ostwüste, Oase und Wüstenrast.' },
  { x: CX - 1, y: CY + 12, text: 'Süden: Spinnenhöhle, Südsumpf und die Hütte der Kräuterhexe.' },
  { x: CX - 12, y: CY - 1, text: 'Westen: Westruinen und die Gruft der Ahnen. Nachts gehen dort Geister um.' },
];
for (const s of SIGNS) put(s.x, s.y, O.SIGN);
put(LAIR.x - 5, LAIR.y + 3, O.DBONES);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const o = obj[idx(x, y)];
  if (o === O.LANTERN) lights.push({ x: x + .5, y: y - .3, r: 3.2, flick: true, col: '255,190,90' });
  else if (o === O.CAMPFIRE) lights.push({ x: x + .5, y: y + .4, r: 4.5, flick: true, col: '255,140,50', fire: true });
  else if (o === O.BRAZIER) lights.push({ x: x + .5, y: y, r: 3.2, flick: true, col: '255,140,50', fire: true });
  else if (o === O.ANVIL) lights.push({ x: x + .5, y: y + .5, r: 2.6, flick: true, col: '255,120,40' });
  else if (o === O.SHRINE) lights.push({ x: x + .5, y: y, r: 3, flick: false, col: '120,220,255' });
  else if (o === O.CAVE) lights.push({ x: x + .5, y: y + .6, r: 3.4, flick: true, col: '190,120,255' });
}
function inCamp(x, y) { if (scene !== 'world') return -1; for (let i = 0; i < CAMPS.length; i++) if (Math.hypot(x - CAMPS[i].x - .5, y - CAMPS[i].y - .5) < (CAMPS[i].r || 3.4)) return i; return -1; }
const inVillage = (x, y) => scene === 'world' && Math.hypot(x - CX - .5, y - CY - .5) < SAFE_R;
const inSafe = (x, y) => inVillage(x, y) || inCamp(x, y) >= 0;
const nearPOI = (x, y, r) => CAMPS.some(c => Math.hypot(x - c.x, y - c.y) < r + (c.r || 0)) || SHRINES.some(s => Math.hypot(x - s.x, y - s.y) < r) || DUNGEONS.some(d => Math.hypot(x - d.x, y - d.y) < r);

// ================= Monster =================
const MT = [
  { name: 'Schleim', pl: 'Schleime', hp: 30, dmg: 5, spd: 1.6, aggro: 4.5, reach: .85, cd: 1300, xp: 10, respawn: 18000, gold: [2, 5], loot: .16, tier: 0, leash: 10, top: 18 },
  { name: 'Wolf', pl: 'Wölfe', hp: 60, dmg: 9, spd: 3.3, aggro: 6, reach: .9, cd: 1100, xp: 22, respawn: 22000, gold: [4, 9], loot: .2, tier: 1, leash: 13, top: 22 },
  { name: 'Skorpion', pl: 'Skorpione', hp: 95, dmg: 13, spd: 2.4, aggro: 5, reach: .95, cd: 1200, xp: 34, respawn: 22000, gold: [6, 12], loot: .22, tier: 1, leash: 12, top: 24 },
  { name: 'Giftkröte', pl: 'Giftkröten', hp: 110, dmg: 14, spd: 2.2, aggro: 5, reach: .9, cd: 1200, xp: 38, respawn: 22000, gold: [6, 13], loot: .22, tier: 2, leash: 12, top: 20 },
  { name: 'Skelett', pl: 'Skelette', hp: 150, dmg: 18, spd: 2.6, aggro: 6, reach: .95, cd: 1150, xp: 55, respawn: 25000, gold: [9, 18], loot: .25, tier: 2, leash: 13, top: 30 },
  { name: 'Ork', pl: 'Orks', hp: 240, dmg: 26, spd: 2.8, aggro: 6, reach: 1.0, cd: 1250, xp: 90, respawn: 30000, gold: [14, 28], loot: .3, tier: 3, leash: 14, top: 38 },
  { name: 'Aschedrache', pl: 'Drachen', hp: 2200, dmg: 45, spd: 2.3, aggro: 8, reach: 1.9, cd: 1500, xp: 1500, respawn: 180000, gold: [250, 400], loot: 1, tier: 4, leash: 12, top: 70, boss: true },
  { name: 'Schleimkönig', pl: 'Schleimkönige', hp: 900, dmg: 20, spd: 1.5, aggro: 6, reach: 1.6, cd: 1400, xp: 450, respawn: 300000, gold: [90, 150], loot: 1, tier: 2, leash: 10, top: 56, boss: true },
  { name: 'Knochenfürst', pl: 'Knochenfürsten', hp: 1400, dmg: 30, spd: 2.2, aggro: 8, reach: 1.6, cd: 1300, xp: 700, respawn: 1e12, gold: [150, 250], loot: 1, tier: 3, leash: 16, top: 64, boss: true },
  { name: 'Magmagolem', pl: 'Magmagolems', hp: 2600, dmg: 42, spd: 1.9, aggro: 8, reach: 1.8, cd: 1600, xp: 1400, respawn: 1e12, gold: [300, 450], loot: 1, tier: 4, leash: 16, top: 76, boss: true },
  { name: 'Feuerwichtel', pl: 'Feuerwichtel', hp: 140, dmg: 20, spd: 3.4, aggro: 6, reach: .9, cd: 1000, xp: 60, respawn: 1e12, gold: [10, 20], loot: .3, tier: 3, leash: 12, top: 24 },
  { name: 'Höhlenspinne', pl: 'Höhlenspinnen', hp: 55, dmg: 8, spd: 3.6, aggro: 5.5, reach: .9, cd: 1000, xp: 20, respawn: 1e12, gold: [3, 8], loot: .2, tier: 1, leash: 12, top: 16 },
  { name: 'Spinnenkönigin', pl: 'Spinnenköniginnen', hp: 700, dmg: 18, spd: 2.6, aggro: 8, reach: 1.5, cd: 1200, xp: 380, respawn: 1e12, gold: [80, 140], loot: 1, tier: 2, leash: 16, top: 46, boss: true },
  { name: 'Sturmtitan', pl: 'Sturmtitanen', hp: 14000, dmg: 36, spd: 1.8, aggro: 9, reach: 2.0, cd: 1500, xp: 2500, respawn: 1e12, gold: [400, 700], loot: 1, tier: 4, leash: 20, top: 80, boss: true },
  { name: 'Sandkaiserin', pl: 'Sandkaiserinnen', hp: 9000, dmg: 30, spd: 2.4, aggro: 9, reach: 1.9, cd: 1300, xp: 1800, respawn: 1e12, gold: [300, 500], loot: 1, tier: 4, leash: 18, top: 62, boss: true },
  { name: 'Moorfürst Grimmbauch', pl: 'Moorfürsten', hp: 11000, dmg: 33, spd: 1.7, aggro: 9, reach: 2.1, cd: 1600, xp: 2100, respawn: 1e12, gold: [350, 600], loot: 1, tier: 4, leash: 18, top: 66, boss: true },
];
const BOSS = t => !!MT[t].boss;
const spawns = [];
function addSpawn(x, y, t) { spawns.push({ x: x + .5, y: y + .5, t }); }
for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) {
  if (!walkable(x, y)) continue;
  const i = idx(x, y), d = distN[i], b = biome[i];
  if (Math.hypot(x - CX, y - CY) < SAFE_R + 4 || b === BI.LAIR || nearPOI(x, y, 7)) continue;
  if (ground[i] === G.PATH || ground[i] === G.BRIDGE) continue;
  if (h2(x, y, 77) < (d < .42 ? .963 : .972)) continue;
  const t = d < .42 ? 0 : d > .78 ? 5 : [0, 1, 2, 3, 4][b];
  addSpawn(x, y, t);
  if (t === 1 || t === 4 || t === 5) for (const [ax, ay] of [[x + 1, y + 1], [x - 1, y + 1]]) if (walkable(ax, ay) && h2(ax, ay, 78) > .3) addSpawn(ax, ay, t);
}
spawns.push({ x: LAIR.x + .5, y: LAIR.y + .5, t: 6 });
{ let kx = CX - 18, ky = CY + 8; for (let r = 0; r < 8 && !walkable(kx, ky); r++) { kx++; ky--; } spawns.push({ x: kx + .5, y: ky + .5, t: 7 }); }
// Sturmfeld: hier erscheint der Weltboss
const WB_FIELD = { x: CX + 20, y: CY - 12 };
for (let y = WB_FIELD.y - 5; y <= WB_FIELD.y + 5; y++) for (let x = WB_FIELD.x - 6; x <= WB_FIELD.x + 6; x++) if (inB(x, y) && Math.hypot((x - WB_FIELD.x) / 1.2, y - WB_FIELD.y) <= 5) { const i = idx(x, y); if (ground[i] !== G.PATH && ground[i] !== G.BRIDGE) ground[i] = h2(x, y, 3) > .6 ? G.DIRT : G.GRASS; obj[i] = O.NONE; }
const WB_SP = spawns.length; spawns.push({ x: WB_FIELD.x + .5, y: WB_FIELD.y + .5, t: 13 });
// Weitere Weltbosse (App-Ausbau 4): je ein Feld mitten in Wüste und Sumpf
function bossField(b) {
  let sx = 0, sy = 0, n = 0;
  for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) if (biome[idx(x, y)] === b) { sx += x; sy += y; n++; }
  if (!n) return null;
  const cx = sx / n, cy = sy / n; let best = null, bd = 1e9;
  for (let y = 6; y < H - 6; y++) for (let x = 6; x < W - 6; x++) {
    if (biome[idx(x, y)] !== b || !walkable(x, y) || nearPOI(x, y, 13) || Math.hypot(x - CX, y - CY) < 24) continue;
    let open = 0; for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (inB(x + dx, y + dy) && !GBLOCK.has(ground[idx(x + dx, y + dy)])) open++;
    const d = Math.hypot(x - cx, y - cy) - open * .6; if (open >= 40 && d < bd) { bd = d; best = { x, y }; }
  }
  if (!best) return null;
  for (let y = best.y - 4; y <= best.y + 4; y++) for (let x = best.x - 5; x <= best.x + 5; x++) if (inB(x, y) && Math.hypot((x - best.x) / 1.2, y - best.y) <= 4 && !GBLOCK.has(ground[idx(x, y)])) obj[idx(x, y)] = O.NONE;
  return best;
}
const WB2 = [[BI.DESERT, 14, 'in der Wüste'], [BI.SWAMP, 15, 'im Sumpf']].map(([b, t, where]) => { const f = bossField(b); if (!f) return null; const sp = spawns.length; spawns.push({ x: f.x + .5, y: f.y + .5, t }); return { t, sp, x: f.x, y: f.y, where }; }).filter(Boolean);

const chests = [];
for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) {
  if (!walkable(x, y)) continue;
  const i = idx(x, y), d = distN[i];
  if (Math.hypot(x - CX, y - CY) < SAFE_R + 5 || biome[i] === BI.LAIR || ground[i] === G.PATH || ground[i] === G.BRIDGE || nearPOI(x, y, 3)) continue;
  if (h2(x, y, 55) < .9955) continue;
  chests.push({ i: chests.length, x, y, tier: d < .4 ? 1 : d < .7 ? 2 : 3 });
}
chests.push({ i: chests.length, x: LAIR.x + 2, y: LAIR.y - 2, tier: 4 });

const NPCS = [
  { id: 'mira', name: 'Händlerin Mira', x: CX + 3, y: CY - 2.6, kind: 'merchant', lines: ['Tränke! Frische Tränke!', 'Ich habe auch einen kleinen Fuchs, der ein Zuhause sucht.', 'Beute aus der Wildnis? Ich kaufe alles.'] },
  { id: 'brann', name: 'Hauptmann Brann', x: CX - 2.5, y: CY - 2.3, kind: 'guard', lines: ['Die Stadtwache braucht dich, Ritter.', 'In den Dungeons lauern die wahren Schätze.', 'Melde dich, wenn du einen Auftrag suchst.'] },
  { id: 'borin', name: 'Schmied Borin', x: CX - 3.5, y: CY + 3.6, kind: 'smith', lines: ['Gib mir dein Schwert, ich mache es schärfer.', 'Gutes Eisen hält ein Leben lang.', 'Hörst du den Amboss? Das ist Musik!'] },
];
CAMPS.forEach((c, i) => NPCS.push({ id: 'scout' + i, name: c.scout, x: c.town ? c.x + 1.5 : c.x - .5, y: c.y + 1.5, kind: 'scout', camp: i, lines: c.town ? ['Ein warmes Bett und eine heiße Suppe, mehr braucht ein Ritter nicht.', 'Fällst du da draußen, wachst du hier wieder auf.', 'Die Abenteurer erzählen von einem Titanen, der vom Himmel steigt.'] : ['Setz dich ans Feuer und ruh dich aus.', 'Hier draußen ist man nie ganz allein.', 'Ich habe Spuren gesehen. Große Spuren.'] }));
NPCS.push({ id: 'greif0', name: 'Greifenmeister Tamo', x: CX + 6.5, y: CY + 3.4, kind: 'travel', lines: ['Mein Greif bringt dich in jede Stadt, die du schon kennst.'] });
NPCS.push({ id: 'guild', name: 'Gildenmeisterin Aldra', x: CX - 5.5, y: CY - 3.4, kind: 'guild', lines: ['Allein ist man stark, zusammen unbesiegbar.'] });
TOWNS.forEach((t, k) => {
  NPCS.push({ id: 'tm' + k, name: t.merchant, x: t.x + 3, y: t.y - 1.6, kind: 'merchant', lines: ['Waren aus aller Welt!', 'Für dich mache ich einen Sonderpreis.'] });
  NPCS.push({ id: 'ts' + k, name: t.smith, x: t.x - 3.5, y: t.y + 3.6, kind: 'smith', lines: ['Mein Feuer brennt heißer als jedes andere.'] });
  NPCS.push({ id: 'tg' + k, name: t.greif, x: t.x - 2, y: t.y - 2.4, kind: 'travel', lines: ['Mein Greif fliegt dich überall hin.'] });
});
NPCS.push({ id: 'ah', name: 'Auktionator Velten', x: TOWNS[0].x + 1.5, y: TOWNS[0].y + 4.2, kind: 'auction', lines: ['Kaufen und verkaufen, mit Abenteurern von der ganzen Insel.'] });
const VILLAGER_LINES = [
  'Nachts sind die Skelette in den Ruinen besonders unruhig.', 'Hast du den Schleimkönig gesehen? Er soll riesig sein!', 'Mira hat die besten Tränke weit und breit.',
  'In der Spinnenhöhle im Süden krabbelt es fürchterlich.', 'Im Nordosten raucht der Berg. Dort wohnt der Drache.', 'Die alten Schreine geben dir die Kraft der Ahnen.',
  'An den Lagerfeuern draußen kannst du rasten.', 'Meine Hühner sind schon wieder ausgebüxt!', 'Man sagt, in der Gruft schläft ein Knochenfürst.', 'Schönes Wetter heute, oder?', 'Ein Feuerball hilft gegen fast alles.',
];
const villagers = [
  { name: 'Lotte', col: '#4f7fb8', hair: '#7a4a22', t: 0, spd: 1.1 },
  { name: 'Jorin', col: '#8b5a2b', hair: '#2b1d12', t: 14, spd: 1.3 },
  { name: 'Wilma', col: '#9c3d54', hair: '#c9a04a', t: 28, spd: .9 },
  { name: 'Pip', col: '#3e8a5a', hair: '#d06a2a', t: 42, spd: 1.6 },
].map(v => ({ ...v, x: CX, y: CY, pause: 0, moving: false, face: 1, said: 0 }));
const ROUTE = [[CX - 6.5, CY - 6.5], [CX + 7.5, CY - 6.5], [CX + 7.5, CY + 7.5], [CX - 6.5, CY + 7.5]];
const ROUTE_LEN = 4 * 14;
function routePos(t) { t = ((t % ROUTE_LEN) + ROUTE_LEN) % ROUTE_LEN; const seg = Math.floor(t / 14), k = (t - seg * 14) / 14, a = ROUTE[seg], b = ROUTE[(seg + 1) % 4]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, b[0] - a[0]]; }
const chickens = Array.from({ length: 5 }, (_, i) => ({ k: 'chicken', x: CX + 9 + (i % 3), y: CY + 3 + (i >> 1) * .7, tx: CX + 10, ty: CY + 4, face: 1, peck: 0, moving: false, until: 0 }));

// ================= Gegenstände =================
const NAMES = {
  w: ['Rostiges Schwert', 'Eisenschwert', 'Stahlklinge', 'Runenklinge', 'Drachenzahn', 'Mithrilklinge', 'Sternenklinge'],
  a: ['Lederwams', 'Kettenhemd', 'Plattenpanzer', 'Runenharnisch', 'Drachenschuppe', 'Mithrilharnisch', 'Sternenpanzer'],
  s: ['Holzschild', 'Eisenschild', 'Turmschild', 'Runenschild', 'Drachenschild', 'Mithrilschild', 'Sternenschild'],
  h: ['Lederkappe', 'Eisenhelm', 'Visierhelm', 'Runenhelm', 'Drachenhelm', 'Mithrilhelm', 'Sternenkrone'],
  l: ['Lederhose', 'Kettenbeinlinge', 'Plattenbeinschienen', 'Runenbeinschutz', 'Drachenschuppenhose', 'Mithrilbeinschienen', 'Sternenbeinschutz'],
  f: ['Wanderschuhe', 'Eisenstiefel', 'Plattenstiefel', 'Runenstiefel', 'Drachenstiefel', 'Mithrilstiefel', 'Sternenschritte'],
  g: ['Lederhandschuhe', 'Kettenhandschuhe', 'Plattenhandschuhe', 'Runenfäuste', 'Drachenklauen', 'Mithrilhandschuhe', 'Sternengriff'],
  c: ['Wollumhang', 'Reiseumhang', 'Ritterumhang', 'Runenmantel', 'Drachenschwingen', 'Mithrilmantel', 'Sternenmantel'],
  n: ['Knochenamulett', 'Kupferamulett', 'Silberamulett', 'Runenamulett', 'Drachenherz', 'Mithrilamulett', 'Sternenamulett'],
  r: ['Holzring', 'Kupferring', 'Silberring', 'Runenring', 'Drachenring', 'Mithrilring', 'Sternenring'],
};
const SLOT_NAMES = { w: 'Waffe', a: 'Brust', s: 'Schild', h: 'Kopf', l: 'Beine', f: 'Schuhe', g: 'Hände', c: 'Umhang', n: 'Amulett', r: 'Ring', r1: 'Ring', r2: 'Ring' };
// Ausrüstungsplätze am Ritter (Ringe gibt es zweimal)
const EQ_SLOTS = ['h', 'n', 'c', 'a', 'g', 'w', 's', 'l', 'f', 'r1', 'r2'];
const ITEM_KINDS = ['w', 'a', 's', 'h', 'l', 'f', 'g', 'c', 'n', 'r'];
const lookT = it => it ? (it.lk != null ? it.lk : it.t) : undefined;
const gearLook = () => ({ h: lookT(me.eq.h), l: lookT(me.eq.l), f: lookT(me.eq.f), g: lookT(me.eq.g), c: lookT(me.eq.c), dy: { a: me.eq.a && me.eq.a.dy, h: me.eq.h && me.eq.h.dy, c: me.eq.c && me.eq.c.dy, s: me.eq.s && me.eq.s.dy, w: me.eq.w && me.eq.w.dy } });
const slotKind = k => (k === 'r1' || k === 'r2') ? 'r' : k;
function targetSlot(it) { if (it.s !== 'r') return it.s; if (!me.eq.r1) return 'r1'; if (!me.eq.r2) return 'r2'; return itemScore(me.eq.r1) <= itemScore(me.eq.r2) ? 'r1' : 'r2'; }
const RARITY = ['Gewöhnlich', 'Selten', 'Episch', 'Legendär', 'Mythisch'];
const RCOL = ['#e8e8e8', '#5aa8ff', '#c58af5', '#f3b04a', '#ff5c7a'];
const RM = [1, 1.3, 1.7, 2.3, 3];
const INV_MAX = 40;
function itemStats(it) { const s = baseItemStats(it); const u = it.u && UNIQUES[it.u]; if (u) for (const k in u.b) s[k] = (s[k] || 0) + u.b[k]; return s; }
function baseItemStats(it) {
  const m = RM[it.r] * (.9 + .2 * it.q), t = it.t, R = v => Math.round(v * m);
  switch (it.s) {
    case 'w': return { atk: R(4 + t * 6) };
    case 'a': return { def: R(2 + t * 4), hp: R(t * 12) };
    case 's': return { def: R(1 + t * 3) };
    case 'h': return { def: R(1 + t * 2), hp: R(4 + t * 6) };
    case 'l': return { def: R(1 + t * 3), hp: R(3 + t * 5) };
    case 'f': return { def: R(1 + t * 1.5), spd: Math.min(12, R(2 + t)) };
    case 'g': return { atk: R(1 + t * 2), crit: Math.min(12, R(1 + t * .7)) };
    case 'c': return { def: R(1 + t * 2), hp: R(2 + t * 4), mp: R(2 + t * 3) };
    case 'n': return { mp: R(8 + t * 8), spell: R(3 + t * 2) };
    case 'r': return { atk: R(1 + t * 1.5), hp: R(4 + t * 5) };
  }
  return {};
}
const itemScore = it => { const s = itemStats(it); return (s.atk || 0) * 3 + (s.def || 0) * 2 + (s.hp || 0) * .4 + (s.mp || 0) * .3 + (s.spell || 0) * 2 + (s.crit || 0) * 3 + (s.spd || 0) * 2; };
const itemValue = it => Math.round((5 + it.t * 12) * [1, 2, 4, 10, 25][it.r]);
// Einzigartige Gegenstände (Boss-Beute) mit eigenem Namen und Zusatzwerten
const UNIQUES = {
  kraehe: { s: 'w', name: 'Krähenschnabel', b: { crit: 6, spd: 4 } },
  ysra: { s: 'h', name: 'Krone der Frostkönigin', b: { mp: 40, spell: 10 } },
  ssaroth: { s: 'r', name: 'Ring des Schlangenpriesters', b: { atk: 14, crit: 4 } },
  vandor: { s: 'c', name: 'Sternenmantel des Vandor', b: { spell: 18, mp: 60, hp: 80 } },
  runa: { s: 'f', name: 'Runas Pirschstiefel', b: { spd: 8 } },
  liora: { s: 'n', name: 'Amulett der Vorzeit', b: { hp: 60, spell: 6 } },
  brakk: { s: 'g', name: 'Brakks Faustkeil', b: { atk: 10, crit: 5 } },
  elva: { s: 'r', name: 'Elvas Sternenring', b: { mp: 30, spell: 8 } },
};
const itemName = it => { const b = ((it && it.u && UNIQUES[it.u]) ? UNIQUES[it.u].name : NAMES[it.s][it.t]) + (it && it.up > 0 ? ' +' + it.up : ''); return window.itemNameX ? window.itemNameX(it, b) : b; };
function validItem(it) {
  return it && typeof it === 'object' && ITEM_KINDS.includes(it.s) && Number.isInteger(it.t) && it.t >= 0 && it.t <= 6 &&
    Number.isInteger(it.r) && it.r >= 0 && it.r <= 4 && typeof it.q === 'number' && it.q >= 0 && it.q <= 1 && (it.u == null || (UNIQUES[it.u] && UNIQUES[it.u].s === it.s));
}
function rollRarity(bonus) { const r = Math.random() - bonus; return r < .004 ? 4 : r < .02 ? 3 : r < .12 ? 2 : r < .4 ? 1 : 0; }
const KIND_W = { w: 14, a: 12, s: 9, h: 10, l: 10, f: 9, g: 9, c: 8, n: 8, r: 11 };
function rollKind() { let r = Math.random() * 100; for (const [k, w] of Object.entries(KIND_W)) { r -= w; if (r <= 0) return k; } return 'w'; }
function rollItem(tier, bonus = 0) {
  return { s: rollKind(), t: clamp(tier + (Math.random() < .12 ? 1 : 0) + (tier >= 4 && Math.random() < .3 ? 1 : 0), 0, 6), r: rollRarity(bonus), q: Math.round(Math.random() * 100) / 100 };
}

// ================= Zauber =================
const SPELLS = [
  { id: 'fire', o: 0, name: 'Feuerball', lvl: 1, mp: 12, cd: 2200, desc: 'Schleudert einen Feuerball auf das nächste Ziel. Er explodiert und trifft alles in der Nähe mit 160 % deines Angriffs.' },
  { id: 'whirl', o: 1, name: 'Wirbelschlag', lvl: 3, mp: 16, cd: 6000, desc: 'Dein Ritter wirbelt herum und trifft alle Gegner im Umkreis mit 130 % deines Angriffs.' },
  { id: 'heal', o: 2, name: 'Heilung', lvl: 5, mp: 22, cd: 12000, desc: 'Heilt sofort 40 % deines Lebens und weitere 20 % über 5 Sekunden.' },
  { id: 'frost', o: 3, name: 'Frostnova', lvl: 8, mp: 28, cd: 15000, desc: 'Eine eisige Welle friert alle Gegner um dich für 3 Sekunden ein und trifft sie mit 90 % deines Angriffs.' },
];

// ================= Spieler =================
const COLORS = ['#c0392b', '#e67e22', '#e8c547', '#27ae60', '#2e86c1', '#6c5ce7', '#c2459e', '#ecf0f1'];
const xpNeed = l => Math.round(40 * Math.pow(l, 1.5));
function lvlInfo(xp) { let l = 1, acc = 0; while (xp >= acc + xpNeed(l) && l < 99) { acc += xpNeed(l); l++; } return { l, into: xp - acc, need: xpNeed(l) }; }
const me = {
  x: CX + .5, y: CY + 3.5, dir: 0, moving: false,
  nick: 'Ritter' + Math.floor(100 + Math.random() * 900), color: COLORS[Math.floor(Math.random() * COLORS.length)],
  xp: 0, gold: 20, potions: 3, kills: 0,
  inv: [], eq: { w: { s: 'w', t: 0, r: 0, q: .5 }, a: { s: 'a', t: 0, r: 0, q: .5 }, s: { s: 's', t: 0, r: 0, q: .5 } },
  quest: { i: 0, n: 0 }, chests: {}, zones: 1, towns: 0, guild: null, ah: [], wb: 0, cls: null, sk: {}, mat: {}, abyss: 0, story: 0, sn: 0, dq: null, petType: 'fuchs', pets: ['fuchs'], crafted: 0, mpots: 2, pvp: 0, pvpL: 0, home: null, furn: {}, side: {}, uq: 0, rod: false, fish: {}, fishN: 0, food: null, mount: 'braun', mounts: ['braun'], snow: 0, candy: 0, wbk: 0, camp: -1, pet: false, horse: false, riding: false, tal: { k: 0, z: 0, w: 0 }, ach: {}, dclear: 0, daily: null,
  stats: { chests: 0, champs: 0, dragon: 0, legend: 0, dungeons: 0 },
  hp: 60, mp: 40, dead: false, swing: 0, swingAt: -1e9, buffUntil: 0, hotUntil: 0, dashUntil: 0, invulnUntil: 0, dashX: 0, dashY: 0, whirlAt: -1e9,
};
const shrineUsed = {};
let ST = { lvl: 1, atk: 0, def: 0, maxHp: 60, maxMp: 40, spell: 1, free: 0 };
function recalc() {
  const L = lvlInfo(me.xp).l;
  const G2 = { atk: 0, def: 0, hp: 0, mp: 0, spell: 0, crit: 0, spd: 0 };
  for (const k of EQ_SLOTS) { const it = me.eq[k]; if (!it) continue; const st = itemStats(it); for (const key in st) G2[key] += st[key]; }
  const T = me.tal, used = T.k + T.z + T.w;
  ST = { lvl: L, atk: 6 + (L - 1) * 2 + G2.atk + T.k * 3, def: G2.def + T.z, maxHp: 60 + (L - 1) * 12 + G2.hp + T.z * 15, maxMp: 40 + (L - 1) * 6 + G2.mp + T.w * 8, spell: 1 + T.w * .1 + G2.spell / 100, free: Math.max(0, L - 1 - used), gcrit: Math.min(.25, G2.crit / 100), gspd: Math.min(.25, G2.spd / 100) };
  me.hp = Math.min(me.hp, ST.maxHp); me.mp = Math.min(me.mp, ST.maxMp);
}
function applySave(s) {
  if (!s || typeof s !== 'object') return false;
  if (typeof s.nick === 'string' && s.nick.trim()) me.nick = s.nick.slice(0, 16);
  if (COLORS.includes(s.color)) me.color = s.color;
  if (Number.isFinite(s.xp) && s.xp >= 0) me.xp = Math.floor(s.xp);
  if (Number.isFinite(s.gold) && s.gold >= 0) me.gold = Math.floor(s.gold);
  if (Number.isInteger(s.potions)) me.potions = clamp(s.potions, 0, 99);
  if (Number.isInteger(s.kills)) me.kills = Math.max(0, s.kills);
  if (Number.isInteger(s.zones)) me.zones = s.zones & 0x1fff;
  if (Number.isInteger(s.dclear)) me.dclear = s.dclear & 0x7fff;
  if (Number.isInteger(s.towns)) me.towns = s.towns & 0xffff;
  if (typeof s.guild === 'string' && s.guild.length <= 20) me.guild = s.guild;
  if (Number.isInteger(s.wb)) me.wb = Math.max(0, s.wb);
  if (['krieger', 'magier', 'jaeger'].includes(s.cls)) me.cls = s.cls;
  if (s.sk && typeof s.sk === 'object') { me.sk = {}; for (const k in s.sk) if (Number.isInteger(s.sk[k])) me.sk[k] = clamp(s.sk[k], 0, 3); }
  if (s.mat && typeof s.mat === 'object') { me.mat = {}; for (const k in s.mat) if (Number.isInteger(s.mat[k])) me.mat[k] = clamp(s.mat[k], 0, 999); }
  for (const k of ['abyss', 'story', 'sn', 'crafted', 'pvp', 'pvpL']) if (Number.isInteger(s[k])) me[k] = Math.max(0, s[k]);
  if (Number.isInteger(s.mpots)) me.mpots = clamp(s.mpots, 0, 99);
  for (const k of ['fishN', 'snow', 'candy', 'wbk']) if (Number.isInteger(s[k])) me[k] = Math.max(0, s[k]);
  if (typeof s.rod === 'boolean') me.rod = s.rod;
  const cnt = o => { const r = {}; if (o && typeof o === 'object' && !Array.isArray(o)) for (const [k, v] of Object.entries(o)) if (/^[a-z0-9]{1,16}$/.test(k) && Number.isInteger(v) && v > 0) r[k] = Math.min(999, v); return r; };
  me.furn = cnt(s.furn); me.fish = cnt(s.fish);
  if (s.home && typeof s.home === 'object' && Number.isInteger(s.home.town) && s.home.town >= 0 && s.home.town < 16) {
    const items = Array.isArray(s.home.items) ? s.home.items.filter(a => Array.isArray(a) && typeof a[0] === 'string' && /^[a-z0-9]{1,16}$/.test(a[0]) && Number.isInteger(a[1]) && Number.isInteger(a[2]) && a[1] >= 0 && a[1] < 10 && a[2] >= 0 && a[2] < 6).slice(0, 60) : [];
    const store = Array.isArray(s.home.store) ? s.home.store.filter(validItem).slice(0, 48) : [];
    me.home = { town: s.home.town, items, store };
  }
  if (s.food && typeof s.food.id === 'string' && Number.isFinite(s.food.until)) me.food = { id: s.food.id.slice(0, 16), until: s.food.until };
  if (Array.isArray(s.mounts)) me.mounts = [...new Set(['braun', ...s.mounts.filter(x => typeof x === 'string' && /^[a-z]{1,16}$/.test(x))])];
  if (typeof s.mount === 'string' && me.mounts.includes(s.mount)) me.mount = s.mount;
  if (s.side && typeof s.side === 'object' && !Array.isArray(s.side)) for (const [k, v] of Object.entries(s.side)) if (/^[a-z0-9_]{1,24}$/.test(k) && v && Number.isInteger(v.s) && v.s >= 0 && v.s < 20) me.side[k] = { s: v.s, c: Number.isFinite(v.c) ? Math.max(0, v.c | 0) : 0, v: Number.isFinite(v.v) ? v.v | 0 : 0, on: v.on ? 1 : 0 };
  if (Number.isInteger(s.uq)) me.uq = s.uq;
  if (s.dq && typeof s.dq.d === 'string' && Array.isArray(s.dq.list)) me.dq = s.dq;
  if (Array.isArray(s.pets)) me.pets = s.pets.filter(p => typeof p === 'string').slice(0, 8);
  if (typeof s.petType === 'string') me.petType = s.petType;
  if (Array.isArray(s.ah)) me.ah = s.ah.filter(o => o && validItem(o.it) && Number.isFinite(o.p) && Number.isFinite(o.at)).slice(0, 6);
  if (Number.isInteger(s.camp) && s.camp >= -1 && s.camp < CAMPS.length) me.camp = s.camp;
  if (typeof s.pet === 'boolean') me.pet = s.pet;
  if (typeof s.horse === 'boolean') me.horse = s.horse;
  if (s.tal && typeof s.tal === 'object') for (const k of ['k', 'z', 'w']) if (Number.isInteger(s.tal[k])) me.tal[k] = clamp(s.tal[k], 0, 98);
  if (s.ach && typeof s.ach === 'object') { me.ach = {}; for (const k in s.ach) if (s.ach[k] === 1) me.ach[k] = 1; }
  if (s.daily && typeof s.daily.d === 'string' && Number.isInteger(s.daily.s)) me.daily = { d: s.daily.d.slice(0, 10), s: clamp(s.daily.s, 0, 999) };
  if (s.stats && typeof s.stats === 'object') for (const k in me.stats) if (Number.isInteger(s.stats[k])) me.stats[k] = Math.max(0, s.stats[k]);
  if (Array.isArray(s.inv)) me.inv = s.inv.filter(validItem).slice(0, INV_MAX);
  if (s.eq && typeof s.eq === 'object') for (const k of EQ_SLOTS) if (validItem(s.eq[k]) && s.eq[k].s === slotKind(k)) me.eq[k] = s.eq[k];
  if (s.quest && Number.isInteger(s.quest.i) && Number.isInteger(s.quest.n)) me.quest = { i: Math.max(0, s.quest.i), n: Math.max(0, s.quest.n) };
  if (s.chests && typeof s.chests === 'object') { me.chests = {}; for (const k in s.chests) if (Number.isFinite(s.chests[k])) me.chests[k] = s.chests[k]; }
  return true;
}
const local = {
  get(k) { try { return JSON.parse(localStorage.getItem('glimmer2-' + k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem('glimmer2-' + k, JSON.stringify(v)); } catch (e) {} },
};
applySave(local.get('save'));
recalc(); me.hp = ST.maxHp; me.mp = ST.maxMp;
const buffOn = () => performance.now() < me.buffUntil;
const atkNow = () => Math.round(ST.atk * (buffOn() ? 1.25 : 1) * (window.atkMul ? window.atkMul() : 1));

// ================= Ton und Musik =================
let actx = null, muted = !!local.get('mute'), musicOff = !!local.get('musicoff'), audioReady = false;
function ac() { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); return actx; }
let inMusic = false;
function tone(freq, dur = .08, type = 'square', vol = .05, delay = 0, slide = 0, attack = 0) {
  if (muted || !audioReady) return;
  vol *= inMusic ? (window.__mvol ?? 1) : (window.__vol ?? 1); if (vol <= .0002) return;
  try {
    const a = ac(), t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
    if (attack) { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); } else g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
  } catch (e) {}
}
const midi = n => 440 * Math.pow(2, (n - 69) / 12);
const sfx = {
  swing: () => tone(700, .07, 'triangle', .03, 0, .4),
  hit: () => { tone(160, .08, 'square', .05, 0, .6); tone(90, .1, 'sine', .06); },
  crit: () => { tone(220, .1, 'square', .06, 0, .5); tone(1400, .06, 'triangle', .03); },
  hurt: () => tone(120, .16, 'sawtooth', .05, 0, .5),
  coin: () => { tone(988, .05, 'triangle', .04); tone(1319, .08, 'triangle', .04, .05); },
  level: () => [523, 659, 784, 1046, 1319].forEach((f, i) => tone(f, .2, 'triangle', .06, i * .08)),
  chest: () => [392, 523, 659, 784].forEach((f, i) => tone(f, .12, 'triangle', .05, i * .06)),
  drink: () => tone(420, .18, 'sine', .05, 0, 1.8),
  die: () => [330, 262, 196, 131].forEach((f, i) => tone(f, .25, 'sawtooth', .05, i * .15)),
  clang: () => { tone(1250, .12, 'square', .02); tone(1870, .09, 'triangle', .02, .01); },
  shrine: () => [659, 880, 1175, 1568].forEach((f, i) => tone(f, .5, 'sine', .04, i * .1, 0, .05)),
  roar: () => { tone(90, .6, 'sawtooth', .06, 0, .5); tone(70, .7, 'square', .04, .05, .6); },
  splash: () => tone(500, .12, 'sine', .015, 0, .4),
  fire: () => { tone(300, .25, 'sawtooth', .04, 0, .4); tone(120, .3, 'square', .03, .05, .5); },
  boom: () => { tone(80, .35, 'sawtooth', .07, 0, .4); tone(50, .4, 'square', .05, 0, .5); },
  whirl: () => [500, 700, 900].forEach((f, i) => tone(f, .1, 'triangle', .04, i * .05, .5)),
  frost: () => { tone(1800, .5, 'sine', .03, 0, .4); tone(2400, .4, 'triangle', .02, .05, .3); },
  heal: () => [523, 784, 1046].forEach((f, i) => tone(f, .4, 'sine', .04, i * .08, 0, .04)),
  dash: () => tone(400, .12, 'triangle', .03, 0, 2),
  portal: () => [262, 330, 392, 523, 659].forEach((f, i) => tone(f, .3, 'sine', .04, i * .07, 0, .03)),
  neigh: () => { tone(700, .35, 'sawtooth', .025, 0, 1.4); tone(520, .25, 'sawtooth', .02, .3, .7); },
  tele: () => tone(240, .5, 'square', .025, 0, 1.6),
  ach: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, .22, 'triangle', .05, i * .09)),
};
const SCALES = { village: [60, 64, 67, 69, 72, 74], 0: [60, 62, 64, 67, 69, 72], 1: [57, 60, 62, 64, 67, 69], 2: [62, 63, 66, 67, 69, 70], 3: [55, 58, 60, 62, 65], 4: [57, 60, 62, 63, 67], 5: [45, 48, 50, 51, 55], camp: [55, 59, 62, 64, 67], dungeon: [50, 53, 55, 56, 60, 62] };
let beat = 0, curZoneKey = 'village', curBiome = 0;
function musicTick() {
  if (muted || musicOff || !audioReady || document.hidden) return;
  beat++; inMusic = true; try { musicBody(); } finally { inMusic = false; }
}
function musicBody() {
  const sc = SCALES[curZoneKey] || SCALES[curBiome] || SCALES[0], down = (DI.night || scene === 'dungeon') ? -12 : 0;
  if (Math.random() < (DI.night || scene === 'dungeon' ? .35 : .5)) tone(midi(pick(sc) + down), .7, 'triangle', .018, 0, 0, .01);
  if (beat % 8 === 0) for (const k of [0, 2, 4]) tone(midi(sc[k % sc.length] - 12 + down), 3.2, 'sine', .014, 0, 0, .8);
  if (scene === 'world' && !DI.night && (curBiome === 0 || curBiome === 1) && Math.random() < .12) { tone(2600 + Math.random() * 800, .06, 'sine', .012, 0, 1.3); tone(3000 + Math.random() * 600, .05, 'sine', .01, .09, 1.2); }
  if (scene === 'dungeon' && Math.random() < .06) tone(1600 + Math.random() * 500, .05, 'sine', .01, 0, .7);
}
setInterval(musicTick, 420);
function unlockAudio() { if (audioReady) return; audioReady = true; try { ac().resume(); } catch (e) {} }
window.addEventListener('pointerdown', unlockAudio);
window.addEventListener('keydown', unlockAudio);
