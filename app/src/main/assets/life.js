'use strict';
// ================= Haus, Reittiere, Angeln, Kochen, Events, Weltbosse (App-Ausbau 4) =================
const BUFF_MS = 10 * 60000;
const hasHome = () => !!me.home;
const homeTown = () => me.home ? TOWNS[me.home.town] : null;
const houseOf = t => t.houses[3]; // das Haus unten rechts in jeder Stadt
const doorOf = t => { const [hx, hy] = houseOf(t); return { x: hx + 1.5, y: hy + 2.35 }; };

// ---------- Möbel ----------
// w,h in Feldern; c = Gemütlichkeit; use = Funktion im Haus
const FURN = {
  bett:     { name: 'Bett', w: 2, h: 1, price: 300, c: 3, use: 'Schlafen: volles Leben und Mana, dazu der Buff „Ausgeruht“.' },
  truhe:    { name: 'Truhe', w: 1, h: 1, price: 400, c: 1, use: 'Lager mit 48 Plätzen für Ausrüstung.' },
  herd:     { name: 'Kochstelle', w: 1, h: 1, price: 350, c: 2, use: 'Kochen zu Hause.' },
  tisch:    { name: 'Tisch', w: 2, h: 1, price: 150, c: 2 },
  stuhl:    { name: 'Stuhl', w: 1, h: 1, price: 60, c: 1 },
  teppich:  { name: 'Teppich', w: 2, h: 2, price: 200, c: 3, floor: true },
  pflanze:  { name: 'Topfpflanze', w: 1, h: 1, price: 80, c: 2 },
  regal:    { name: 'Bücherregal', w: 2, h: 1, price: 220, c: 2 },
  kamin:    { name: 'Kamin', w: 2, h: 1, price: 450, c: 4 },
  aquarium: { name: 'Aquarium', w: 2, h: 1, price: 600, c: 3, use: 'Zeigt die Fische, die du gefangen hast.' },
  trophae:  { name: 'Trophäenwand', w: 2, h: 1, price: 500, c: 3, use: 'Zeigt deine besiegten Weltbosse.' },
  baum:     { name: 'Weihnachtsbaum', w: 1, h: 1, price: 0, c: 5, event: 'winter' },
  kuerbis:  { name: 'Kürbislaterne', w: 1, h: 1, price: 0, c: 4, event: 'halloween' },
  schnee:   { name: 'Schneekugel', w: 1, h: 1, price: 0, c: 3, event: 'winter' },
};
const ROOM_W = 10, ROOM_H = 6;
function comfort() { return me.home ? me.home.items.reduce((a, [id]) => a + ((FURN[id] && FURN[id].c) || 0), 0) : 0; }
const restBonus = () => Math.min(.25, .05 + comfort() * .01);
function cellsOf(id, x, y) { const f = FURN[id], out = []; for (let j = 0; j < f.h; j++) for (let i = 0; i < f.w; i++) out.push([x + i, y + j]); return out; }
function canPlace(id, x, y) {
  const f = FURN[id]; if (!f || x < 0 || y < 0 || x + f.w > ROOM_W || y + f.h > ROOM_H) return false;
  for (const [iid, ix, iy] of me.home.items) {
    const g = FURN[iid]; if (!g || !!g.floor !== !!f.floor) continue;
    if (x < ix + g.w && x + f.w > ix && y < iy + g.h && y + f.h > iy) return false;
  }
  return true;
}
const homeHas = id => !!me.home && me.home.items.some(a => a[0] === id);

// Pixel-Möbel für den Raum (S = Größe eines Feldes)
function drawFurn(g, id, x, y, S) {
  const r = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(x + a * S / 16, y + b * S / 16, w * S / 16, h * S / 16); };
  const f = FURN[id], W2 = f.w * 16, H2 = f.h * 16;
  switch (id) {
    case 'bett': r(1, 3, 30, 12, '#5a3a22'); r(2, 4, 28, 9, '#e8e0d0'); r(2, 4, 8, 9, '#ffffff'); r(10, 4, 20, 9, '#b8403a'); r(10, 6, 20, 1, '#8f2e2a'); r(1, 13, 2, 3, '#3a2414'); r(29, 13, 2, 3, '#3a2414'); break;
    case 'truhe': r(2, 5, 12, 10, '#7a4a22'); r(2, 5, 12, 3, '#9a6030'); r(2, 8, 12, 1, '#3a2414'); r(7, 8, 2, 3, '#ffd23a'); break;
    case 'herd': r(2, 3, 12, 12, '#5d5d66'); r(3, 4, 10, 4, '#2a2a30'); r(4, 10, 8, 4, '#2a1a10'); r(5, 11, 6, 2, '#ff8a3a'); r(6, 11, 2, 1, '#ffd23a'); break;
    case 'tisch': r(1, 5, 30, 5, '#8a5a30'); r(1, 5, 30, 1, '#a8743e'); r(3, 10, 2, 5, '#5a3a22'); r(27, 10, 2, 5, '#5a3a22'); r(13, 2, 6, 3, '#e8e0d0'); break;
    case 'stuhl': r(4, 2, 8, 6, '#8a5a30'); r(4, 8, 8, 3, '#a8743e'); r(4, 11, 2, 4, '#5a3a22'); r(10, 11, 2, 4, '#5a3a22'); break;
    case 'teppich': r(1, 1, 30, 30, '#7a2a3a'); r(3, 3, 26, 26, '#a8403a'); r(6, 6, 20, 20, '#d8a050'); r(9, 9, 14, 14, '#a8403a'); break;
    case 'pflanze': r(4, 10, 8, 5, '#a8603a'); r(5, 3, 6, 7, '#3f8a3a'); r(2, 5, 4, 4, '#4fa04a'); r(10, 4, 4, 5, '#4fa04a'); r(7, 1, 2, 3, '#6fc060'); break;
    case 'regal': r(1, 1, 30, 14, '#5a3a22'); r(2, 2, 28, 5, '#2a1a10'); r(2, 8, 28, 5, '#2a1a10'); for (let i = 0; i < 9; i++) { r(3 + i * 3, 3, 2, 4, ['#b8403a', '#3a6ab8', '#4fa04a', '#d8a050'][i % 4]); r(3 + i * 3, 9, 2, 4, ['#d8a050', '#7a4ab8', '#b8403a'][i % 3]); } break;
    case 'kamin': r(1, 1, 30, 14, '#7a7a82'); r(3, 3, 26, 2, '#5d5d66'); r(8, 6, 16, 9, '#1a1010'); r(10, 10, 12, 4, '#ff8a3a'); r(13, 8, 6, 3, '#ffd23a'); r(0, 0, 32, 2, '#9a9aa2'); break;
    case 'aquarium': {
      r(1, 2, 30, 12, '#2a4a6a'); r(2, 3, 28, 10, '#4a90c0'); r(2, 11, 28, 2, '#d8c080'); r(1, 14, 30, 2, '#3a2414');
      const kinds = Object.keys(me.fish).filter(k => FISH[k] && !FISH[k].junk).slice(0, 6);
      kinds.forEach((k, i) => { const fx = 4 + (i % 3) * 9 + Math.round(Math.sin(Date.now() / 600 + i) * 2), fy = 4 + Math.floor(i / 3) * 4; r(fx, fy, 4, 2, FISH[k].col); r(fx - 1, fy, 1, 2, FISH[k].col); });
      break;
    }
    case 'trophae': {
      r(1, 1, 30, 13, '#5a3a22'); r(2, 2, 28, 11, '#3a2414');
      const got = [me.wb > 0, (me.wbk & 1) > 0, (me.wbk & 2) > 0];
      [['#9fd8ff', '#3a6ab8'], ['#e8c070', '#a8743e'], ['#7ab040', '#3f6a2a']].forEach(([a, b], i) => { if (got[i]) { r(4 + i * 9, 4, 6, 6, b); r(5 + i * 9, 5, 4, 3, a); } else r(4 + i * 9, 4, 6, 6, '#241810'); });
      break;
    }
    case 'baum': r(7, 12, 2, 4, '#5a3a22'); r(3, 9, 10, 3, '#2f7a3a'); r(4, 6, 8, 3, '#3f8a3a'); r(5, 3, 6, 3, '#4fa04a'); r(7, 1, 2, 2, '#ffd23a'); r(4, 10, 1, 1, '#ff5a5a'); r(10, 7, 1, 1, '#5ab8ff'); r(6, 4, 1, 1, '#ffd23a'); r(11, 10, 1, 1, '#ffd23a'); break;
    case 'kuerbis': r(3, 6, 10, 8, '#e07a20'); r(5, 5, 6, 1, '#c06010'); r(7, 3, 2, 3, '#3f6a2a'); r(5, 8, 2, 2, '#ffd23a'); r(9, 8, 2, 2, '#ffd23a'); r(5, 11, 6, 1, '#ffd23a'); break;
    case 'schnee': r(4, 12, 8, 3, '#5a3a22'); r(3, 3, 10, 10, 'rgba(200,230,255,.7)'); r(6, 8, 4, 4, '#ffffff'); r(7, 6, 2, 2, '#ffffff'); r(5, 4, 1, 1, '#ffffff'); r(10, 5, 1, 1, '#ffffff'); break;
    default: r(1, 1, W2 - 2, H2 - 2, '#888');
  }
}

