'use strict';
// ================= Tageszeit, Minimap-Marker, Manatrank, Partikel, Gebietsmusik, Duelle (App-Ausbau 3) =================

// ---------- Uhrzeit und Tageswechsel ----------
function gameClock() {
  const p = (Date.now() % DAY_MS) / DAY_MS;
  // Tag 7-19 Uhr, Abend 19-21, Nacht 21-5, Morgen 5-7
  let h = p < .5 ? 7 + p / .5 * 12 : p < .6 ? 19 + (p - .5) / .1 * 2 : p < .9 ? 21 + (p - .6) / .3 * 8 : 5 + (p - .9) / .1 * 2;
  h %= 24; const hh = Math.floor(h), mm = Math.floor((h - hh) * 6) * 10;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}
let lastDayLabel = null;
const _updateHudP = updateHud;
updateHud = function (now) {
  const r = _updateHudP.apply(this, arguments);
  if (scene === 'world') {
    const rain = raining() && curBiome !== BI.DESERT && curBiome !== BI.LAIR && curBiome !== BI.VULKAN && curBiome !== BI.DUNES;
    const sym = DI.label === 'Nacht' ? '☾' : DI.label === 'Tag' ? '☀' : '◐';
    setText('hudTime', `${sym} ${gameClock()}${curBiome === BI.FROST ? ' · Schnee' : rain && curBiome !== BI.CRYSTAL ? ' · Regen' : ''}`);
  }
  if (DI.label !== lastDayLabel) {
    if (lastDayLabel !== null && scene === 'world') {
      if (DI.label === 'Nacht') addSys('Die Nacht bricht herein. Monster werden stärker, geben aber 20 % mehr Erfahrung.');
      else if (DI.label === 'Morgen') addSys('Die Sonne geht auf. Ein neuer Tag beginnt auf Glimmerholm.');
      else if (DI.label === 'Abend') addSys('Es wird Abend. Die Laternen im Dorf gehen an.');
    }
    lastDayLabel = DI.label;
  }
  const mp = $('mpotCnt'); if (mp && mp.textContent !== String(me.mpots)) mp.textContent = String(me.mpots);
  return r;
};