// ---------- Haus: Ansicht, Einrichten, Truhe ----------
let homeSel = null, homeTab = 'room';
function renderHome() {
  const t = homeTown(), outer = modalFrame(`Dein Haus in ${t.name}`), wrap = el('div', 'homegrid'), body = el('div', 'homeside'); wrap.append(body); outer.append(wrap);
  const cv = document.createElement('canvas'); cv.className = 'homeview'; cv.width = ROOM_W * 32; cv.height = ROOM_H * 32 + 16;
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  // Wand und Boden
  g.fillStyle = '#6a4a3a'; g.fillRect(0, 0, cv.width, 16); g.fillStyle = '#7a5a48'; for (let i = 0; i < ROOM_W * 2; i++) g.fillRect(i * 16 + 2, 4, 12, 8);
  for (let y = 0; y < ROOM_H; y++) for (let x = 0; x < ROOM_W; x++) { g.fillStyle = (x + y) % 2 ? '#a8743e' : '#9a6834'; g.fillRect(x * 32, 16 + y * 32, 32, 32); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x * 32, 16 + y * 32 + 31, 32, 1); }
  const sorted = me.home.items.slice().sort((a, b) => (FURN[b[0]] && FURN[b[0]].floor ? 1 : 0) - (FURN[a[0]] && FURN[a[0]].floor ? 1 : 0) || a[2] - b[2]);
  for (const [id, x, y] of sorted) if (FURN[id]) drawFurn(g, id, x * 32, 16 + y * 32, 32);
  if (homeHas('kamin') || homeHas('kuerbis')) { const gr = g.createRadialGradient(cv.width / 2, cv.height / 2, 20, cv.width / 2, cv.height / 2, cv.width * .7); gr.addColorStop(0, 'rgba(255,180,90,0)'); gr.addColorStop(1, 'rgba(255,140,60,.12)'); g.fillStyle = gr; g.fillRect(0, 0, cv.width, cv.height); }
  cv.addEventListener('click', e => {
    const rc = cv.getBoundingClientRect(), cx = Math.floor((e.clientX - rc.left) / rc.width * ROOM_W), cy = Math.floor(((e.clientY - rc.top) / rc.height * cv.height - 16) / 32);
    if (cy < 0 || cy >= ROOM_H) return;
    if (homeSel) {
      if ((me.furn[homeSel] || 0) <= 0) { homeSel = null; renderHome(); return; }
      if (!canPlace(homeSel, cx, cy)) { toast('Da passt das nicht hin.'); return; }
      me.home.items.push([homeSel, cx, cy]); me.furn[homeSel]--; if (!me.furn[homeSel]) { delete me.furn[homeSel]; homeSel = null; }
      sfx.coin(); dirty(); renderHome(); return;
    }
    // Möbel antippen: benutzen oder wegräumen
    const hit = me.home.items.slice().reverse().find(([id, x, y]) => FURN[id] && cx >= x && cx < x + FURN[id].w && cy >= y && cy < y + FURN[id].h);
    if (!hit) return;
    const [id] = hit;
    if (id === 'bett') return sleep();
    if (id === 'truhe') { homeTab = 'store'; return renderHome(); }
    if (id === 'herd') { closeModal(); return openCook('Kochstelle'); }
    toast(`${FURN[id].name}: unten auf „Wegräumen“ tippen, um es zu verschieben.`);
  });
  wrap.prepend(cv); body.append(el('p', 'muted', `Gemütlichkeit ${comfort()} · Ausgeruht gibt +${Math.round(restBonus() * 100)} % Erfahrung für 20 Minuten.`));
  const tabs = el('div', 'tabs small');
  for (const [k, n] of [['room', 'Einrichten'], ['shop', 'Möbel kaufen'], ['store', 'Truhe']]) { const b = el('button', 'tab' + (homeTab === k ? ' on' : ''), n); b.addEventListener('click', () => { homeTab = k; homeSel = null; renderHome(); }); tabs.append(b); }
  body.append(tabs);
  const act = el('div', 'row');
  if (homeHas('bett')) { const b = el('button', 'btn gold', 'Schlafen'); b.addEventListener('click', sleep); act.append(b); }
  if (homeHas('herd')) { const b = el('button', 'btn', 'Kochen'); b.addEventListener('click', () => { closeModal(); openCook('Kochstelle'); }); act.append(b); }
  if (act.children.length) body.append(act);
  if (homeTab === 'room') {
    const own = Object.entries(me.furn).filter(([id, n]) => FURN[id] && n > 0);
    body.append(el('p', 'muted', homeSel ? `Tippe in den Raum, um ${FURN[homeSel].name} aufzustellen.` : own.length ? 'Wähle ein Möbelstück und tippe dann in den Raum.' : 'Du hast keine Möbel im Lager. Kauf welche im Reiter „Möbel kaufen“.'));
    const row = el('div', 'row');
    for (const [id, n] of own) { const b = el('button', 'btn small' + (homeSel === id ? ' gold' : ''), `${FURN[id].name} ×${n}`); b.addEventListener('click', () => { homeSel = homeSel === id ? null : id; renderHome(); }); row.append(b); }
    body.append(row);
    if (me.home.items.length) {
      body.append(el('h3', null, 'Wegräumen'));
      const r2 = el('div', 'row');
      me.home.items.forEach((a, i) => { if (!FURN[a[0]]) return; const b = el('button', 'btn small', FURN[a[0]].name); b.addEventListener('click', () => { me.home.items.splice(i, 1); me.furn[a[0]] = (me.furn[a[0]] || 0) + 1; dirty(); renderHome(); }); r2.append(b); });
      body.append(r2);
    }
  } else if (homeTab === 'shop') {
    const grid = el('div', 'shop-grid');
    for (const [id, f] of Object.entries(FURN)) {
      if (f.event) continue;
      const b = el('button', 'shop-item'); b.append(el('b', null, f.name), el('small', 'muted', f.use || `Gemütlichkeit +${f.c}`), el('span', null, f.price + ' Gold'));
      b.disabled = me.gold < f.price;
      b.addEventListener('click', () => { if (me.gold < f.price) return; me.gold -= f.price; me.furn[id] = (me.furn[id] || 0) + 1; sfx.coin(); toast(`${f.name} gekauft. Stell es im Reiter „Einrichten“ auf.`); dirty(); renderHome(); });
      grid.append(b);
    }
    body.append(grid);
  } else {
    if (!homeHas('truhe')) { body.append(el('p', 'muted', 'Stell eine Truhe auf, dann kannst du hier Ausrüstung lagern.')); return; }
    body.append(el('p', 'muted', `Truhe ${me.home.store.length} / 48 · Tasche ${me.inv.length} / ${INV_MAX}`));
    const col = (title, list, to, toMax, label) => {
      body.append(el('h3', null, title));
      const row = el('div', 'row');
      if (!list.length) row.append(el('span', 'muted', 'leer'));
      list.forEach((it, i) => { const b = el('button', 'btn small r' + it.r, `${itemName(it)} · ${RARITY[it.r]}`); b.title = label; b.addEventListener('click', () => { if (to.length >= toMax) { toast('Dort ist kein Platz mehr.'); return; } to.push(list.splice(i, 1)[0]); dirty(); renderHome(); }); row.append(b); });
      body.append(row);
    };
    col('In der Truhe (antippen: in die Tasche)', me.home.store, me.inv, INV_MAX, 'In die Tasche');
    col('In der Tasche (antippen: in die Truhe)', me.inv, me.home.store, 48, 'In die Truhe');
  }
}
function sleep() {
  me.hp = ST.maxHp; me.mp = ST.maxMp; me.rested = Date.now() + 20 * 60000; local.set('rested', me.rested);
  closeModal(); sfx.level(); toast(`Gut geschlafen! Ausgeruht: +${Math.round(restBonus() * 100)} % Erfahrung für 20 Minuten.`);
  const ov = el('div', 'sleepfade'); $('game').append(ov); setTimeout(() => ov.remove(), 1600); dirty();
}
me.rested = Number(local.get('rested')) || 0;
function buyHouse(ti) {
  const price = 2500, t = TOWNS[ti];
  if (me.home) {
    if (me.home.town === ti) return;
    if (!confirmBox(`Umziehen nach ${t.name}? Möbel und Truhe kommen mit.`, () => { me.home.town = ti; dirty(); toast(`Du wohnst jetzt in ${t.name}.`); })) return;
    return;
  }
  if (ST.lvl < 6) { toast('Häuser verkauft der Bürgermeister erst ab Stufe 6.'); return; }
  if (me.gold < price) { toast(`Das Haus kostet ${price} Gold. Dir fehlen noch ${price - me.gold}.`); return; }
  confirmBox(`Das Haus in ${t.name} kaufen? Kostet ${price} Gold. Ein Bett und ein Stuhl sind schon drin.`, () => {
    me.gold -= price; me.home = { town: ti, items: [['bett', 0, 0], ['stuhl', 3, 1]], store: [] };
    sfx.ach(); toast(`Willkommen zu Hause! Dein Haus in ${t.name} gehört dir.`); addSys('Tipp: Im Haus kannst du schlafen, kochen, Ausrüstung lagern und einrichten.'); dirty(); modal = 'home'; renderModal();
  });
}
function confirmBox(text, yes) {
  const body = modalFrame('Sicher?'); body.append(el('p', null, text));
  const row = el('div', 'row'), n = el('button', 'btn', 'Abbrechen'), y = el('button', 'btn gold', 'Ja');
  n.addEventListener('click', closeModal); y.addEventListener('click', () => { closeModal(); yes(); });
  row.append(n, y); body.append(row); return true;
}

// ---------- Reittiere ----------
const MOUNTS = {
  braun:  { name: 'Braunes Pferd', spd: 1, filter: 'none', price: 0, desc: 'Treu und zuverlässig.' },
  schimmel: { name: 'Schimmel', spd: 1.1, filter: 'grayscale(1) brightness(1.7)', price: 1500, desc: '10 % schneller als das braune Pferd.' },
  rappe:  { name: 'Rappe', spd: 1.2, filter: 'grayscale(1) brightness(.45) contrast(1.3)', price: 3500, lvl: 12, desc: '20 % schneller. Ab Stufe 12.' },
  frost:  { name: 'Frostross', spd: 1.25, filter: 'hue-rotate(170deg) saturate(1.6) brightness(1.3)', snow: 60, desc: '25 % schneller. Nur auf dem Wintermarkt, für Schneeflocken.' },
  geist:  { name: 'Geisterross', spd: 1.25, filter: 'grayscale(.4) brightness(1.4) hue-rotate(100deg) opacity(.75)', candy: 60, desc: '25 % schneller und halb durchsichtig. Nur an Halloween.' },
  flamme: { name: 'Flammenross', spd: 1.35, filter: 'hue-rotate(-30deg) saturate(2.2) brightness(1.1)', price: 9000, lvl: 22, desc: '35 % schneller und brennt. Ab Stufe 22.' },
};
function applyMount() { const m = MOUNTS[me.mount] || MOUNTS.braun; window.MOUNT_SPD = m.spd; }
applyMount();
window.drawMyHorse = function (X, Y, z, face, moving, now) {
  const m = MOUNTS[me.mount] || MOUNTS.braun;
  if (m.filter === 'none') return drawHorse(X, Y, z, face, moving, now);
  ctx.save(); ctx.filter = m.filter; try { drawHorse(X, Y, z, face, moving, now); } finally { ctx.restore(); }
  if (me.mount === 'flamme' && Math.random() < .5) parts.push({ k: 'ember', x: me.x + rnd(-.5, .5), y: me.y - rnd(0, .4), vx: rnd(-.2, .2), vy: -rnd(.5, 1.2), t0: now, life: .5, seed: Math.random(), glow: .3 });
  if (me.mount === 'frost' && moving && Math.random() < .3) spawnPart('psnow', me.x + rnd(-.5, .5), me.y - rnd(0, .3), { vx: rnd(-.2, .2), vy: rnd(.1, .4), life: .8 });
};
function renderStable(body) {
  if (!me.horse) return;
  body.append(el('h3', null, 'Reittiere'));
  const grid = el('div', 'shop-grid');
  for (const [id, m] of Object.entries(MOUNTS)) {
    const own = me.mounts.includes(id), act = me.mount === id;
    if (!own && ((m.snow && !eventOn('winter')) || (m.candy && !eventOn('halloween')))) continue;
    const cost = m.snow ? `${m.snow} Schneeflocken` : m.candy ? `${m.candy} Süßigkeiten` : `${m.price} Gold`;
    const b = el('button', 'shop-item'); b.append(el('b', null, m.name), el('small', 'muted', m.desc), el('span', null, act ? 'Im Stall bereit' : own ? 'Satteln' : cost));
    const afford = m.snow ? me.snow >= m.snow : m.candy ? me.candy >= m.candy : me.gold >= m.price;
    b.disabled = act || (!own && (!afford || ST.lvl < (m.lvl || 0)));
    b.addEventListener('click', () => {
      if (!own) { if (!afford || ST.lvl < (m.lvl || 0)) return; if (m.snow) me.snow -= m.snow; else if (m.candy) me.candy -= m.candy; else me.gold -= m.price; me.mounts.push(id); sfx.neigh(); }
      me.mount = id; applyMount(); toast(`${m.name} ist gesattelt.`); dirty(); renderModal();
    });
    grid.append(b);
  }
  body.append(grid);
}