// Wolkenschatten am Tag, warmes Licht bei Sonnenauf- und -untergang, kühles Mondlicht nachts
const _drawLightingP = drawLighting;
drawLighting = function (now, cam, dk) {
  const low = $('game').classList.contains('gfxlow');
  if (scene === 'world' && !low) {
    const s = cam.s, t = Date.now() / 1000, windX = t * .35, windY = t * .12;
    if (DI.dk < .5) {
      const a = .085 * (1 - DI.dk * 1.6) * (raining() ? .4 : 1);
      if (a > .01) {
        const cell = 26, x0 = Math.floor((cam.cx / s - windX) / cell) - 1, y0 = Math.floor((cam.cy / s - windY) / cell) - 1;
        const x1 = x0 + Math.ceil(vw / s / cell) + 2, y1 = y0 + Math.ceil(vh / s / cell) + 2;
        for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) {
          const h = hash(gx * 73856 + gy * 19349);
          if (h < .45) continue;
          const wx = (gx + hash(gx * 11 + gy * 7) ) * cell + windX, wy = (gy + hash(gx * 5 + gy * 13)) * cell + windY;
          const X = wx * s - cam.cx, Y = wy * s - cam.cy, R = (6 + h * 8) * s;
          if (X + R * 1.6 < 0 || X - R * 1.6 > vw || Y + R < 0 || Y - R > vh) continue;
          ctx.globalAlpha = a; ctx.drawImage(glowSprite('10,20,30', .6), X - R * 1.6, Y - R, R * 3.2, 2 * R); ctx.globalAlpha = 1;
        }
      }
    }
    if (DI.dusk > .05) {
      const g = ctx.createLinearGradient(0, 0, vw, vh);
      g.addColorStop(0, `rgba(255,170,80,${.16 * DI.dusk})`); g.addColorStop(.5, `rgba(255,120,60,${.05 * DI.dusk})`); g.addColorStop(1, 'rgba(120,60,140,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, vw, vh);
    }
  }
  const r = _drawLightingP.apply(this, arguments);
  if (scene === 'world' && !low && DI.dk > .4) {
    const g = ctx.createRadialGradient(vw * .5, vh * .45, Math.min(vw, vh) * .2, vw * .5, vh * .45, Math.max(vw, vh) * .75);
    g.addColorStop(0, 'rgba(120,150,255,0)'); g.addColorStop(1, `rgba(60,80,170,${.18 * DI.dk})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, vw, vh);
  }
  return r;
};

// ---------- Minimap: Ziele, Städte, Titan ----------
function storyTarget() {
  const st = typeof STORY !== 'undefined' && STORY[me.story]; if (!st) return null;
  if (st.kill && me.sn < st.n) return null;
  if (st.floor && me.abyss < st.floor) return NPCS.find(n => n.id === 'abyss') || null;
  return NPCS.find(n => n.id === st.npc) || null;
}
const _paintMapP = paintMap;
paintMap = function (g, big) {
  const r = _paintMapP.apply(this, arguments);
  if (scene !== 'world') return r;
  const t = Date.now(), blink = Math.floor(t / 400) % 2 === 0;
  for (const tw of TOWNS) { g.fillStyle = '#2a1d17'; g.fillRect(tw.x - 2, tw.y - 2, 5, 5); g.fillStyle = '#f6dc94'; g.fillRect(tw.x - 1, tw.y - 1, 3, 3); }
  const ny = NPCS.find(n => n.id === 'abyss'); if (ny) { g.fillStyle = '#c070ff'; g.fillRect(Math.round(ny.x) - 1, Math.round(ny.y) - 1, 3, 3); }
  if (typeof wbAlive === 'function' && wbAlive()) {
    const k = 2 + Math.floor((t / 150) % 4); g.strokeStyle = blink ? '#9fd8ff' : '#ffde59'; g.lineWidth = 1;
    g.strokeRect(WB_FIELD.x - k, WB_FIELD.y - k, k * 2, k * 2); g.fillStyle = '#ffde59'; g.fillRect(WB_FIELD.x - 1, WB_FIELD.y - 1, 3, 3);
  }
  const st = storyTarget();
  if (st) {
    const x = Math.round(st.x), y = Math.round(st.y);
    g.fillStyle = '#2a1d17'; g.fillRect(x - 2, y - 6, 5, 9);
    if (blink || big) { g.fillStyle = '#ffd23a'; g.fillRect(x - 1, y - 5, 3, 5); g.fillRect(x - 1, y + 1, 3, 2); }
  }
  return r;
};
const _renderSheetP = renderSheet;
renderSheet = function () {
  const r = _renderSheetP.apply(this, arguments);
  if (sheet === 'map') {
    const body = $('sheet') && $('sheet').querySelector('.panel-body');
    if (body && !body.querySelector('.legend')) {
      const lg = el('div', 'legend');
      for (const [c, t] of [['#ffd23a', 'Nächstes Story-Ziel'], ['#f6dc94', 'Stadt'], ['#ff8a3a', 'Lager'], ['#c58af5', 'Dungeon'], ['#c070ff', 'Abgrund'], ['#78e6ff', 'Schrein'], ['#ffde59', 'Boss'], ['#e5533f', 'Monster']]) {
        const s = el('span'); const i = el('i'); i.style.background = c; s.append(i, document.createTextNode(t)); lg.append(s);
      }
      body.append(lg);
    }
  }
  return r;
};

// ---------- Manatrank als zweiter Schnellslot ----------
(function addManaButton() {
  const acts = $('actions'); if (!acts || $('bMana')) return;
  const b = document.createElement('button'); b.className = 'act small mpot'; b.id = 'bMana'; b.setAttribute('aria-label', 'Manatrank');
  const im = document.createElement('img'); im.alt = ''; im.src = icon('p'); im.className = 'blue';
  const c = document.createElement('span'); c.className = 'cnt'; c.id = 'mpotCnt'; c.textContent = String(me.mpots);
  const k = document.createElement('span'); k.className = 'key'; k.textContent = 'E';
  b.append(im, c, k); acts.prepend(b);
  b.addEventListener('pointerdown', e => { e.preventDefault(); drinkMana(); });
})();
let lastMana = 0;
function drinkMana() {
  const now = performance.now();
  if (me.dead || now - lastMana < 800) return;
  if (me.mpots <= 0) { toast('Keine Manatränke mehr. Mira im Dorf verkauft welche.'); return; }
  if (me.mp >= ST.maxMp) { toast('Dein Mana ist schon voll.'); return; }
  lastMana = now; me.mpots--; const add = Math.round(ST.maxMp * .6); me.mp = Math.min(ST.maxMp, me.mp + add);
  floatText(me.x, me.y - 1.2, '+' + add + ' Mana', '#7ab8ff'); sfx.drink(); dirty();
  effects.push({ k: 'pillar', x: me.x, y: me.y, t: now, col: '110,160,255' });
  for (let i = 0; i < 12; i++) spawnPart('pmana', me.x + rnd(-.4, .4), me.y - rnd(0, .4), { vx: rnd(-.3, .3), vy: -rnd(.8, 1.6), life: .9, glow: .25 });
  if (window.buzz) buzz(15);
}
window.addEventListener('keydown', e => { if ((e.key === 'e' || e.key === 'E') && $('title').hidden && !e.target.closest('input,textarea')) drinkMana(); });
// Verkauf bei Mira und Rezept beim Schmied
const _renderModalP = renderModal;
renderModal = function () {
  const r = _renderModalP.apply(this, arguments);
  if (modal === 'shop') {
    const body = $('modal').querySelector('.panel-body'); if (!body) return r;
    const grid = body.querySelector('.shop-grid'); if (!grid) return r;
    for (const [name, desc, price, n] of [['Manatrank', 'Füllt 60 % deines Manas auf.', 20, 1], ['5 Manatränke', 'Für lange Zauberschlachten.', 85, 5]]) {
      const b = el('button', 'shop-item'); b.append(el('b', null, name), el('small', 'muted', desc), el('span', null, price + ' Gold'));
      b.disabled = me.gold < price || me.mpots >= 99;
      b.addEventListener('click', () => { if (me.gold < price || me.mpots >= 99) return; me.gold -= price; me.mpots = Math.min(99, me.mpots + n); sfx.coin(); toast(`${name} gekauft.`); renderModal(); dirty(); });
      grid.insertBefore(b, grid.children[2] || null);
    }
  }
  return r;
};
if (typeof RECIPES !== 'undefined') RECIPES.splice(1, 0, { id: 'mpot', name: '3 Manatränke', desc: 'Aus Kristallstaub und Gel gemischt.', need: { gel: 3, stachel: 1 }, gold: 15, make: () => { me.mpots = Math.min(99, me.mpots + 3); return '3 Manatränke'; } });
// Manatränke fallen manchmal
const _handleKillP = handleKill;
handleKill = function (msg) {
  const r = _handleKillP.apply(this, arguments);
  const mine = msg && (msg.by === myPeer || (Array.isArray(msg.h) && msg.h.includes(myPeer)));
  if (mine && Math.random() < (BOSS(msg.t) ? .6 : .05)) { me.mpots = Math.min(99, me.mpots + 1); floatText(msg.x, msg.y - 1, '+1 Manatrank', '#7ab8ff'); }
  return r;
};

// ---------- Partikel ----------
const STEP_GROUND = new Set([G.SAND, G.DSAND, G.DIRT, G.PATH, G.ASH, G.RUIN, G.SNOW, G.CRYS]);
let lastStepFx = 0;
const _stepP = step;
step = function (dt, now) {
  const r = _stepP.apply(this, arguments);
  if (me.moving && !me.dead && now - lastStepFx > (me.riding ? 110 : 170) && !$('game').classList.contains('gfxlow')) {
    lastStepFx = now;
    const gx = Math.floor(me.x), gy = Math.floor(me.y), gr = inB(gx, gy) ? GR[idx(gx, gy)] : -1;
    if (scene === 'world' && raining() && curBiome !== BI.DESERT && curBiome !== BI.LAIR && curBiome !== BI.VULKAN && curBiome !== BI.DUNES) spawnPart('psplash', me.x + rnd(-.15, .15), me.y + .05, { life: .45 });
    else if (STEP_GROUND.has(gr) || scene === 'dungeon') spawnPart('pstep', me.x + rnd(-.2, .2), me.y + .05, { vx: rnd(-.2, .2), vy: -rnd(.05, .2), life: .55, col: curBiome === BI.DESERT || gr === G.SAND || gr === G.DSAND ? '235,205,150' : gr === G.ASH ? '120,110,110' : '190,165,130' });
  }
  return r;
};
const _floatTextP = floatText;
floatText = function (x, y, txt, col, big) {
  if (/^Krit! /.test(String(txt)) && !$('game').classList.contains('gfxlow')) for (let i = 0; i < 8; i++) { const a = Math.random() * Math.PI * 2, v = rnd(1.2, 2.6); spawnPart('spark', x, y + .4, { vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5, life: .5, glow: .3 }); }
  return _floatTextP.apply(this, arguments);
};
const _takeDropP = takeDrop;
takeDrop = function (d, now) {
  const r = _takeDropP.apply(this, arguments);
  if (r && d && d.k === 'g') for (let i = 0; i < 6; i++) spawnPart('pcoin', d.x + rnd(-.3, .3), d.y - .2, { vx: rnd(-.4, .4), vy: -rnd(1, 2), life: .7 });
  return r;
};
const _gainXpP = gainXp;
gainXp = function () {
  const before = ST.lvl, r = _gainXpP.apply(this, arguments);
  if (ST.lvl > before) {
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; spawnPart('plvl', me.x + Math.cos(a) * .7, me.y + Math.sin(a) * .35, { vx: Math.cos(a) * .3, vy: -rnd(1.2, 2.6), life: rnd(.9, 1.5), glow: .3 }); }
    effects.push({ k: 'pillar', x: me.x, y: me.y, t: performance.now(), col: '255,220,120' });
    if (window.buzz) buzz([30, 40, 30]);
  }
  return r;
};
const _drawParticlesP = drawParticles;
drawParticles = function (now, cam) {
  _drawParticlesP.apply(this, arguments);
  const s = cam.s, z = cam.zoom;
  for (const p of parts) {
    if (p.k[0] !== 'p' || p.k === 'pollen') continue;
    if (TP.on) TP.at(p.y, null, p.x);
    const age = (now - p.t0) / 1000, X = p.x * s - cam.cx, Y = p.y * s - cam.cy, f = clamp(1 - age / p.life, 0, 1);
    if (X < -20 || Y < -20 || X > vw + 20 || Y > vh + 20) continue;
    if (p.k === 'pstep') circ(ctx, X, Y, (2 + age * 7) * z, `rgba(${p.col},${.45 * f})`);
    else if (p.k === 'psplash') { ctx.strokeStyle = `rgba(190,220,255,${.6 * f})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(X, Y, (2 + age * 14) * z, (1 + age * 6) * z, 0, 0, Math.PI * 2); ctx.stroke(); }
    else if (p.k === 'pcoin') { ctx.globalAlpha = f; ctx.fillStyle = Math.floor(now / 80 + p.seed * 9) % 2 ? '#ffe680' : '#ffb020'; ctx.fillRect(X - 1.5 * z, Y - 1.5 * z, 3 * z, 3 * z); ctx.globalAlpha = 1; }
    else if (p.k === 'plvl') { ctx.globalAlpha = f; ctx.fillStyle = p.seed > .5 ? '#fff3b0' : '#ffd23a'; const w = (p.seed > .8 ? 3 : 2) * z; ctx.fillRect(X - w / 2, Y - w / 2, w, w); ctx.globalAlpha = 1; }
    else if (p.k === 'pmana') { ctx.globalAlpha = f; ctx.fillStyle = p.seed > .5 ? '#bfe0ff' : '#5b8cff'; ctx.fillRect(X - z, Y - z, 2.2 * z, 2.2 * z); ctx.globalAlpha = 1; }
  }
};

// ---------- Eigene Musik pro Gebiet ----------
const MUSIC_THEMES = {
  village: { root: 60, sc: [0, 2, 4, 5, 7, 9, 11], prog: [0, 5, 3, 4], mel: .6, wave: 'triangle', arp: 'triangle' },
  sand:    { root: 62, sc: [0, 1, 4, 5, 7, 8, 10], prog: [0, 1, 0, 6], mel: .55, wave: 'square', arp: 'triangle' },
  tann:    { root: 57, sc: [0, 2, 3, 5, 7, 9, 10], prog: [0, 3, 6, 4], mel: .5, wave: 'sine', arp: 'triangle' },
  camp:    { root: 55, sc: [0, 2, 4, 5, 7, 9, 10], prog: [0, 6, 3, 0], mel: .45, wave: 'triangle', arp: 'sine' },
  0:       { root: 65, sc: [0, 2, 4, 5, 7, 9, 11], prog: [0, 3, 4, 0], mel: .5, wave: 'sine', arp: 'triangle' },
  1:       { root: 64, sc: [0, 2, 3, 5, 7, 8, 10], prog: [0, 5, 2, 6], mel: .45, wave: 'sine', arp: 'sine' },
  2:       { root: 64, sc: [0, 1, 4, 5, 7, 8, 10], prog: [0, 1, 6, 0], mel: .5, wave: 'square', arp: 'sine' },
  3:       { root: 55, sc: [0, 1, 3, 5, 6, 8, 10], prog: [0, 0, 4, 1], mel: .3, wave: 'sine', arp: 'sine' },
  4:       { root: 57, sc: [0, 2, 3, 5, 7, 8, 11], prog: [0, 3, 4, 0], mel: .4, wave: 'triangle', arp: 'sine' },
  5:       { root: 52, sc: [0, 1, 3, 5, 7, 8, 10], prog: [0, 1, 0, 1], mel: .4, wave: 'sawtooth', arp: 'square' },
  dungeon: { root: 50, sc: [0, 2, 3, 5, 7, 8, 10], prog: [0, 5, 0, 6], mel: .28, wave: 'sine', arp: 'sine' },
  boss:    { root: 52, sc: [0, 2, 3, 5, 7, 8, 11], prog: [0, 5, 4, 0], mel: .65, wave: 'square', arp: 'sawtooth', drive: true },
};
function seeded(str) { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }
const motifs = {};
function motifOf(key, th) {
  if (motifs[key]) return motifs[key];
  const r = seeded('glimmer-' + key), m = []; let deg = 2 + Math.floor(r() * 3);
  for (let i = 0; i < 16; i++) { if (r() > th.mel && i % 4 !== 0) { m.push(null); continue; } deg = clamp(deg + Math.round((r() - .5) * 4), 0, 9); m.push(deg); }
  m[15] = null; return (motifs[key] = m);
}
function themeKey() {
  if (scene === 'dungeon') {
    const b = dungeon && dungeon.boss, bm = b && [...DM.values()].find(m => BOSS(m.t) && !m.dead);
    return bm && Math.hypot(bm.x - me.x, bm.y - me.y) < 9 ? 'boss' : 'dungeon';
  }
  if (typeof wbAlive === 'function' && wbAlive() && Math.hypot(me.x - WB_FIELD.x, me.y - WB_FIELD.y) < 16) return 'boss';
  const z = zoneAt(me.x, me.y);
  if (z.town !== undefined) { const c = CAMPS[z.town]; return c && c.town === TOWNS[0] ? 'sand' : 'tann'; }
  if (z.key === 'village') return 'village';
  if (z.key === 'camp') return 'camp';
  return String(z.b);
}
let mKey = 'village', mStep = 0;
musicBody = function () {
  if (mStep % 32 === 0) mKey = themeKey();
  const th = MUSIC_THEMES[mKey] || MUSIC_THEMES.village, night = DI.night && scene === 'world' && mKey !== 'boss';
  const bar = Math.floor(mStep / 8) % 4, t = mStep % 8, deg = th.prog[bar];
  const note = d => { const o = Math.floor(d / th.sc.length); return th.root + th.sc[((d % th.sc.length) + th.sc.length) % th.sc.length] + 12 * o; };
  const chord = [deg, deg + 2, deg + 4].map(note);
  const v = night ? .7 : 1;
  if (t === 0) for (const n of chord) tone(midi(n - 12), 3.3, 'sine', .009 * v, 0, 0, .6);
  if (th.drive) { tone(midi(chord[0] - 24), .18, 'square', .012, 0); tone(midi(chord[0] - 24), .14, 'square', .009, .21); }
  else if (t === 0 || t === 4) tone(midi(chord[0] - 24), 1.4, 'triangle', .02 * v, 0, 0, .02);
  if (!night || t % 2 === 0) tone(midi(chord[t % 3] + (t > 3 ? 12 : 0)), .3, th.arp, (th.arp === 'sawtooth' || th.arp === 'square' ? .004 : .007) * v, .21);
  const mot = motifOf(mKey, th), mi = (mStep % 16), md = mot[mi];
  if (md !== null && (!night || mi % 2 === 0)) tone(midi(note(md + deg % 2) + (night ? -12 : 0)), th.drive ? .3 : .55, th.wave, (th.wave === 'square' || th.wave === 'sawtooth' ? .008 : .016) * v, 0, 0, .02);
  if (scene === 'world' && !DI.night && (curBiome === 0 || curBiome === 1) && Math.random() < .1) { tone(2600 + Math.random() * 800, .06, 'sine', .01, 0, 1.3); tone(3000 + Math.random() * 600, .05, 'sine', .008, .09, 1.2); }
  if (scene === 'dungeon' && Math.random() < .05) tone(1600 + Math.random() * 500, .05, 'sine', .008, 0, .7);
  if (DI.night && scene === 'world' && Math.random() < .08) tone(4200 + Math.random() * 300, .04, 'sine', .005, 0, 0); // Grillen
  mStep++;
};