// ---------- Angeln ----------
const FISH = {
  barsch:  { name: 'Barsch', col: '#8aa060', w: 30, price: 6 },
  forelle: { name: 'Forelle', col: '#c08a9a', w: 22, price: 9, b: [BI.FOREST, BI.MEADOW] },
  karpfen: { name: 'Karpfen', col: '#b89a50', w: 20, price: 8, b: [BI.MEADOW, BI.SWAMP] },
  wels:    { name: 'Wüstenwels', col: '#a08a70', w: 18, price: 14, b: [BI.DESERT] },
  schmerle: { name: 'Moorschmerle', col: '#5a7040', w: 18, price: 14, b: [BI.SWAMP, BI.RUINS] },
  hecht:   { name: 'Hecht', col: '#6a8a5a', w: 8, price: 30, rare: 1 },
  gold:    { name: 'Goldfisch', col: '#ffb020', w: 4, price: 60, rare: 2 },
  glitzer: { name: 'Glitzerfisch', col: '#9fd8ff', w: 1.5, price: 150, rare: 3 },
  stiefel: { name: 'Alter Stiefel', col: '#5a3a22', w: 8, price: 1, junk: true },
  flasche: { name: 'Flaschenpost', col: '#7ab8a0', w: 2.5, price: 0, junk: true, treasure: true },
};
let fishing = null;
function nearWater() {
  if (scene !== 'world' || me.riding) return null;
  let best = null, bd = 1.6;
  for (let y = Math.floor(me.y) - 2; y <= Math.floor(me.y) + 2; y++) for (let x = Math.floor(me.x) - 2; x <= Math.floor(me.x) + 2; x++) {
    if (!inB(x, y) || GR[idx(x, y)] !== G.WATER) continue;
    const d = Math.hypot(x + .5 - me.x, y + .5 - me.y); if (d < bd) { bd = d; best = { x: x + .5, y: y + .5 }; }
  }
  return best;
}
function rollFish() {
  const b = curBiome, list = Object.entries(FISH).filter(([, f]) => !f.b || f.b.includes(b));
  const luck = homeHas('aquarium') ? 1.3 : 1;
  const tot = list.reduce((a, [, f]) => a + f.w * (f.rare ? luck : 1), 0); let r = Math.random() * tot;
  for (const [id, f] of list) { r -= f.w * (f.rare ? luck : 1); if (r <= 0) return id; }
  return 'barsch';
}
function startFishing(spot) {
  if (fishing) return;
  if (!me.rod) { toast('Du brauchst eine Angel. Mira im Dorf verkauft eine.'); return; }
  me.dir = Math.abs(spot.x - me.x) > Math.abs(spot.y - me.y) ? (spot.x > me.x ? 1 : 3) : (spot.y > me.y ? 2 : 0);
  target = null; path = [];
  fishing = { x: spot.x, y: spot.y, px: me.x, py: me.y, bite: performance.now() + rnd(2200, 6500), state: 'wait' };
  sfx.swing(); renderFishUi();
}
function renderFishUi() {
  let box = $('fishUi');
  if (!fishing) { if (box) box.remove(); return; }
  if (!box) { box = el('button', 'fishui'); box.id = 'fishUi'; $('game').append(box); box.addEventListener('pointerdown', e => { e.preventDefault(); reel(); }); }
  box.className = 'fishui' + (fishing.state === 'bite' ? ' bite' : '');
  box.textContent = fishing.state === 'bite' ? 'Biss! Jetzt tippen!' : 'Warte auf einen Biss … (tippen zum Einholen)';
}
function reel() {
  if (!fishing) return;
  const now = performance.now();
  if (fishing.state !== 'bite') { toast('Zu früh! Der Fisch ist weg.'); fishing = null; renderFishUi(); return; }
  const id = rollFish(), f = FISH[id]; fishing = null; renderFishUi();
  me.fishN++;
  if (f.treasure) { const g = rint(40, 160); me.gold += g; toast(`Eine Flaschenpost! Darin: eine Schatzkarte und ${g} Gold.`); sfx.chest(); }
  else { me.fish[id] = (me.fish[id] || 0) + 1; toast(f.junk ? `Na toll, ein ${f.name}.` : `Gefangen: ${f.name}!${f.rare ? ' Ein seltener Fang!' : ''}`); f.rare ? sfx.ach() : sfx.coin(); }
  floatText(me.x, me.y - 1.3, f.name, f.rare ? '#ffd23a' : '#bfe8ff', !!f.rare);
  for (let i = 0; i < 8; i++) spawnPart('psplash', fishingSpot.x + rnd(-.3, .3), fishingSpot.y + rnd(-.2, .2), { life: .5 });
  if (window.dqProgress) dqProgress('fish'); dirty();
}
let fishingSpot = { x: 0, y: 0 };
function fishTick(now) {
  if (!fishing) return;
  fishingSpot = fishing;
  if (Math.hypot(me.x - fishing.px, me.y - fishing.py) > .3 || me.dead || scene !== 'world') { fishing = null; renderFishUi(); return; }
  if (fishing.state === 'wait' && now > fishing.bite) { fishing.state = 'bite'; fishing.until = now + 950; sfx.hit(); if (window.buzz) buzz([40, 30, 40]); renderFishUi(); }
  else if (fishing.state === 'bite' && now > fishing.until) { toast('Der Fisch hat sich losgerissen.'); fishing = null; renderFishUi(); }
}
function drawBobber(now, cam) {
  if (!fishing) return;
  const s = cam.s, X = fishing.x * s - cam.cx, Y = fishing.y * s - cam.cy, z = cam.zoom, PX = me.x * s - cam.cx, PY = (me.y - .9) * s - cam.cy;
  const dip = fishing.state === 'bite' ? Math.sin(now / 40) * 3 * z + 3 * z : Math.sin(now / 400) * 1.2 * z;
  ctx.strokeStyle = 'rgba(240,240,240,.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(PX + 6 * z, PY); ctx.quadraticCurveTo((PX + X) / 2, Math.min(PY, Y) - 10 * z, X, Y + dip); ctx.stroke();
  ctx.strokeStyle = `rgba(220,240,255,${.5 + .3 * Math.sin(now / 300)})`; ctx.beginPath(); ctx.ellipse(X, Y + 2 * z, (5 + (now / 80) % 6) * z, 2 * z, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.fillRect(X - 2 * z, Y + dip - 3 * z, 4 * z, 3 * z); ctx.fillStyle = '#e5533f'; ctx.fillRect(X - 2 * z, Y + dip - 5 * z, 4 * z, 2 * z);
}

// ---------- Kochen und Essen ----------
const FOODS = {
  grill:  { name: 'Gegrillter Fisch', need: { any: 1 }, desc: '+15 % Leben', hp: .15 },
  suppe:  { name: 'Fischsuppe', need: { any: 2, gel: 1 }, desc: 'Regeneriert 1 % Leben pro Sekunde', regen: .01 },
  hecht:  { name: 'Hechtfilet', need: { hecht: 1 }, desc: '+12 % Angriff', atk: .12 },
  gratin: { name: 'Goldfisch-Gratin', need: { gold: 1 }, desc: '+25 % Gold', gold: .25 },
  sushi:  { name: 'Glitzer-Sushi', need: { glitzer: 1 }, desc: '+10 % kritische Treffer, +10 % Angriff', crit: .1, atk: .1 },
  wels:   { name: 'Wels am Spieß', need: { wels: 1 }, desc: '+10 % Leben, +8 % Angriff', hp: .1, atk: .08 },
  moor:   { name: 'Moorschmerlen-Eintopf', need: { schmerle: 2 }, desc: '+20 % Mana, Mana lädt schneller', mp: .2, mpr: .3 },
  lebku:  { name: 'Lebkuchen', need: { lebkuchen: 1 }, desc: '+15 % Erfahrung', xp: .15, event: 1 },
  kuerb:  { name: 'Kürbissuppe', need: { kuerbisfl: 1 }, desc: '+15 % Erfahrung, +10 % Leben', xp: .15, hp: .1, event: 1 },
};
const commonFish = () => Object.keys(me.fish).filter(k => FISH[k] && !FISH[k].junk && !FISH[k].rare && k !== 'wels' && k !== 'schmerle').concat(Object.keys(me.fish).filter(k => k === 'wels' || k === 'schmerle'));
function canCook(f) {
  for (const [k, n] of Object.entries(f.need)) {
    if (k === 'any') { if (commonFish().reduce((a, id) => a + me.fish[id], 0) < n) return false; }
    else if (k === 'gel') { if ((me.mat.gel || 0) < n) return false; }
    else if ((me.fish[k] || 0) < n) return false;
  }
  return true;
}
function cookUse(f) {
  for (const [k, n] of Object.entries(f.need)) {
    if (k === 'any') { let left = n; for (const id of commonFish()) { while (left > 0 && me.fish[id] > 0) { me.fish[id]--; left--; } if (!me.fish[id]) delete me.fish[id]; } }
    else if (k === 'gel') me.mat.gel -= n;
    else { me.fish[k] -= n; if (!me.fish[k]) delete me.fish[k]; }
  }
}
let cookTitle = 'Lagerfeuer';
function openCook(title) { cookTitle = title; modal = 'cook'; renderModal(); }
function renderCook() {
  const body = modalFrame(`Kochen · ${cookTitle}`);
  const fishList = Object.entries(me.fish).filter(([k]) => FISH[k]).map(([k, n]) => `${FISH[k].name} ${n}`).join(', ');
  body.append(el('p', 'muted', fishList ? `Deine Fische: ${fishList}` : 'Du hast keine Fische. Mit einer Angel fängst du welche an jedem Ufer.'));
  if (me.food && me.food.until > Date.now()) body.append(el('p', null, `Gerade aktiv: ${FOODS[me.food.id] ? FOODS[me.food.id].name : '?'} (noch ${Math.ceil((me.food.until - Date.now()) / 60000)} Min). Neues Essen ersetzt es.`));
  const grid = el('div', 'shop-grid');
  for (const [id, f] of Object.entries(FOODS)) {
    if (f.event && !canCook(f)) continue;
    const need = Object.entries(f.need).map(([k, n]) => `${n}× ${k === 'any' ? 'beliebiger Fisch' : k === 'gel' ? 'Schleimgel' : k === 'lebkuchen' ? 'Lebkuchenteig' : k === 'kuerbisfl' ? 'Kürbisfleisch' : FISH[k].name}`).join(', ');
    const b = el('button', 'shop-item'); b.append(el('b', null, f.name), el('small', 'muted', `${f.desc} · 10 Minuten`), el('span', null, need));
    b.disabled = !canCook(f);
    b.addEventListener('click', () => { if (!canCook(f)) return; cookUse(f); eat(id); renderModal(); });
    grid.append(b);
  }
  body.append(grid);
}
function eat(id) {
  me.food = { id, until: Date.now() + BUFF_MS };
  const r = me.hp / ST.maxHp; recalc(); me.hp = Math.round(r * ST.maxHp);
  sfx.drink(); toast(`${FOODS[id].name}: ${FOODS[id].desc} für 10 Minuten.`); if (window.dqProgress) dqProgress('cook'); me.cooked = (me.cooked || 0) + 1; local.set('cooked', me.cooked); dirty();
}
me.cooked = Number(local.get('cooked')) || 0;
const foodOn = () => me.food && me.food.until > Date.now() && FOODS[me.food.id] ? FOODS[me.food.id] : null;
const _recalcL = recalc;
recalc = function () {
  const r = _recalcL.apply(this, arguments);
  const f = foodOn();
  if (f) {
    if (f.hp) ST.maxHp = Math.round(ST.maxHp * (1 + f.hp));
    if (f.mp) ST.maxMp = Math.round(ST.maxMp * (1 + f.mp));
    if (f.atk) ST.atk = Math.round(ST.atk * (1 + f.atk));
    if (f.crit) CB.crit += f.crit;
    if (f.gold) CB.gold *= 1 + f.gold;
    if (f.mpr) CB.mpr *= 1 + f.mpr;
  }
  return r;
};
const _gainXpL = gainXp;
gainXp = function (n) {
  let m = 1; const f = foodOn(); if (f && f.xp) m += f.xp; if (me.rested > Date.now()) m += restBonus(); if (eventOn('winter') || eventOn('halloween')) m += .05;
  return _gainXpL.call(this, Math.round(n * m));
};
let foodWas = null, regenAt = 0;
setInterval(() => {
  const f = foodOn(), key = f ? me.food.id : null;
  if (key !== foodWas) { if (foodWas && !key) { toast('Die Wirkung deines Essens ist vorbei.'); } foodWas = key; const r = me.hp / ST.maxHp; recalc(); me.hp = Math.min(ST.maxHp, Math.round(r * ST.maxHp)); }
  if (f && f.regen && !me.dead && me.hp < ST.maxHp) me.hp = Math.min(ST.maxHp, me.hp + ST.maxHp * f.regen);
}, 1000);
// Essens- und Ausgeruht-Anzeige im HUD
const buffHud = document.createElement('span'); buffHud.id = 'hudBuff'; document.querySelector('.info').append(buffHud);
setInterval(() => {
  const f = foodOn(), out = [];
  if (f) out.push(`🍲 ${Math.ceil((me.food.until - Date.now()) / 60000)}′`);
  if (me.rested > Date.now()) out.push(`☾ ${Math.ceil((me.rested - Date.now()) / 60000)}′`);
  const ev = activeEvent(); if (ev && (ev === 'winter' ? me.snow : me.candy) > 0) out.push(ev === 'winter' ? `❄ ${me.snow}` : `🎃 ${me.candy}`);
  const t = out.join('  '); if (buffHud.textContent !== t) buffHud.textContent = t;
}, 1000);

// ---------- Events ----------
function activeEvent() {
  const o = local.get('eventtest'); if (o === 'winter' || o === 'halloween') return o;
  const d = new Date(), m = d.getMonth() + 1, day = d.getDate();
  if ((m === 12) || (m === 1 && day <= 6)) return 'winter';
  if ((m === 10 && day >= 18) || (m === 11 && day <= 5)) return 'halloween';
  return null;
}
const eventOn = k => activeEvent() === k;
const EV_POS = { x: CX + 1.5, y: CY + 4.6 };
if (activeEvent()) {
  const ev = activeEvent();
  NPCS.push(ev === 'winter'
    ? { id: 'event', name: 'Wintermarkt-Frieda', x: EV_POS.x, y: EV_POS.y, kind: 'event', lines: ['Heißer Met! Lebkuchen! Frostrosse!', 'Schneeflocken fallen von allen Monstern, solange der Markt offen ist.'] }
    : { id: 'event', name: 'Kürbishexe Morga', x: EV_POS.x, y: EV_POS.y, kind: 'event', lines: ['Hihihi … traust du dich in die Spukgruft?', 'Süßigkeiten gegen Saures!'] });
}
function renderEvent() {
  const ev = activeEvent(), winter = ev === 'winter', body = modalFrame(winter ? 'Wintermarkt' : 'Halloween bei Morga');
  const cur = winter ? 'Schneeflocken' : 'Süßigkeiten', have = winter ? me.snow : me.candy;
  body.append(el('p', 'muted', winter
    ? `Bis zum 6. Januar ist Wintermarkt! Alle Monster lassen Schneeflocken fallen, dazu gibt es 5 % mehr Erfahrung. Du hast ${have} ${cur}.`
    : `Bis zum 5. November ist Halloween! Monster lassen Süßigkeiten fallen, in der Spukgruft gibt es viele davon. Du hast ${have} ${cur}.`));
  if (!winter) { const b = el('button', 'btn gold', 'Spukgruft betreten'); b.addEventListener('click', () => { closeModal(); enterSpook(); }); body.append(b); }
  const offers = winter
    ? [['Lebkuchenteig', 'Zum Backen am Lagerfeuer: +15 % Erfahrung.', 5, () => { me.fish.lebkuchen = (me.fish.lebkuchen || 0) + 1; }], ['Weihnachtsbaum', 'Möbel fürs Haus, Gemütlichkeit +5.', 20, () => { me.furn.baum = (me.furn.baum || 0) + 1; }], ['Schneekugel', 'Möbel fürs Haus, Gemütlichkeit +3.', 12, () => { me.furn.schnee = (me.furn.schnee || 0) + 1; }], ['Wintertruhe', 'Eine Truhe voller Beute.', 30, () => { const r = craftItem(null, 1, 2); toast(r ? `Darin: ${r}` : 'Deine Tasche ist voll.'); }]]
    : [['Kürbisfleisch', 'Zum Kochen am Lagerfeuer: Kürbissuppe.', 5, () => { me.fish.kuerbisfl = (me.fish.kuerbisfl || 0) + 1; }], ['Kürbislaterne', 'Möbel fürs Haus, Gemütlichkeit +4.', 15, () => { me.furn.kuerbis = (me.furn.kuerbis || 0) + 1; }], ['Spuktruhe', 'Eine Truhe voller Beute.', 30, () => { const r = craftItem(null, 1, 2); toast(r ? `Darin: ${r}` : 'Deine Tasche ist voll.'); }]];
  const grid = el('div', 'shop-grid');
  for (const [name, desc, price, fn] of offers) {
    const b = el('button', 'shop-item'); b.append(el('b', null, name), el('small', 'muted', desc), el('span', null, `${price} ${cur}`));
    b.disabled = have < price;
    b.addEventListener('click', () => { if ((winter ? me.snow : me.candy) < price) return; if (winter) me.snow -= price; else me.candy -= price; fn(); sfx.coin(); toast(`${name} gekauft.`); dirty(); renderModal(); });
    grid.append(b);
  }
  body.append(grid);
  const m = MOUNTS[winter ? 'frost' : 'geist'];
  body.append(el('p', 'muted', me.horse ? `${m.name} gibt es für ${winter ? m.snow : m.candy} ${cur} bei jeder Händlerin unter „Reittiere“.` : `Mit einem Pferd von Mira kannst du hier auch das ${m.name} bekommen.`));
}
function enterSpook() {
  const L = Math.max(5, ST.lvl);
  enterDungeon({ id: 4, spook: true, name: 'Spukgruft', sub: 'Halloween', lvl: 5, x: EV_POS.x, y: EV_POS.y, theme: 'crypt', mobs: [4, 4, 11, 4], boss: 8, tier: clamp(Math.floor(L / 4), 1, 6) });
  const k = 1 + (L - 5) * .08; dungeon.dmgMul = Math.max(1, 1 + (L - 8) * .05);
  for (const m of DM.values()) { m.max = Math.round(m.max * k); m.hp = m.max; }
  worldReturn = { x: EV_POS.x, y: EV_POS.y + 1.2 };
  toast('Die Spukgruft! Besiege den Kürbiskönig am Ende.');
}
const _dungeonClearedL = dungeonCleared;
dungeonCleared = function () {
  const sp = dungeon && dungeon.def.spook && !dungeon.cleared, r = _dungeonClearedL.apply(this, arguments);
  if (sp) { me.candy += 25; toast('Die Spukgruft ist bezwungen! +25 Süßigkeiten'); dirty(); }
  return r;
};
// Event-Währung fällt von Monstern
const _handleKillL = handleKill;
handleKill = function (msg) {
  const r = _handleKillL.apply(this, arguments);
  const ev = activeEvent(), mine = msg && (msg.by === myPeer || (Array.isArray(msg.h) && msg.h.includes(myPeer)));
  if (ev && mine) {
    const n = BOSS(msg.t) ? rint(4, 8) : Math.random() < .35 ? 1 : 0;
    if (n) { if (ev === 'winter') me.snow += n; else me.candy += n; floatText(msg.x, msg.y - 1.4, `+${n} ${ev === 'winter' ? '❄' : '🍬'}`, ev === 'winter' ? '#dff4ff' : '#ff9a3a'); }
  }
  if (mine) { const i = WB2.findIndex(w => w.t === msg.t); if (i >= 0) { me.wbk |= 1 << i; me.wbkN = (me.wbkN || 0) + 1; local.set('wbkN', me.wbkN); } }
  return r;
};
me.wbkN = Number(local.get('wbkN')) || 0;
// Schnee, Kürbisse und Lichterketten im Dorf
const _drawLightingL = drawLighting;
drawLighting = function (now, cam, dk) {
  const ev = activeEvent(), s = cam.s, z = cam.zoom;
  if (scene === 'world' && ev) {
    const spots = ev === 'winter' ? [[CX + 4.5, CY + 3.2]] : [[CX - 3.5, CY - 1.2], [CX + 4.5, CY + 1.4], [CX - 1.5, CY + 4.6], [EV_POS.x + 1.2, EV_POS.y + .4]];
    for (const [wx, wy] of spots) {
      const X = wx * s - cam.cx, Y = wy * s - cam.cy; if (X < -80 || Y < -120 || X > vw + 80 || Y > vh + 40) continue;
      if (ev === 'winter') {
        const r = (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(X + a * z * 2, Y + b * z * 2, w * z * 2, h * z * 2); };
        r(-1, -2, 2, 3, '#5a3a22'); r(-7, -6, 14, 4, '#2f7a3a'); r(-6, -10, 12, 4, '#3f8a3a'); r(-5, -14, 10, 4, '#3f8a3a'); r(-3, -18, 6, 4, '#4fa04a'); r(-1, -21, 2, 3, '#4fa04a'); r(-1.5, -24, 3, 3, '#ffd23a');
        const cols = ['#ff5a5a', '#5ab8ff', '#ffd23a', '#7bd35b'];
        for (let i = 0; i < 12; i++) { const on = Math.floor(now / 400 + i) % 3 !== 0; if (on) r(-6 + (i * 5) % 12, -5 - Math.floor(i / 3) * 4, 1, 1, cols[i % 4]); }
      } else {
        const r = (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(X + a * z * 1.4, Y + b * z * 1.4, w * z * 1.4, h * z * 1.4); };
        r(-5, -8, 10, 8, '#e07a20'); r(-3, -9, 6, 1, '#c06010'); r(-1, -11, 2, 2, '#3f6a2a');
        const fl = .7 + .3 * Math.sin(now / 90 + wx); ctx.globalAlpha = fl; r(-3, -6, 2, 2, '#ffd23a'); r(1, -6, 2, 2, '#ffd23a'); r(-3, -3, 6, 1, '#ffd23a'); ctx.globalAlpha = 1;
      }
    }
  }
  const r = _drawLightingL.apply(this, arguments);
  if (scene === 'world' && ev === 'winter' && curBiome !== BI.DESERT && curBiome !== BI.LAIR && !$('game').classList.contains('gfxlow')) {
    ctx.fillStyle = 'rgba(230,240,255,.05)'; ctx.fillRect(0, 0, vw, vh);
    if (Math.random() < .6) spawnPart('psnow', cam.cx / s + Math.random() * vw / s, cam.cy / s - .5, { vx: rnd(-.3, .3), vy: rnd(.8, 1.6), life: vh / s / 1.1 });
  }
  if (scene === 'world' && ev === 'halloween' && DI.dk > .3) { ctx.fillStyle = `rgba(120,50,0,${.08 * DI.dk})`; ctx.fillRect(0, 0, vw, vh); }
  if (scene === 'world') drawBobber(now, cam);
  return r;
};
const _drawParticlesL = drawParticles;
drawParticles = function (now, cam) {
  _drawParticlesL.apply(this, arguments);
  const s = cam.s, z = cam.zoom;
  for (const p of parts) {
    if (p.k !== 'psnow') continue;
    const X = p.x * s - cam.cx + Math.sin(now / 500 + p.seed * 9) * 6 * z, Y = p.y * s - cam.cy;
    ctx.fillStyle = 'rgba(255,255,255,.85)'; const w = (p.seed > .7 ? 2.5 : 1.6) * z; ctx.fillRect(X, Y, w, w);
  }
};
// Halloween: Knochenfürst wird zum Kürbiskönig
const _drawMonsterL = drawMonster;
drawMonster = function (m, X, Y, z, now) {
  if (scene === 'dungeon' && dungeon && dungeon.def.spook && m.t === 8) {
    const d = MT[8], keep = d.name; d.name = 'Kürbiskönig';
    ctx.save(); ctx.filter = 'hue-rotate(-40deg) saturate(2.5) brightness(1.1)';
    try { return _drawMonsterL.apply(this, arguments); } finally { ctx.restore(); d.name = keep; }
  }
  if (m.t === 14 || m.t === 15) {
    const base = m.t === 14 ? 2 : 3;
    ctx.save(); ctx.filter = m.t === 14 ? 'sepia(.8) saturate(2) brightness(1.15) hue-rotate(-10deg)' : 'hue-rotate(60deg) saturate(1.6) brightness(.8)';
    try { _drawMonsterL({ ...m, t: base, hpPct: 100, elite: false, alertAt: 0 }, X, Y, z * 2.8, now); } finally { ctx.restore(); }
    const top = MT[m.t].top * z, bw = 80 * z, by = Y - top - 8 * z;
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(X - bw / 2 - 1, by - 1, bw + 2, 5 * z + 2);
    ctx.fillStyle = m.hpPct > 50 ? '#7bd35b' : m.hpPct > 25 ? '#f0c040' : '#e5533f'; ctx.fillRect(X - bw / 2, by, bw * clamp(m.hpPct, 0, 100) / 100, 5 * z);
    ctx.font = `700 ${13 * z}px "Pixelify Sans", monospace`; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.75)'; ctx.fillStyle = '#ffb27a';
    ctx.strokeText(MT[m.t].name, X, by - 4 * z); ctx.fillText(MT[m.t].name, X, by - 4 * z); ctx.textAlign = 'left';
    if (Math.random() < .05) effects.push({ k: 'spark', x: m.x + rnd(-1, 1), y: m.y - rnd(.5, 2), t: now });
    return;
  }
  return _drawMonsterL.apply(this, arguments);
};

// ---------- Weitere Weltbosse ----------
// Sandkaiserin alle 20 Min., Moorfürst alle 25 Min. (je 8 Min. lang)
const WB2_DEF = [{ period: 20 * 60000, alive: 8 * 60000, off: 5 * 60000 }, { period: 25 * 60000, alive: 8 * 60000, off: 12 * 60000 }];
const wb2State = WB2.map(() => ({ handled: -1, warned: -1, live: false }));
const wb2Alive = i => { const m = M.get(WB2[i].sp); return !!(m && !m.dead); };
function wb2Tick() {
  WB2.forEach((w, i) => {
    const d = WB2_DEF[i], st = wb2State[i], now = Date.now() + d.off, slot = Math.floor(now / d.period), into = now % d.period, left = d.period - into;
    const nm = MT[w.t].name;
    if (st.warned !== slot && left < 90000 && left > 70000) { st.warned = slot; addSys(`In 90 Sekunden erscheint ${nm} ${w.where}!`); }
    const m = isHost && scene === 'world' ? M.get(w.sp) : null; if (!m) return;
    if (!m.dead && !st.live) { m.dead = true; m.respawnAt = Infinity; }
    if (m.dead && into < d.alive && st.handled !== slot) {
      Object.assign(m, newMonster(w.sp, spawns[w.sp], null, false)); m.elite = false; m.hp = m.max = MT[w.t].hp; m.hpPct = 100;
      st.handled = slot; st.live = true; toast(`${nm} ist ${w.where} erschienen!`); addSys(`Weltboss: ${nm} ist ${w.where} erschienen! Auf der Karte gelb markiert.`); sfx.roar(); shake(6, 500);
    } else if (!m.dead && into >= d.alive) { m.dead = true; m.respawnAt = Infinity; st.live = false; addSys(`${nm} hat sich zurückgezogen.`); }
    else if (m.dead) { m.respawnAt = Infinity; st.live = false; }
  });
}
setInterval(() => { if ($('title').hidden) wb2Tick(); }, 1000);
{ const t0 = setInterval(() => { if (!WB2.every(w => M.get(w.sp))) return; clearInterval(t0); WB2.forEach((w, i) => { if (!wb2State[i].live) { const m = M.get(w.sp); m.dead = true; m.respawnAt = Infinity; } }); }, 30); }
const _paintMapL = paintMap;
paintMap = function (g, big) {
  const r = _paintMapL.apply(this, arguments);
  if (scene !== 'world') return r;
  const t = Date.now();
  WB2.forEach((w, i) => {
    if (wb2Alive(i)) { const k = 2 + Math.floor((t / 150) % 4); g.strokeStyle = Math.floor(t / 400) % 2 ? '#ffde59' : '#ff8a3a'; g.lineWidth = 1; g.strokeRect(w.x - k, w.y - k, k * 2, k * 2); g.fillStyle = '#ffde59'; g.fillRect(w.x - 1, w.y - 1, 3, 3); }
  });
  if (me.home) { const d = doorOf(homeTown()); g.fillStyle = '#7bd35b'; g.fillRect(Math.round(d.x) - 1, Math.round(d.y) - 2, 3, 3); }
  return r;
};
// Bots ziehen auch zu den neuen Bossen
if (typeof botState !== 'undefined') setInterval(() => {
  WB2.forEach((w, i) => { if (!wb2Alive(i)) return; for (const b of botState) if (!b.dead && b.mode === 'hunt' && Math.random() < .02 && Math.hypot(b.x - w.x, b.y - w.y) < 40) { b.mode = 'travel'; b.goal = { x: w.x + rnd(-2, 2), y: w.y + rnd(-2, 2) }; b.path = null; } });
}, 3000);