// ---------- Duelle mit echten Mitspielern (PvP) ----------
let duel = null, duelAsk = null;
const realPeer = id => { const p = peers.get(id); return p && !p.bot && !p.dg ? p : null; };
const _interactablesP = interactables;
interactables = function () {
  const out = _interactablesP.apply(this, arguments);
  if (scene === 'world' && room) for (const [id, p] of peers) if (!p.bot && !p.dg && !p.dead && Math.hypot(p.x - me.x, p.y - me.y) < 2.5) out.push({ kind: 'duel', ref: id, x: p.x, y: p.y + .2, label: duel ? (duel.peer === id ? 'Im Duell' : '') : `Duell: ${p.nick}` });
  return out;
};
const _doInteractP = doInteract;
doInteract = function (it) {
  if (it && it.kind === 'duel') {
    if (duel) return; const p = realPeer(it.ref); if (!p) return;
    room.emit('duel', { k: 'ask', to: it.ref, n: me.nick, l: ST.lvl }); toast(`Duell-Anfrage an ${p.nick} geschickt.`); return;
  }
  return _doInteractP.apply(this, arguments);
};
function duelPrompt() {
  let box = $('duelAsk');
  if (!duelAsk) { if (box) box.remove(); return; }
  if (!box) { box = el('div', 'dlg duel'); box.id = 'duelAsk'; $('game').append(box); }
  box.innerHTML = '';
  const card = el('div', 'dlg-card'); card.append(el('b', null, 'Duell-Anfrage'), el('p', null, `${duelAsk.n} (Stufe ${duelAsk.l}) fordert dich zum Duell heraus. Niemand stirbt, wer zuerst auf 1 Leben fällt, verliert.`));
  const row = el('div', 'row'), no = el('button', 'btn', 'Ablehnen'), yes = el('button', 'btn gold', 'Annehmen');
  no.addEventListener('click', () => { room && room.emit('duel', { k: 'no', to: duelAsk.from }); duelAsk = null; duelPrompt(); });
  yes.addEventListener('click', () => { const a = duelAsk; duelAsk = null; duelPrompt(); if (!realPeer(a.from)) { toast('Dein Herausforderer ist nicht mehr da.'); return; } room.emit('duel', { k: 'yes', to: a.from, n: me.nick }); startDuel(a.from, a.n); });
  row.append(no, yes); card.append(row); box.append(card);
}
function startDuel(id, nick) {
  duel = { peer: id, nick, start: performance.now() + 3000, until: performance.now() + 93000 };
  toast(`Duell gegen ${nick}! 3 … 2 … 1 …`); sfx.roar && sfx.roar();
  setTimeout(() => { if (duel && duel.peer === id) { toast('Los!'); sfx.level(); } }, 3000);
}
function endDuel(text) { duel = null; if (text) { toast(text); addSys(text); } dirty(); }
function hookDuelRoom() {
  if (!room || room.__duel) return; room.__duel = true;
  room.on('duel', m => {
    if (m.sameTab || !m.data || m.data.to !== myPeer || scene !== 'world') return;
    const d = m.data, p = realPeer(m.peer);
    if (d.k === 'ask') { if (duel || duelAsk || !p) { room.emit('duel', { k: 'busy', to: m.peer }); return; } duelAsk = { from: m.peer, n: String(d.n || p.nick).slice(0, 16), l: d.l | 0, at: performance.now() }; duelPrompt(); sfx.ach(); setTimeout(() => { if (duelAsk && duelAsk.from === m.peer) { duelAsk = null; duelPrompt(); } }, 15000); }
    else if (d.k === 'no') toast(`${p ? p.nick : 'Der Ritter'} hat das Duell abgelehnt.`);
    else if (d.k === 'busy') toast(`${p ? p.nick : 'Der Ritter'} ist gerade beschäftigt.`);
    else if (d.k === 'yes' && !duel && p) startDuel(m.peer, p.nick);
    else if (d.k === 'hit' && duel && duel.peer === m.peer && performance.now() >= duel.start) {
      const dmg = Math.max(1, Math.round(clamp(Number(d.d) || 0, 0, 2000) * (100 / (100 + ST.def * 4))));
      me.hp = Math.max(1, me.hp - dmg); lastHurt = performance.now();
      floatText(me.x, me.y - 1.2, (d.c ? 'Krit! ' : '') + dmg, '#ff6a5a', !!d.c); shake(d.c ? 5 : 3, 120); sfx.hurt && sfx.hurt(); if (window.buzz) buzz(25);
      if (me.hp <= 1) { room.emit('duel', { k: 'win', to: m.peer }); room.emit('duelres', { w: duel.nick, l: me.nick }); me.pvpL++; me.hp = Math.max(1, Math.round(ST.maxHp * .3)); endDuel(`${duel.nick} hat das Duell gewonnen.`); }
      sendPresence();
    }
    else if (d.k === 'win' && duel && duel.peer === m.peer) { me.pvp++; me.gold += 25; sfx.ach(); for (let i = 0; i < 30; i++) spawnPart('pcoin', me.x + rnd(-.6, .6), me.y - rnd(0, .6), { vx: rnd(-.6, .6), vy: -rnd(1, 2.5), life: 1.1 }); endDuel(`Sieg! Du hast ${duel.nick} im Duell besiegt. +25 Gold`); }
    else if (d.k === 'quit' && duel && duel.peer === m.peer) endDuel(`${duel.nick} hat das Duell verlassen.`);
  });
  room.on('duelres', m => { if (m.sameTab || !m.data || scene !== 'world') return; const w = String(m.data.w || '').slice(0, 16), l = String(m.data.l || '').slice(0, 16); if (w && l && w !== me.nick) addSys(`${w} hat ${l} im Duell besiegt.`); });
}
const _attackP = attack;
attack = function (now) {
  const was = lastAtk, r = _attackP.apply(this, arguments);
  if (duel && lastAtk !== was && now >= duel.start) {
    const p = realPeer(duel.peer);
    if (p && Math.hypot(p.x - me.x, p.y - me.y) < 1.8) {
      const crit = Math.random() < .12 + CB.crit, dmg = Math.max(1, Math.round(atkNow() * rnd(.88, 1.12) * (crit ? CB.critM : 1)));
      room.emit('duel', { k: 'hit', to: duel.peer, d: dmg, c: crit ? 1 : 0 });
      floatText(p.x, p.y - 1.2, (crit ? 'Krit! ' : '') + dmg, crit ? '#ffd23a' : '#ffffff', crit); effects.push({ k: 'spark', x: p.x, y: p.y - .4, t: now }); sfx.hit();
    }
  }
  return r;
};
setInterval(() => {
  if (room) hookDuelRoom();
  if (!duel) return;
  const p = realPeer(duel.peer), now = performance.now();
  if (!p || scene !== 'world') { if (room && p) room.emit('duel', { k: 'quit', to: duel.peer }); endDuel('Das Duell wurde abgebrochen.'); return; }
  if (Math.hypot(p.x - me.x, p.y - me.y) > 14) { room.emit('duel', { k: 'quit', to: duel.peer }); endDuel('Zu weit weg, das Duell ist vorbei.'); return; }
  if (now > duel.until) endDuel('Unentschieden! Die Zeit ist um.');
}, 500);
// Gegner im Duell rot markieren
if (typeof ACH !== 'undefined') ACH.push(
  { id: 'pvp1', name: 'Duellant', desc: 'Gewinne ein Duell gegen einen echten Mitspieler.', ok: () => me.pvp >= 1, gold: 200 },
  { id: 'pvp10', name: 'Arenameister', desc: 'Gewinne 10 Duelle.', ok: () => me.pvp >= 10, gold: 1000 },
);
const _drawP = draw;
draw = function (now) {
  const r = _drawP.apply(this, arguments);
  if (duel && scene === 'world') {
    const p = realPeer(duel.peer);
    if (p) { if (TP.on) TP.at(p.y, null, p.x); const cam = camera(), X = p.x * cam.s - cam.cx, Y = p.y * cam.s - cam.cy; ctx.strokeStyle = `rgba(255,80,60,${.6 + .3 * Math.sin(now / 150)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(X, Y, .7 * cam.s, .3 * cam.s, 0, 0, Math.PI * 2); ctx.stroke(); }
    if (TP.on) TP.screen();
    const left = Math.max(0, Math.ceil((duel.until - now) / 1000));
    ctx.font = `700 14px "Atkinson Hyperlegible", sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = '#ffd2c8';
    ctx.fillText(now < duel.start ? `Duell beginnt in ${Math.ceil((duel.start - now) / 1000)}` : `Duell gegen ${duel.nick} · ${left} s`, vw / 2, vh - 18); ctx.textAlign = 'left';
  }
  return r;
};

// ---------- Online-Einstellungen ----------
const _renderSheetNet = renderSheet;
renderSheet = function () {
  const r = _renderSheetNet.apply(this, arguments);
  if (sheet !== 'opts' || !window.GLIMMER_NET || !window.GLIMMER_NET.available) return r;
  const body = $('sheet') && $('sheet').querySelector('.panel-body'); if (!body || body.querySelector('.netbox')) return r;
  const N = window.GLIMMER_NET, box = el('div', 'card netbox');
  const real = [...peers.values()].filter(p => !p.bot && !p.dg).length;
  const st = !N.enabled() ? 'Aus. Du spielst allein mit den simulierten Rittern.' : N.state === 'online' ? `Verbunden mit Welt ${N.world()}. ${real ? real + ' echte Mitspieler in der Nähe der Insel.' : 'Gerade kein anderer echter Spieler da.'}` : N.state === 'verbinde' ? 'Verbinde …' : 'Keine Verbindung. Versuche es gleich nochmal.';
  box.append(el('h3', null, 'Online'), el('p', 'muted', st), el('p', 'muted', 'Echte Mitspieler sehen dich, kämpfen mit dir gegen Monster und den Titan und können dich zum Duell fordern (vor ihnen stehen und auf „Duell“ tippen).'));
  const row = el('div', 'row');
  const tog = el('button', 'btn', N.enabled() ? 'Online: an' : 'Online: aus');
  tog.addEventListener('click', () => { local.set('netoff', N.enabled()); save(); location.reload(); });
  row.append(tog);
  for (const w of [1, 2, 3]) {
    const b = el('button', 'btn' + (N.world() === w && N.enabled() ? ' gold' : ''), 'Welt ' + w);
    b.addEventListener('click', () => { if (N.world() === w && N.enabled()) return; local.set('world', w); local.set('netoff', false); save(); location.reload(); });
    row.append(b);
  }
  box.append(row); body.prepend(box);
  return r;
};