// ---------- Interaktionen, Läden ----------
const _interactablesL = interactables;
interactables = function () {
  const out = _interactablesL.apply(this, arguments);
  if (scene !== 'world') return out;
  TOWNS.forEach((t, i) => { const d = doorOf(t); out.push({ kind: 'house', ref: i, x: d.x, y: d.y, label: me.home ? (me.home.town === i ? 'Nach Hause' : 'Umziehen') : 'Haus kaufen' }); });
  for (const it of out) if (it.kind === 'event') it.label = 'Event';
  const w = nearWater(); if (w && me.rod) out.push({ kind: 'fish', ref: w, x: me.x, y: me.y + .01, label: fishing ? 'Einholen' : 'Angeln' });
  for (let y = Math.floor(me.y) - 2; y <= Math.floor(me.y) + 2; y++) for (let x = Math.floor(me.x) - 2; x <= Math.floor(me.x) + 2; x++) if (inB(x, y) && OB[idx(x, y)] === O.CAMPFIRE) out.push({ kind: 'cook', x: x + .5, y: y + 1, label: 'Kochen' });
  return out;
};
const _doInteractL = doInteract;
doInteract = function (it) {
  if (it && it.kind === 'house') { if (me.home && me.home.town === it.ref) { homeTab = 'room'; homeSel = null; modal = 'home'; renderModal(); sfx.portal(); } else buyHouse(it.ref); return; }
  if (it && it.kind === 'fish') { if (fishing) reel(); else startFishing(it.ref); return; }
  if (it && it.kind === 'cook') { openCook('Lagerfeuer'); return; }
  if (it && it.kind === 'event') { modal = 'event'; renderModal(); return; }
  return _doInteractL.apply(this, arguments);
};
const _renderModalL = renderModal;
renderModal = function () {
  if (modal === 'home' && me.home) return renderHome();
  if (modal === 'cook') return renderCook();
  if (modal === 'event' && activeEvent()) return renderEvent();
  const r = _renderModalL.apply(this, arguments);
  if (modal === 'shop') {
    const body = $('modal').querySelector('.panel-body'); if (!body) return r;
    const grid = body.querySelector('.shop-grid');
    if (grid && !me.rod) { const b = el('button', 'shop-item'); b.append(el('b', null, 'Angel'), el('small', 'muted', 'Stell dich ans Ufer und tippe auf „Angeln“. Fische kannst du kochen oder verkaufen.'), el('span', null, '120 Gold')); b.disabled = me.gold < 120; b.addEventListener('click', () => { if (me.gold < 120) return; me.gold -= 120; me.rod = true; sfx.coin(); toast('Angel gekauft! Ab ans Wasser.'); dirty(); renderModal(); }); grid.prepend(b); }
    const sell = Object.entries(me.fish).filter(([k, n]) => FISH[k] && FISH[k].price > 0 && n > 0);
    if (sell.length) {
      body.append(el('h3', null, 'Fische verkaufen'));
      const row = el('div', 'row');
      for (const [k, n] of sell) { const b = el('button', 'btn small', `${FISH[k].name} ×${n} · ${FISH[k].price} G`); b.addEventListener('click', () => { me.fish[k]--; if (!me.fish[k]) delete me.fish[k]; me.gold += FISH[k].price; sfx.coin(); dirty(); renderModal(); }); row.append(b); }
      const all = el('button', 'btn small gold', 'Alle verkaufen'); all.addEventListener('click', () => { let g = 0; for (const [k, n] of sell) { g += FISH[k].price * n; delete me.fish[k]; } me.gold += g; sfx.coin(); toast(`Fische verkauft: +${g} Gold`); dirty(); renderModal(); });
      row.append(all); body.append(row);
    }
    renderStable(body);
  }
  return r;
};
const _drawNpcL = drawNpc;
drawNpc = function (n, X, Y, z, now) {
  if (n.kind === 'event') return drawPeasant(X, Y, z, activeEvent() === 'winter' ? { col: '#b8403a', hair: '#e8e0d0', robe: true, hat: true, face: 1 } : { col: '#3a2a4a', hair: '#7bd35b', robe: true, hat: true, face: -1 }, now);
  return _drawNpcL.apply(this, arguments);
};
// Tagesaufträge um Angeln und Kochen erweitern
if (typeof dqMake === 'function') {
  const _dqMakeL = dqMake;
  dqMake = function () {
    const d = _dqMakeL.apply(this, arguments);
    if (me.rod && Math.random() < .6 && d.list.length) d.list[d.list.length - 1] = Math.random() < .5 ? { k: 'fish', n: 5, c: 0, text: 'Fange 5 Fische' } : { k: 'cook', n: 2, c: 0, text: 'Koche 2 Gerichte' };
    return d;
  };
}
// Erfolge
if (typeof ACH !== 'undefined') ACH.push(
  { id: 'home', name: 'Eigenheim', desc: 'Kauf dir ein Haus in einer Stadt.', ok: () => !!me.home, gold: 300 },
  { id: 'comfy', name: 'Gemütlich', desc: 'Erreiche Gemütlichkeit 20 in deinem Haus.', ok: () => comfort() >= 20, gold: 500 },
  { id: 'fish1', name: 'Petri Heil', desc: 'Fang deinen ersten Fisch.', ok: () => me.fishN >= 1, gold: 50 },
  { id: 'fish50', name: 'Alter Fischer', desc: 'Fang 50 Fische.', ok: () => me.fishN >= 50, gold: 400 },
  { id: 'glitzer', name: 'Glitzerglück', desc: 'Fang einen Glitzerfisch.', ok: () => (me.fish.glitzer || 0) > 0 || me.ach && me.ach.glitzer, gold: 500 },
  { id: 'cook5', name: 'Feldkoch', desc: 'Koche 5 Gerichte.', ok: () => me.cooked >= 5, gold: 150 },
  { id: 'mount3', name: 'Pferdenarr', desc: 'Besitze 3 Reittiere.', ok: () => me.mounts.length >= 3, gold: 400 },
  { id: 'wb2', name: 'Bossjäger', desc: 'Besiege die Sandkaiserin und den Moorfürsten.', ok: () => (me.wbk & 3) === 3, gold: 1200 },
);
// Ende eines Spielzugs: Angeln prüfen
const _stepL = step;
step = function (dt, now) { const r = _stepL.apply(this, arguments); fishTick(now); return r; };
const _appBackL = window.__appBack;
window.__appBack = function () { if (fishing) { fishing = null; renderFishUi(); return true; } return _appBackL ? _appBackL() : false; };
// Begrüßung zum Event
setTimeout(function evHello() { if (!$('title').hidden) { setTimeout(evHello, 1000); return; } const ev = activeEvent(); if (ev) setTimeout(() => addSys(ev === 'winter' ? 'Der Wintermarkt hat geöffnet! Frieda wartet im Dorf, Monster lassen Schneeflocken fallen.' : 'Halloween! Kürbishexe Morga wartet im Dorf mit der Spukgruft.'), 2500); }, 1000);
