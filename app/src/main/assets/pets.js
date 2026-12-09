'use strict';
// ================= Kreaturen: Sammeln, Team, Welt, Bändiger, Hof =================
function defaultMon() { return { started: 0, team: [], box: [], seen: {}, caught: {}, cr: { b: 0, g: 0, m: 0 }, it: { heal: 0, lure: 0, candy: 0 }, nid: 1, follow: 0, badges: 0, tr: {}, tower: 0, towerBest: 0, eggs: [], work: [], workAt: 0, breed: null, steps: 0, legT: {}, ms: 0, wins: 0, caughtN: 0, shinyN: 0, evoN: 0, lureUntil: 0, fd: '', alphaT: {} }; }
me.mon = defaultMon();
const MON_MAX_TEAM = 6;
const monStats = c => { const b = SP[c.s].b, iv = c.iv || 0, L = c.lv; const f = (v, add) => Math.floor((v * 2 + iv * 6) * L / 100) + add; const r = { hp: f(b[0], L + 10), atk: f(b[1], 5), def: f(b[2], 5), spd: f(b[3], 5) }; return window.monStatMod ? window.monStatMod(c, r) : r; };
const monXpNeed = L => Math.round(3 * L * L + 20);
const monName = c => c.nk || SP[c.s].n;
const rollIv = () => { const r = Math.random(); return r < .4 ? 1 : r < .7 ? 2 : r < .88 ? 3 : r < .97 ? 4 : 5; };
function movesAt(sid, lv) { return learnset(sid).filter(a => a[1] <= lv).map(a => a[0]).filter((v, i, arr) => arr.indexOf(v) === i).slice(-4); }
function newMon(sid, lv, opt = {}) {
  const c = { u: me.mon.nid++, s: sid, lv: clamp(lv | 0, 1, 100), xp: 0, iv: opt.iv || rollIv(), sh: opt.sh ? 1 : 0, mv: movesAt(sid, lv) };
  if (!c.mv.length) c.mv = ['rempler'];
  c.hp = monStats(c).hp; return c;
}
const allMons = () => me.mon.team.concat(me.mon.box);
const monByU = u => allMons().find(c => c.u === u) || null;
function monFollow() { if (!me.mon.started || !me.mon.follow) return null; const c = me.mon.team.find(x => x.u === me.mon.follow); return c || null; }
window.monFollow = monFollow;
window.wildScene = () => scene === 'world';
function dexSee(sid) { if (!me.mon.seen[sid]) { me.mon.seen[sid] = 1; } }
function dexCatch(sid) { dexSee(sid); if (!me.mon.caught[sid]) { me.mon.caught[sid] = 1; return true; } return false; }
const caughtCount = () => Object.keys(me.mon.caught).length;
const seenCount = () => Object.keys(me.mon.seen).length;
function addMon(c) {
  if (me.mon.team.length < MON_MAX_TEAM) { me.mon.team.push(c); return 'team'; }
  me.mon.box.push(c); if (me.mon.box.length > 400) me.mon.box.shift(); return 'box';
}
// Erfahrung, Lernen, Entwicklung
const evoQueue = [];
function monGainXp(c, n, log) {
  if (c.lv >= 100 || n <= 0) return;
  c.xp += Math.round(n);
  while (c.lv < 100 && c.xp >= monXpNeed(c.lv)) {
    c.xp -= monXpNeed(c.lv); const before = monStats(c); c.lv++; const after = monStats(c);
    c.hp = Math.min(after.hp, c.hp + (after.hp - before.hp));
    log && log(`${monName(c)} erreicht Stufe ${c.lv}!`, 'lv');
    for (const [mv, l] of learnset(c.s)) if (l === c.lv && !c.mv.includes(mv)) {
      if (c.mv.length < 4) { c.mv.push(mv); log && log(`${monName(c)} lernt ${MOVES[mv].n}!`, 'mv'); }
      else { let wi = 0; c.mv.forEach((m, i) => { if (MOVES[m].p < MOVES[c.mv[wi]].p) wi = i; }); const old = c.mv[wi]; if (MOVES[old].p <= MOVES[mv].p || MOVES[mv].p === 0) { c.mv[wi] = mv; log && log(`${monName(c)} vergisst ${MOVES[old].n} und lernt ${MOVES[mv].n}!`, 'mv'); } }
    }
    const ev = SP[c.s].evo; if (ev && c.lv >= ev[1] && !evoQueue.includes(c)) evoQueue.push(c);
  }
  if (c.lv >= 100) c.xp = 0;
}
function evolveNow(c) {
  const ev = SP[c.s].evo; if (!ev) return false;
  const old = SP[c.s].n, frac = c.hp / monStats(c).hp; c.s = ev[0];
  for (const m of movesAt(c.s, c.lv)) if (!c.mv.includes(m) && c.mv.length < 4) c.mv.push(m);
  c.hp = Math.max(1, Math.round(monStats(c).hp * frac));
  dexCatch(c.s); me.mon.evoN++;
  addSys(`${old} hat sich zu ${SP[c.s].n} entwickelt!`); return true;
}
async function runEvolutions() {
  while (evoQueue.length) { const c = evoQueue.shift(); const ev = SP[c.s].evo; if (!ev || c.lv < ev[1]) continue; await mbEvolve(c); }
  dirty();
}

// ---------- Wilde Kreaturen in der Welt ----------
const WILD = [];
let wildNext = 0;
function monNearWater(x, y) { for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = x + dx, yy = y + dy; if (inB(xx, yy) && ground[idx(xx, yy)] === G.WATER) return true; } return false; }
function areaLevel(x, y) { const d = distN[idx(clamp(x | 0, 0, W - 1), clamp(y | 0, 0, H - 1))] || 0, top = me.mon.team.reduce((a, c) => Math.max(a, c.lv), 1); return clamp(Math.round(Math.min(2 + d * 36, top + 5) + rnd(-2, 2)), 2, 55); }
function lureOn() { return Date.now() < me.mon.lureUntil; }
function spawnWild() {
  if (scene !== 'world' || WILD.length >= (lureOn() ? 10 : 6)) return;
  for (let tries = 0; tries < 8; tries++) {
    const a = Math.random() * Math.PI * 2, r = rnd(6, 13), x = Math.floor(me.x + Math.cos(a) * r), y = Math.floor(me.y + Math.sin(a) * r);
    if (!inB(x, y) || !walkable(x, y)) continue;
    const z = zoneAt(x + .5, y + .5); if (!z.key.startsWith('b')) continue;
    const b = z.b, wat = monNearWater(x, y), night = DI.night;
    const cand = SPECIES.filter(s => s.bio && !s.leg && (s.bio.includes(b) || (wat && s.bio.includes(9))) && (!s.tod || (s.tod === 'night') === night));
    if (!cand.length) continue;
    const fe = featured(), wt = s => s.r * (s.id === fe ? 5 : 1);
    let tot = 0; for (const s of cand) tot += wt(s); let q = Math.random() * tot, sp = cand[0];
    for (const s of cand) { q -= wt(s); if (q <= 0) { sp = s; break; } }
    let lv = areaLevel(x, y), sid = sp.id;
    // höhere Stufen in wilden Gegenden
    let cur = SP[sid]; while (cur.evo && lv >= cur.evo[1] + 2 && Math.random() < .35) { sid = cur.evo[0]; cur = SP[sid]; }
    const sh = Math.random() < (lureOn() ? 3 : 1) / 220;
    WILD.push({ sid, lv, x: x + .5, y: y + .5, hx: x + .5, hy: y + .5, face: Math.random() < .5 ? 1 : -1, born: performance.now(), sh, wander: null, moving: false, cool: 0 });
    return;
  }
}
// Legendäre
const LEG_SPOTS = {
  solgarion: () => { const d = DUNGEONS.find(dd => dd.name === 'Sternenturm'); return d && !DI.night && (me.mon.badges & 7) === 7 ? { x: d.x - 2.5, y: d.y + 3.5 } : null; },
  umbraxis: () => DI.night && caughtCount() >= 10 ? { x: CX - 33.5, y: CY + 8.5 } : null,
  pyrrhok: () => me.stats.dragon > 0 ? { x: LAIR.x - 6.5, y: LAIR.y + 5.5 } : null,
  tempestra: () => me.wb > 0 ? { x: WB_FIELD.x + 4.5, y: WB_FIELD.y - 3.5 } : null,
};
function legTick() {
  if (scene !== 'world' || !me.mon.started) return;
  for (const id in LEG_SPOTS) {
    if (me.mon.caught[id] || me.mon.legT[id] === today() || WILD.some(w => w.sid === id)) continue;
    const p = LEG_SPOTS[id](); if (!p) continue;
    let px = p.x, py = p.y; if (!walkable(px | 0, py | 0)) { let ok = false; for (let r = 1; r < 5 && !ok; r++) for (let dy = -r; dy <= r && !ok; dy++) for (let dx = -r; dx <= r && !ok; dx++) if (walkable((p.x | 0) + dx, (p.y | 0) + dy)) { px = (p.x | 0) + dx + .5; py = (p.y | 0) + dy + .5; ok = true; } if (!ok) continue; }
    if (Math.hypot(px - me.x, py - me.y) > 26) continue;
    WILD.push({ sid: id, lv: 50, x: px, y: py, hx: px, hy: py, face: -1, born: performance.now(), sh: Math.random() < 1 / 50, leg: true, wander: null, cool: 0 });
    toast(`Eine mächtige Präsenz ist ganz in der Nähe… ${SP[id].n} ist erschienen!`); addSys(`Legendär: ${SP[id].n} zeigt sich bei ${SP[id].leg.where}!`); sfx.roar();
  }
}
function wildTick(dt, now) {
  if (scene !== 'world' || !me.mon.started) { if (scene !== 'world') WILD.length = 0; return; }
  if (now > wildNext) { wildNext = now + (lureOn() ? 700 : 1500); spawnWild(); }
  for (let i = WILD.length - 1; i >= 0; i--) {
    const w = WILD[i], d = Math.hypot(w.x - me.x, w.y - me.y);
    if ((!w.leg && (d > 22 || now - w.born > 240000)) || (w.leg && d > 40)) { WILD.splice(i, 1); continue; }
    if (w.leg) { w.moving = false; continue; }
    if (!w.wander || now > w.wander.until) { const a = Math.random() * 6.28, rr = Math.random() * 2.5; w.wander = { x: w.hx + Math.cos(a) * rr, y: w.hy + Math.sin(a) * rr, until: now + rnd(1500, 5000), idle: Math.random() < .45 }; }
    const dx = w.wander.x - w.x, dy = w.wander.y - w.y, dd = Math.hypot(dx, dy);
    w.moving = !w.wander.idle && dd > .15;
    if (w.moving) { const sp = 1.1 * dt, nx = w.x + dx / dd * sp, ny = w.y + dy / dd * sp; if (walkable(nx | 0, ny | 0)) { w.x = nx; w.y = ny; } else w.wander.until = 0; if (Math.abs(dx) > .05) w.face = dx > 0 ? 1 : -1; }
  }
}
// Zeichnen (über Hook in ui.js)
function drawMonSprite(sid, sh, X, Y, z, face, now, opt = {}) {
  const s = MS.get(sid, sh), sc = z * (opt.scale || 1.35);
  const hop = opt.moving ? -Math.abs(Math.sin(now / 110)) * 2 * z : Math.sin(now / 400 + (opt.seed || 0)) * .6 * z;
  ell(ctx, X, Y, Math.max(5, s.c.width * .36) * sc, 2.6 * sc, 'rgba(0,0,0,.25)');
  ctx.save(); ctx.translate(Math.round(X), Math.round(Y + hop)); if (face < 0) ctx.scale(-1, 1);
  if (opt.alpha != null) ctx.globalAlpha = opt.alpha;
  ctx.drawImage(s.c, -s.ax * sc, -s.ay * sc, s.c.width * sc, s.c.height * sc);
  ctx.restore();
  if (sh || opt.glow) { for (let i = 0; i < 3; i++) { const a = now / 500 + i * 2.1, r = s.c.width * .45 * sc; const px = X + Math.cos(a) * r, py = Y - s.ay * sc * .55 + Math.sin(a * 1.3) * r * .5, k = (Math.sin(now / 160 + i) + 1) / 2; ctx.fillStyle = sh ? `rgba(255,240,140,${.4 + k * .6})` : `rgba(255,255,255,${.3 + k * .5})`; ctx.fillRect(px - z, py - 2 * z, 2 * z, 4 * z); ctx.fillRect(px - 2 * z, py - z, 4 * z, 2 * z); } }
  return Y - s.ay * sc;
}
window.extraEnts = function (list, x0, y0, x1, y1, world) {
  if (!world || !me.mon) return;
  for (const w of WILD) if (w.x > x0 - 3 && w.x < x1 + 3 && w.y > y0 - 3 && w.y < y1 + 4) list.push({ y: w.y, k: 'x', draw: (s, cam, z, now) => {
    const X = w.x * s - cam.cx, Y = w.y * s - cam.cy;
    if (w.leg) { ctx.save(); ctx.globalAlpha = .25 + .1 * Math.sin(now / 300); ell(ctx, X, Y, 26 * z, 9 * z, ELEM[SP[w.sid].el].col); ctx.restore(); }
    const top = drawMonSprite(w.sid, w.sh, X, Y, z, w.face, now, { moving: w.moving, seed: w.hx, glow: w.leg });
    const near = Math.hypot(w.x - me.x, w.y - me.y) < 5;
    if (near || w.leg) return { X, Y: top - 4 * z + 62 * z, label: `${me.mon.caught[w.sid] ? '◆ ' : ''}${SP[w.sid].n}  ${w.lv}`, sign: w.leg, z };
    return null;
  } });
  const c = monFollow();
  if (c) list.push({ y: pet.y, k: 'x', draw: (s, cam, z, now) => { drawMonSprite(c.s, c.sh, pet.x * s - cam.cx, pet.y * s - cam.cy, z, pet.face, now, { moving: pet.moving, alpha: c.hp > 0 ? 1 : .55 }); return null; } });
};
window.petPow = function () {
  const c = monFollow(); if (!c) return .3 * CB.petM;
  if (c.hp <= 0) return 0;
  return clamp(monStats(c).atk / Math.max(1, atkNow()) * .8, .12, 1.4);
};

// ---------- NPCs: Bändigerin, Arenen, Bändiger unterwegs ----------
function freeSpot(x, y) { if (walkable(x | 0, y | 0)) return [x, y]; for (let r = 1; r < 6; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (walkable((x | 0) + dx, (y | 0) + dy)) return [(x | 0) + dx + .5, (y | 0) + dy + .6]; return [x, y]; }
function addNpc(o) { const [x, y] = freeSpot(o.x, o.y); o.x = x; o.y = y; NPCS.push(o); return o; }
addNpc({ id: 'wenna', name: 'Bändigerin Wenna', x: CX + 7.5, y: CY - 3.4, kind: 'tamer', pet: 'knospling', look: { col: '#3e8a5a', hair: '#b8562a', hat: true, face: -1 }, lines: ['Jede Kreatur hat ein Herz. Man muss nur zuhören.', 'Bring mir deine Kreaturen, ich päppel sie wieder auf!'] });
const ARENAS = [
  { id: 'juna', name: 'Arenaleiterin Juna', badge: 'Blattabzeichen', x: CX - 7.5, y: CY - 4.4, look: { col: '#4aa04a', hair: '#e8c060', face: 1 }, pet: 'blütenhirsch', team: [['knospling', 11], ['moospilz', 12], ['dornhase', 14]], gold: 400, intro: 'Ich bin Juna. Meine Kreaturen wachsen mit jedem Kampf. Mal sehen, ob du mithalten kannst!' },
  { id: 'kasim', name: 'Arenaleiter Kasim', badge: 'Dünenabzeichen', town: 0, dx: -5, dy: -2.5, look: { col: '#b8862a', hair: '#2b1d12', hat: true, beard: true, face: 1 }, pet: 'dünenschlinger', team: [['rieselwurm', 22], ['flammwiesel', 23], ['felspanzer', 24], ['dünenschlinger', 26]], gold: 900, intro: 'Die Wüste ist gnadenlos, und meine Kreaturen sind es auch.' },
  { id: 'svea', name: 'Arenaleiterin Svea', badge: 'Frostabzeichen', town: 1, dx: 5, dy: 3, look: { col: '#5a8ab8', hair: '#f0f0f0', face: -1 }, pet: 'gletscherlöwe', team: [['firnluchs', 32], ['eiswichtel', 33], ['dämmerkauz', 33], ['gletscherlöwe', 36]], gold: 1600, intro: 'Im Nordwald überlebt nur, wer kühlen Kopf bewahrt.' },
  { id: 'orin', name: 'Champion Orin', badge: 'Champion', x: CX + 1.5, y: CY + 7.4, look: { col: '#7a2a8a', hair: '#1a1a1a', robe: true, face: -1 }, pet: 'donnerschwinge', team: [['brandmarder', 44], ['tiefenwyrm', 45], ['bergkoloss', 45], ['nachtschwinge', 46], ['sonnenmotte', 47], ['donnerschwinge', 48]], gold: 4000, intro: 'Drei Abzeichen? Dann bist du würdig. Ich bin Orin, Champion von Glimmerholm. Zeig mir alles!' },
];
ARENAS.forEach((a, i) => { a.i = i; if (a.town != null) { a.x = TOWNS[a.town].x + a.dx + .5; a.y = TOWNS[a.town].y + a.dy + .5; } addNpc({ id: 'ar_' + a.id, name: a.name, x: a.x, y: a.y, kind: 'arena', arena: a, pet: a.pet, look: a.look, lines: [a.intro] }); });
const TRAINERS = [
  { id: 'kurt', name: 'Bändiger Kurt', x: CX + 14, y: CY + 4, look: { col: '#8a5a2a', hair: '#5a3a1a', hat: true, face: -1 }, team: [['zuendel', 5], ['pfeifling', 6]], gold: 80 },
  { id: 'pia', name: 'Sammlerin Pia', x: CX - 15, y: CY - 6, look: { col: '#c85a8a', hair: '#e8c060', face: 1 }, team: [['knospling', 7], ['glimmwurm', 7], ['troepfel', 8]], gold: 110 },
  { id: 'emil', name: 'Vogelfreund Emil', x: CX + 6, y: CY - 22, look: { col: '#5a8a4a', hair: '#bdbdbd', hat: true, face: 1 }, team: [['pfeifling', 12], ['schummer', 13], ['sturmfalke', 15]], gold: 220 },
  { id: 'lina', name: 'Käferkind Lina', x: CX - 8, y: CY + 24, look: { col: '#e8a040', hair: '#7a4a22', face: -1, small: true }, team: [['moospilz', 14], ['leuchtfalter', 16]], gold: 200 },
  { id: 'samir', name: 'Wüstenläufer Samir', x: CX + 30, y: CY + 2, look: { col: '#d8b060', hair: '#2b1d12', hat: true, face: -1 }, team: [['rieselwurm', 18], ['windwusel', 19], ['kieselkrabbler', 20]], gold: 320 },
  { id: 'ottokar', name: 'Grabwächter Ottokar', x: CX - 33, y: CY - 2, look: { col: '#4a4a5a', hair: '#e0e0e0', robe: true, face: 1 }, team: [['gruftmaus', 20], ['irrlicht', 22], ['knochenratte', 24]], gold: 400 },
  { id: 'ilka', name: 'Feuertänzerin Ilka', x: CX + 26, y: CY - 22, look: { col: '#d84a2a', hair: '#1a1a1a', face: -1 }, team: [['aschenlurch', 26], ['flammwiesel', 27], ['magmasalamander', 30]], gold: 560 },
  { id: 'jarle', name: 'Eisfischer Jarle', x: CX - 20, y: CY - 22, look: { col: '#3a6a9a', hair: '#c9a04a', hat: true, beard: true, face: 1 }, team: [['frostbeere', 24], ['wellmolch', 27], ['firnluchs', 29]], gold: 500 },
  { id: 'selma', name: 'Nachtwanderin Selma', x: CX + 4, y: CY + 30, look: { col: '#3a2a5a', hair: '#9a6ad8', robe: true, face: -1 }, team: [['dämmerkauz', 30], ['seelenlaterne', 32], ['knochenratte', 32]], gold: 640 },
  { id: 'bruno', name: 'Kraftprotz Bruno', x: CX + 38, y: CY + 14, look: { col: '#8a3a2a', hair: '#2b1d12', beard: true, face: 1 }, team: [['felspanzer', 34], ['panzerkrabbe', 35], ['bergkoloss', 38]], gold: 900 },
];
TRAINERS.forEach(t => addNpc({ id: 'tr_' + t.id, name: t.name, x: t.x, y: t.y, kind: 'trainer', trainer: t, pet: t.team[t.team.length - 1][0], look: t.look, lines: ['Kreaturenkampf?'] }));
const trainerReady = t => me.mon.tr[t.id] !== today();
const arenaOpen = a => a.i === 3 ? (me.mon.badges & 7) === 7 : a.i === 0 ? true : !!(me.mon.badges & (1 << (a.i - 1)));
const hasBadge = a => !!(me.mon.badges & (1 << a.i));

const _drawNpcMon = drawNpc;
drawNpc = function (n, X, Y, z, now) {
  if (n.kind === 'tamer' || n.kind === 'arena' || n.kind === 'trainer') {
    drawPeasant(X, Y, z * (n.look.small ? .8 : 1), n.look, now);
    if (n.pet) drawMonSprite(n.pet, 0, X + 16 * z * (n.look.face < 0 ? -1 : 1), Y + 2 * z, z * .85, n.look.face < 0 ? -1 : 1, now, { seed: n.x });
    let mark = null;
    if (n.kind === 'tamer' && !me.mon.started) mark = ['!', '#ffd23a'];
    else if (n.kind === 'tamer' && (me.mon.breed && Date.now() >= me.mon.breed.at)) mark = ['?', '#ffd23a'];
    else if (n.kind === 'arena' && me.mon.started && arenaOpen(n.arena) && !hasBadge(n.arena)) mark = ['!', '#ff8a5a'];
    else if (n.kind === 'trainer' && me.mon.started && trainerReady(n.trainer)) mark = ['!', '#6ac8ff'];
    if (mark) { const b = Math.sin(now / 200) * 3 * z; ctx.font = `700 ${22 * z}px "Pixelify Sans", monospace`; ctx.textAlign = 'center'; ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.lineWidth = 4; ctx.strokeText(mark[0], X, Y - 78 * z + b); ctx.fillStyle = mark[1]; ctx.fillText(mark[0], X, Y - 78 * z + b); }
    return;
  }
  return _drawNpcMon.apply(this, arguments);
};

// ---------- Interaktion ----------
const _interactablesMon = interactables;
interactables = function () {
  const out = _interactablesMon.apply(this, arguments);
  if (scene === 'world') {
    for (const it of out) if (it.kind === 'tamer') it.label = me.mon.started ? 'Kreaturenhof' : 'Reden'; else if (it.kind === 'arena') it.label = hasBadge(it.ref.arena) ? 'Revanche' : 'Herausfordern'; else if (it.kind === 'trainer') it.label = trainerReady(it.ref.trainer) ? 'Kreaturenkampf' : 'Reden';
    for (const w of WILD) out.push({ kind: 'wild', ref: w, x: w.x, y: w.y, label: `${SP[w.sid].n} Lv ${w.lv} herausfordern` });
  }
  return out;
};
const healthy = () => me.mon.team.some(c => c.hp > 0);
function needTeam() {
  if (!me.mon.started) { toast('Du hast noch keine Kreatur. Sprich mit Bändigerin Wenna im Dorf.'); return false; }
  if (!healthy()) { toast('Deine Kreaturen sind erschöpft. Lass sie bei Wenna oder an einem Lagerfeuer heilen.'); return false; }
  return true;
}
const _doInteractMon = doInteract;
doInteract = function (it) {
  if (!it || me.dead) return;
  if (it.kind === 'wild') { const w = it.ref; if (performance.now() < w.cool || !needTeam()) return; dexSee(w.sid); startWildBattle(w); return; }
  if (it.kind === 'tamer') return wennaTalk();
  if (it.kind === 'arena') return arenaTalk(it.ref.arena);
  if (it.kind === 'trainer') return trainerTalk(it.ref.trainer);
  const r = _doInteractMon.apply(this, arguments);
  if (it.kind === 'scout' && me.mon.started) { healAllMons(); addSys('Deine Kreaturen haben sich am Feuer erholt.'); }
  return r;
};
function healAllMons() { for (const c of allMons()) c.hp = monStats(c).hp; dirty(); }

function startWildBattle(w) {
  mbStart({ kind: 'wild', wild: w, foes: [newMon(w.sid, w.lv, { sh: w.sh, iv: w.leg ? 4 : 0 })], legend: !!w.leg,
    onEnd: res => { if (res === 'caught' || res === 'won') { const i = WILD.indexOf(w); if (i >= 0) WILD.splice(i, 1); if (w.leg && res === 'won') { me.mon.legT[w.sid] = today(); addSys(`${SP[w.sid].n} hat sich zurückgezogen. Morgen zeigt es sich vielleicht wieder.`); } } else { w.cool = performance.now() + 4000; } } });
}
function trainerTalk(t) {
  if (!needTeam()) return;
  if (!trainerReady(t)) { toast(`${t.name}: „Heute nicht mehr, meine Kreaturen ruhen sich aus. Morgen wieder!“`); return; }
  const lvB = Math.max(0, Math.round((avgTeamLv() - t.team[t.team.length - 1][1]) * .5));
  dialog(t.name, [pick(['Hey, du da! Unsere Blicke haben sich getroffen, das heißt Kampf!', 'Ich trainiere hier jeden Tag. Zeig mir, was deine Kreaturen können!', 'Endlich ein Gegner! Los geht’s!'])], () =>
    mbStart({ kind: 'trainer', name: t.name, foes: t.team.map(([s, l]) => newMon(s, l + lvB, { iv: 2 })), onEnd: res => { if (res === 'won') { me.mon.tr[t.id] = today(); const g = t.gold + lvB * 20; me.gold += g; me.mon.cr.b += 2; gainXp(Math.round(t.gold * .6)); toast(`Gewonnen! +${g} Gold, +2 Bannkristalle`); sfx.coin(); dirty(); } } }));
}
const avgTeamLv = () => { const t = me.mon.team; return t.length ? t.reduce((a, c) => a + c.lv, 0) / t.length : 1; };
function arenaTalk(a) {
  if (!needTeam()) return;
  if (!arenaOpen(a)) { toast(a.i === 3 ? 'Orin: „Komm wieder, wenn du alle drei Arena-Abzeichen hast.“' : `${a.name}: „Hol dir erst das ${ARENAS[a.i - 1].badge} bei ${ARENAS[a.i - 1].name}.“`); return; }
  const re = hasBadge(a), lvB = re ? Math.max(5, Math.round(avgTeamLv() - a.team[a.team.length - 1][1] + 3)) : 0;
  dialog(a.name, [re ? 'Eine Revanche? Gern! Diesmal kämpfe ich mit voller Kraft.' : a.intro], () =>
    mbStart({ kind: 'trainer', arena: true, name: a.name, foes: a.team.map(([s, l]) => newMon(s, l + lvB, { iv: 3 + (re ? 1 : 0) })), onEnd: res => {
      if (res !== 'won') return;
      if (!re) {
        me.mon.badges |= 1 << a.i; me.gold += a.gold; gainXp(a.gold);
        const extra = a.i === 3 ? (me.mon.cr.m += 2, '2 Meisterkristalle') : (me.mon.cr.g += 5, '5 Große Bannkristalle');
        dialog(a.name, [a.i === 3 ? 'Unglaublich… Du bist der neue Champion von Glimmerholm! Dein Name wird in der Ruhmeshalle stehen.' : `Stark! Du hast dir das ${a.badge} verdient.`, `Du erhältst ${a.gold} Gold und ${extra}.` + (a.i === 3 ? ' Und hör dich um: Es gibt Kreaturen, die nur einem Champion begegnen…' : '')]);
        sfx.ach(); shake(4, 300);
      } else { const g = Math.round(a.gold * .5); me.gold += g; me.mon.cr.g += 2; toast(`Revanche gewonnen! +${g} Gold, +2 Große Bannkristalle`); }
      dirty();
    } }));
}

// ---------- Wenna: Start, Hof, Laden, Zucht, Arbeit ----------
function wennaTalk() {
  if (!me.mon.started) {
    dialog('Bändigerin Wenna', ['Oh, ein neues Gesicht! Ich bin Wenna. Ich kümmere mich um die Kreaturen der Insel.', 'Überall in Glimmerholm leben wilde Kreaturen. Man kann sie mit Bannkristallen zu Gefährten machen.', 'Sie kämpfen an deiner Seite, werden stärker und verwandeln sich irgendwann sogar. Hier, such dir deinen ersten Gefährten aus!'], () => openModal('starter'));
    return;
  }
  if (me.mon.breed && Date.now() >= me.mon.breed.at) collectEgg();
  openModal('ranch');
}
function collectEgg() {
  const b = me.mon.breed; if (!b) return;
  if (me.mon.eggs.length >= 3) { toast('Du kannst höchstens 3 Eier tragen. Brüte erst eines aus.'); return; }
  me.mon.eggs.push({ s: b.s, iv: b.iv, sh: b.sh, need: 400, have: 0 }); me.mon.breed = null;
  toast(`Wenna gibt dir ein Ei! Lauf damit herum, dann schlüpft es.`); sfx.chest(); dirty();
}
const RANCH_SHOP = [
  ['Bannkristall', 'Fängt geschwächte Kreaturen.', 40, () => me.mon.cr.b++],
  ['5 Bannkristalle', 'Vorrat für die Jagd.', 180, () => me.mon.cr.b += 5],
  ['Großer Bannkristall', 'Doppelt so stark wie ein normaler.', 130, () => me.mon.cr.g++, () => ST.lvl < 8 ? 'ab Stufe 8' : ''],
  ['Kräutertrank', 'Heilt eine Kreatur im Kampf um 60 Leben.', 30, () => me.mon.it.heal++],
  ['Lockduft', '5 Minuten lang mehr wilde Kreaturen und dreifache Chance auf schimmernde.', 160, () => me.mon.it.lure++],
  ['Wunderbonbon', 'Eine Kreatur steigt sofort eine Stufe auf.', 700, () => me.mon.it.candy++],
];
const WORK_YIELD = { glut: 'glut', flut: 'kroete', flora: 'gel', sturm: 'kristall', fels: 'ork', frost: 'kristall', schatten: 'knochen', licht: 'seide' };
function workPending() {
  const w = me.mon.work.map(monByU).filter(Boolean); if (!w.length || !me.mon.workAt) return null;
  const hrs = Math.min(12, (Date.now() - me.mon.workAt) / 3600000);
  const gold = Math.floor(w.reduce((a, c) => a + 12 + c.lv * 2.2, 0) * hrs), mats = {};
  for (const c of w) { const k = WORK_YIELD[SP[c.s].el]; mats[k] = (mats[k] || 0) + Math.floor(hrs * (1 + c.lv / 25)); }
  return { gold, mats, hrs };
}
function collectWork() {
  const p = workPending(); if (!p) return;
  me.gold += p.gold; for (const k in p.mats) if (p.mats[k] > 0 && typeof MATS !== 'undefined' && MATS[k]) me.mat[k] = Math.min(999, (me.mat[k] || 0) + p.mats[k]);
  for (const c of me.mon.work.map(monByU).filter(Boolean)) monGainXp(c, p.hrs * 40);
  me.mon.workAt = Date.now(); toast(`Ertrag vom Hof: +${p.gold} Gold` + (Object.values(p.mats).some(v => v > 0) ? ' und Materialien' : '')); sfx.coin(); dirty();
}
let pickerCb = null, pickerTitle = '';
function openPicker(title, filter, cb) { pickerTitle = title; pickerCb = { filter, cb }; openModal('mpick'); }
const _renderModalMon = renderModal;
renderModal = function () {
  if (modal !== 'starter' && modal !== 'ranch' && modal !== 'mpick') return _renderModalMon.apply(this, arguments);
  const box = $('modal'); box.hidden = false; box.innerHTML = '';
  const p = el('div', 'panel'), head = el('div', 'panel-head'), body = el('div', 'panel-body');
  const t = el('h3', null, modal === 'starter' ? 'Wähle deinen ersten Gefährten' : modal === 'mpick' ? pickerTitle : 'Kreaturenhof von Wenna'); t.style.flex = '1'; t.style.margin = '0 6px';
  const x = el('button', 'close', '✕'); x.setAttribute('aria-label', 'Schließen'); x.addEventListener('click', () => { if (modal === 'mpick') { modal = 'ranch'; renderModal(); } else closeModal(); }); head.append(t, x);
  if (modal === 'starter') {
    const grid = el('div', 'mon-starters');
    for (const sid of ['zuendel', 'troepfel', 'knospling']) {
      const s = SP[sid], b = el('button', 'mon-start'); b.append(monCanvas(sid, 0, 4), el('b', null, s.n), elemChip(s.el), el('small', 'muted', s.d));
      b.addEventListener('click', () => {
        const c = newMon(sid, 5, { iv: 3 }); me.mon.started = 1; addMon(c); dexCatch(sid); me.mon.follow = c.u; me.mon.cr.b += 5; me.mon.it.heal += 3; me.mon.caughtN++;
        closeModal(); sfx.ach(); dialog('Bändigerin Wenna', [`${s.n}! Eine wunderbare Wahl. Es folgt dir ab jetzt überall hin und kämpft mit dir.`, 'Hier hast du 5 Bannkristalle und 3 Kräutertränke. Geh zu einer wilden Kreatur und fordere sie heraus. Schwäche sie, dann wirf einen Kristall!', 'Im Menü unter „Kreaturen“ siehst du dein Team und dein Kreaturenbuch. Und Arenaleiterin Juna hier im Dorf wartet auf Herausforderer.']); dirty();
      });
      grid.append(b);
    }
    body.append(grid);
  } else if (modal === 'mpick') {
    const list = allMons().filter(pickerCb.filter);
    if (!list.length) body.append(el('p', 'muted', 'Keine passende Kreatur.'));
    const grid = el('div', 'mon-grid');
    for (const c of list) { const b = monCard(c, true); b.addEventListener('click', () => { const cb = pickerCb.cb; modal = 'ranch'; cb(c); renderModal(); dirty(); }); grid.append(b); }
    body.append(grid);
  } else {
    const row = el('div', 'row');
    const heal = el('button', 'btn gold', 'Alle Kreaturen heilen'); heal.addEventListener('click', () => { healAllMons(); toast('Wenna: „So, alle wieder munter!“'); sfx.heal(); });
    row.append(heal, el('span', 'muted', ` Kristalle: ${me.mon.cr.b} · Große: ${me.mon.cr.g} · Meister: ${me.mon.cr.m} · Gold: ${me.gold}`)); body.append(row);
    body.append(el('h3', null, 'Laden'));
    const grid = el('div', 'shop-grid');
    for (const [name, desc, price, fn, lock] of RANCH_SHOP) {
      const why = lock ? lock() : '', b = el('button', 'shop-item'); b.append(el('b', null, name), el('small', 'muted', why ? `${desc} (${why})` : desc), el('span', null, price + ' Gold'));
      b.disabled = me.gold < price || !!why; b.addEventListener('click', () => { if (me.gold < price || why) return; me.gold -= price; fn(); sfx.coin(); renderModal(); dirty(); }); grid.append(b);
    }
    body.append(grid);
    // Gegenstände benutzen
    const use = el('div', 'row');
    const lure = el('button', 'btn small', `Lockduft benutzen (${me.mon.it.lure})`); lure.disabled = !me.mon.it.lure || lureOn(); lure.addEventListener('click', () => { me.mon.it.lure--; me.mon.lureUntil = Date.now() + 300000; toast('Ein süßer Duft liegt in der Luft… Kreaturen werden angelockt!'); closeModal(); dirty(); });
    const candy = el('button', 'btn small', `Wunderbonbon geben (${me.mon.it.candy})`); candy.disabled = !me.mon.it.candy; candy.addEventListener('click', () => openPicker('Wem gibst du das Wunderbonbon?', c => c.lv < 100, c => { me.mon.it.candy--; monGainXp(c, monXpNeed(c.lv) - c.xp, txt => toast(txt)); setTimeout(runEvolutions, 300); }));
    use.append(lure, candy); body.append(use);
    // Arbeit
    body.append(el('h3', null, 'Arbeit auf dem Hof'));
    body.append(el('p', 'muted', 'Bis zu 3 Kreaturen arbeiten hier für dich, auch wenn du nicht spielst. Sie sammeln Gold und Materialien je nach Element (höchstens 12 Stunden lang) und bekommen dabei Erfahrung.'));
    const wr = el('div', 'mon-grid');
    for (let i = 0; i < 3; i++) {
      const c = monByU(me.mon.work[i]);
      if (c) { const b = monCard(c, true); const rm = el('button', 'btn small', 'Abziehen'); rm.addEventListener('click', e => { e.stopPropagation(); collectWork(); me.mon.work.splice(i, 1); renderModal(); dirty(); }); b.append(rm); wr.append(b); }
      else { const b = el('button', 'mon-card empty', '+ Arbeiter'); b.addEventListener('click', () => openPicker('Wer soll auf dem Hof arbeiten?', c2 => !me.mon.work.includes(c2.u) && c2.u !== me.mon.follow, c2 => { collectWork(); me.mon.work.push(c2.u); if (!me.mon.workAt) me.mon.workAt = Date.now(); })); wr.append(b); }
    }
    body.append(wr);
    const pend = workPending();
    if (pend) { const cb = el('button', 'btn gold', `Ertrag abholen: ${pend.gold} Gold` + Object.entries(pend.mats).filter(e => e[1] > 0).map(([k, v]) => ` · ${v}× ${MATS[k] ? MATS[k][0] : k}`).join('')); cb.disabled = pend.gold < 1; cb.addEventListener('click', () => { collectWork(); renderModal(); }); body.append(cb); }
    // Zucht
    body.append(el('h3', null, 'Zucht'));
    if (me.mon.breed) {
      const left = me.mon.breed.at - Date.now();
      body.append(el('p', null, left > 0 ? `Ein Ei wird gelegt… noch ${Math.ceil(left / 60000)} Min.` : 'Das Ei ist fertig!'));
      if (left <= 0) { const b = el('button', 'btn gold', 'Ei abholen'); b.addEventListener('click', () => { collectEgg(); renderModal(); }); body.append(b); }
    } else {
      body.append(el('p', 'muted', 'Gib Wenna zwei Kreaturen desselben Elements. Nach 20 Minuten gibt es ein Ei mit der Grundform der ersten Kreatur. Das Junge erbt das bessere Talent und ist manchmal noch talentierter. Die Eltern bleiben bei dir.'));
      const b = el('button', 'btn', 'Zucht beginnen · 150 Gold'); b.disabled = me.gold < 150 || allMons().length < 2;
      b.addEventListener('click', () => openPicker('Erstes Elternteil', c => c.lv >= 10, a => {
        setTimeout(() => openPicker('Zweites Elternteil (gleiches Element)', c => c.u !== a.u && SP[c.s].el === SP[a.s].el && c.lv >= 10, bb => {
          if (me.gold < 150) return; me.gold -= 150;
          const iv = clamp(Math.max(a.iv, bb.iv) + (Math.random() < .35 ? 1 : 0), 1, 5);
          me.mon.breed = { s: rootOf(a.s).leg ? rootOf(bb.s).id : rootOf(a.s).id, iv, sh: Math.random() < 1 / 64 ? 1 : 0, at: Date.now() + 20 * 60000 };
          if (SP[me.mon.breed.s].leg) me.mon.breed.s = 'glimmwurm';
          toast('Wenna kümmert sich um die beiden. In 20 Minuten gibt es ein Ei!');
        }), 0);
      }));
      body.append(b, el('small', 'muted', ' Beide Eltern ab Stufe 10.'));
    }
    if (me.mon.eggs.length) { body.append(el('h3', null, 'Deine Eier')); for (const e of me.mon.eggs) { const r = el('div', 'mon-egg'); r.append(el('span', null, '🥚 Ei'), progressBar(e.have / e.need), el('small', 'muted', `${Math.floor(e.have)} / ${e.need} Schritte`)); body.append(r); } }
  }
  p.append(head, body); box.append(p);
};
function progressBar(f) { const o = el('div', 'mbar'), i = el('i'); i.style.width = Math.round(clamp(f, 0, 1) * 100) + '%'; o.append(i); return o; }
function elemChip(e) { const s = el('span', 'mon-el', ELEM[e].name); s.style.background = ELEM[e].dark; s.style.borderColor = ELEM[e].col; return s; }
function monCanvas(sid, sh, scale, sil) {
  const s = sil ? MS.silhouette(sid) : MS.get(sid, sh), c = document.createElement('canvas'), S = 34;
  c.width = S * scale; c.height = S * scale; c.className = 'mon-cv'; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const k = Math.min(scale, (S * scale - 2) / Math.max(s.c.width, s.c.height));
  g.drawImage(s.c, (c.width - s.c.width * k) / 2, c.height - s.c.height * k - 1, s.c.width * k, s.c.height * k); return c;
}
const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n);
function monCard(c, small) {
  const st = monStats(c), b = el('button', 'mon-card' + (c.sh ? ' shiny' : '') + (c.hp <= 0 ? ' ko' : ''));
  b.append(monCanvas(c.s, c.sh, small ? 2 : 3));
  const info = el('div', 'mon-info'); info.append(el('b', null, `${monName(c)}${c.sh ? ' ✦' : ''}`), el('small', null, `Stufe ${c.lv}  ${stars(c.iv)}`), elemChip(SP[c.s].el));
  const hb = progressBar(c.hp / st.hp); hb.classList.add('hp'); info.append(hb);
  b.append(info); return b;
}

// ---------- Eier, Laufen, Erholung ----------
let lastPos = null;
setInterval(() => {
  if (!me.mon || !me.mon.started) return;
  if (scene === 'world' && !window.mbActive) {
    if (lastPos) { const d = Math.min(3, Math.hypot(me.x - lastPos[0], me.y - lastPos[1])); if (d > .02) { me.mon.steps += d; for (const e of me.mon.eggs) e.have = Math.min(e.need, e.have + d); } }
    lastPos = [me.x, me.y];
    const ready = me.mon.eggs.findIndex(e => e.have >= e.need);
    if (ready >= 0) hatchEgg(ready);
  }
}, 250);
function hatchEgg(i) {
  const e = me.mon.eggs.splice(i, 1)[0];
  const c = newMon(e.s, 1, { iv: e.iv, sh: e.sh }); const where = addMon(c); const nw = dexCatch(c.s); me.mon.caughtN++; if (c.sh) me.mon.shinyN++;
  dialog('Ein Ei schlüpft!', [`Aus dem Ei schlüpft ein ${SP[c.s].n}${c.sh ? ' – und es schimmert!' : '!'} Talent: ${stars(c.iv)}`, where === 'team' ? 'Es ist jetzt in deinem Team.' : 'Dein Team ist voll, es wartet in deiner Box.']);
  sfx.ach(); if (nw) addSys(`Neu im Kreaturenbuch: ${SP[c.s].n}`); dirty();
}
setInterval(() => {
  if (!me.mon || !me.mon.started || window.mbActive || (window.rtInCombat && rtInCombat())) return;
  for (const c of me.mon.team) { const mx = monStats(c).hp; if (c.hp < mx) c.hp = Math.min(mx, c.hp + Math.max(1, Math.round(mx * .015))); }
}, 2000);

// ---------- Hook in den Spielablauf ----------
const _stepMon = step;
step = function (dt, now) { const r = _stepMon.apply(this, arguments); try { wildTick(dt, now); } catch (e) {} return r; };
setInterval(() => { try { legTick(); } catch (e) {} }, 4000);
const _takeDamageMon = takeDamage;
takeDamage = function () { if (window.mbActive) return; return _takeDamageMon.apply(this, arguments); };
const _handleKillMon = handleKill;
handleKill = function (msg) {
  const r = _handleKillMon.apply(this, arguments);
  const c = monFollow(); const mine = msg.by === myPeer || (Array.isArray(msg.h) && msg.h.includes(myPeer));
  if (c && mine && MT[msg.t]) { monGainXp(c, MT[msg.t].xp * .45, txt => addSys(txt)); if (evoQueue.length && !window.mbActive) setTimeout(runEvolutions, 600); }
  return r;
};

// ---------- Speichern ----------
const _saveDataMon = saveData;
saveData = function () { const d = _saveDataMon.apply(this, arguments); d.mon = me.mon; return d; };
function validMon(c) { return c && typeof c === 'object' && SP[c.s] && Number.isInteger(c.lv) && c.lv >= 1 && c.lv <= 100 && Number.isFinite(c.u); }
function cleanMon(c) {
  const o = { u: c.u | 0, s: c.s, lv: c.lv, xp: Math.max(0, Number(c.xp) || 0), iv: clamp(c.iv | 0, 1, 5), sh: c.sh ? 1 : 0, mv: Array.isArray(c.mv) ? c.mv.filter(m => MOVES[m]).slice(0, 4) : [] };
  if (typeof c.nk === 'string' && c.nk.length <= 14) o.nk = c.nk;
  if (window.cleanMonX) window.cleanMonX(c, o);
  if (!o.mv.length) o.mv = movesAt(o.s, o.lv).length ? movesAt(o.s, o.lv) : ['rempler'];
  o.hp = clamp(Number.isFinite(c.hp) ? Math.round(c.hp) : 0, 0, monStats(o).hp); return o;
}
const _applySaveMon = applySave;
applySave = function (s) {
  const r = _applySaveMon.apply(this, arguments);
  applyMon(s && s.mon);
  return r;
};
function applyMon(m) {
  me.mon = defaultMon();
  if (m && typeof m === 'object') {
    const M2 = me.mon, num = (v, d = 0) => Number.isFinite(v) && v >= 0 ? v : d;
    M2.started = m.started ? 1 : 0;
    M2.team = Array.isArray(m.team) ? m.team.filter(validMon).slice(0, MON_MAX_TEAM).map(cleanMon) : [];
    M2.box = Array.isArray(m.box) ? m.box.filter(validMon).slice(0, 400).map(cleanMon) : [];
    for (const k of ['seen', 'caught']) if (m[k] && typeof m[k] === 'object') for (const id in m[k]) if (SP[id]) M2[k][id] = 1;
    if (m.cr) for (const k of ['b', 'g', 'm']) M2.cr[k] = Math.min(999, num(m.cr[k]) | 0);
    if (m.it) for (const k of ['heal', 'lure', 'candy']) M2.it[k] = Math.min(999, num(m.it[k]) | 0);
    for (const k of ['badges', 'tower', 'towerBest', 'ms', 'wins', 'caughtN', 'shinyN', 'evoN', 'workAt', 'lureUntil', 'steps']) M2[k] = num(m[k]);
    M2.badges &= 15;
    const maxU = allMons().reduce((a, c) => Math.max(a, c.u), 0); M2.nid = Math.max(num(m.nid, 1), maxU + 1);
    M2.follow = allMons().some(c => c.u === m.follow) ? m.follow : 0;
    if (m.tr && typeof m.tr === 'object') for (const k in m.tr) if (typeof m.tr[k] === 'string' && k.length < 20) M2.tr[k] = m.tr[k].slice(0, 12);
    if (typeof m.fd === 'string') M2.fd = m.fd.slice(0, 12);
    if (m.alphaT && typeof m.alphaT === 'object') for (const k in m.alphaT) if (SP[k] && typeof m.alphaT[k] === 'string') M2.alphaT[k] = m.alphaT[k].slice(0, 12);
    if (m.legT && typeof m.legT === 'object') for (const k in m.legT) if (SP[k] && typeof m.legT[k] === 'string') M2.legT[k] = m.legT[k].slice(0, 12);
    M2.eggs = Array.isArray(m.eggs) ? m.eggs.filter(e => e && SP[e.s]).slice(0, 3).map(e => ({ s: e.s, iv: clamp(e.iv | 0, 1, 5), sh: e.sh ? 1 : 0, need: 400, have: clamp(num(e.have), 0, 400) })) : [];
    M2.work = Array.isArray(m.work) ? m.work.filter(u => allMons().some(c => c.u === u)).slice(0, 3) : [];
    if (m.breed && SP[m.breed.s] && Number.isFinite(m.breed.at)) M2.breed = { s: m.breed.s, iv: clamp(m.breed.iv | 0, 1, 5), sh: m.breed.sh ? 1 : 0, at: m.breed.at };
    if (!M2.team.length && M2.box.length) M2.team.push(M2.box.shift());
    if (M2.started && !M2.team.length) M2.started = 0;
  }
}
try { const sv = local.get('save'); if (sv) applyMon(sv.mon); } catch (e) {}

// ---------- Kreaturen-Fenster im Menü ----------
let monView = 'team', monSel = null, dexSel = null;
TABS.splice(1, 0, ['mon', 'Kreaturen']);
const _renderSheetMon = renderSheet;
renderSheet = function () {
  if (sheet !== 'mon') return _renderSheetMon.apply(this, arguments);
  const box = $('sheet'); box.hidden = false; box.innerHTML = '';
  const p = el('div', 'panel'), head = el('div', 'panel-head'), tabs = el('div', 'tabs'); tabs.setAttribute('role', 'tablist');
  for (const [k, name] of TABS) { const t = el('button', 'tab', name); t.setAttribute('role', 'tab'); t.setAttribute('aria-selected', String(k === sheet)); t.addEventListener('click', () => openSheet(k)); tabs.append(t); }
  const x = el('button', 'close', '✕'); x.setAttribute('aria-label', 'Schließen'); x.addEventListener('click', closeSheet);
  head.append(tabs, x); const body = el('div', 'panel-body'); renderMonTab(body); p.append(head, body); box.append(p);
  const sl = tabs.querySelector('[aria-selected="true"]'); if (sl) sl.scrollIntoView({ inline: 'center', block: 'nearest' });
};
function renderMonTab(body) {
  if (!me.mon.started) { body.append(el('h3', null, 'Kreaturen'), el('p', null, 'Auf der ganzen Insel leben wilde Kreaturen. Sprich mit Bändigerin Wenna im Dorf (rechts vom Brunnen, mit dem gelben Ausrufezeichen), um deinen ersten Gefährten zu bekommen.')); return; }
  const sub = el('div', 'mon-sub');
  for (const [k, n] of [['team', `Team ${me.mon.team.length}/6`], ['box', `Box ${me.mon.box.length}`], ['dex', `Kreaturenbuch ${caughtCount()}/${SPECIES.length}`]]) { const b = el('button', 'btn small' + (monView === k ? ' gold' : ''), n); b.addEventListener('click', () => { monView = k; monSel = null; dexSel = null; renderSheet(); }); sub.append(b); }
  const bd = el('span', 'mon-badges'); ARENAS.forEach(a => { const s = el('span', hasBadge(a) ? 'on' : '', a.i === 3 ? '♛' : '◆'); s.title = a.badge; bd.append(s); });
  sub.append(bd, el('small', 'muted', ` Kristalle ${me.mon.cr.b} · Große ${me.mon.cr.g} · Meister ${me.mon.cr.m} · Tränke ${me.mon.it.heal}`));
  body.append(sub);
  if (monView === 'dex') return renderDex(body);
  const list = monView === 'team' ? me.mon.team : me.mon.box;
  const cols = el('div', 'cols'), left = el('div'), right = el('div');
  const grid = el('div', 'mon-grid');
  if (!list.length) left.append(el('p', 'muted', monView === 'box' ? 'Deine Box ist leer. Neue Kreaturen landen hier, wenn dein Team voll ist.' : 'Kein Team.'));
  for (const c of list) { const b = monCard(c, true); if (c.u === me.mon.follow) b.classList.add('follow'); if (monSel === c.u) b.classList.add('sel'); b.addEventListener('click', () => { monSel = c.u; renderSheet(); }); grid.append(b); }
  left.append(grid);
  const c = monByU(monSel) || list[0];
  if (c) renderMonDetail(right, c);
  cols.append(left, right); body.append(cols);
}
function renderMonDetail(box, c) {
  const s = SP[c.s], st = monStats(c), d = el('div', 'detail mon-detail');
  const top = el('div', 'mon-dtop'); top.append(monCanvas(c.s, c.sh, 4));
  const tx = el('div'); tx.append(el('div', 'nmx', `${monName(c)}${c.sh ? ' ✦ schimmernd' : ''}`), el('div', null, `Nr. ${s.no} · Stufe ${c.lv}`), elemChip(s.el), el('div', 'muted', `Talent ${stars(c.iv)}`));
  top.append(tx); d.append(top);
  const hb = progressBar(c.hp / st.hp); hb.classList.add('hp'); d.append(el('small', null, `Leben ${c.hp} / ${st.hp}`), hb);
  if (c.lv < 100) { d.append(el('small', null, `Erfahrung ${Math.floor(c.xp)} / ${monXpNeed(c.lv)}`), progressBar(c.xp / monXpNeed(c.lv))); }
  d.append(el('div', 'mon-stats', `Angriff ${st.atk} · Abwehr ${st.def} · Tempo ${st.spd}`));
  const mv = el('div', 'mon-moves'); for (const m of c.mv) { const M2 = MOVES[m], b = el('span', 'mon-move', `${M2.n}${M2.p ? ' · ' + M2.p : ''}`); const col = M2.el === 'neutral' ? '#8a8070' : ELEM[M2.el].col; b.style.borderColor = col; mv.append(b); } d.append(mv);
  if (s.evo) d.append(el('small', 'muted', `Entwickelt sich ab Stufe ${s.evo[1]} zu ${me.mon.seen[s.evo[0]] ? SP[s.evo[0]].n : '???'}.`));
  const row = el('div', 'row'), inTeam = me.mon.team.includes(c);
  if (inTeam) {
    const f = el('button', 'btn small' + (me.mon.follow === c.u ? ' gold' : ''), me.mon.follow === c.u ? '★ Begleiter' : 'Als Begleiter'); f.addEventListener('click', () => { me.mon.follow = me.mon.follow === c.u ? 0 : c.u; me.mon.work = me.mon.work.filter(u => u !== me.mon.follow); renderSheet(); dirty(); });
    const up = el('button', 'btn small', 'An die Spitze'); up.disabled = me.mon.team[0] === c; up.addEventListener('click', () => { const t = me.mon.team; t.splice(t.indexOf(c), 1); t.unshift(c); renderSheet(); dirty(); });
    const bx = el('button', 'btn small', 'In die Box'); bx.disabled = me.mon.team.length <= 1; bx.addEventListener('click', () => { const t = me.mon.team; if (t.length <= 1) return; t.splice(t.indexOf(c), 1); me.mon.box.unshift(c); if (me.mon.follow === c.u) me.mon.follow = 0; monSel = null; renderSheet(); dirty(); });
    row.append(f, up, bx);
  } else {
    const tm = el('button', 'btn small gold', 'Ins Team'); tm.disabled = me.mon.team.length >= MON_MAX_TEAM; tm.addEventListener('click', () => { if (me.mon.team.length >= MON_MAX_TEAM) return; me.mon.box.splice(me.mon.box.indexOf(c), 1); me.mon.team.push(c); renderSheet(); dirty(); });
    const rel = el('button', 'btn small', 'Freilassen · +' + (10 + c.lv * 3) + ' Gold'); rel.addEventListener('click', () => { if (rel.dataset.ok !== '1') { rel.dataset.ok = '1'; rel.textContent = 'Wirklich freilassen?'; return; } me.mon.box.splice(me.mon.box.indexOf(c), 1); me.gold += 10 + c.lv * 3; me.mon.work = me.mon.work.filter(u => u !== c.u); monSel = null; toast(`${monName(c)} kehrt in die Wildnis zurück. Mach’s gut!`); renderSheet(); dirty(); });
    row.append(tm, rel);
  }
  const ren = el('button', 'btn small', 'Umbenennen'); ren.addEventListener('click', () => { const inp = el('input'); inp.maxLength = 14; inp.value = monName(c); const ok = el('button', 'btn small gold', 'OK'); ok.addEventListener('click', () => { const v = inp.value.trim(); c.nk = v && v !== s.n ? v.slice(0, 14) : undefined; if (!c.nk) delete c.nk; renderSheet(); dirty(); }); row.replaceWith(inp, ok); inp.focus(); });
  row.append(ren); d.append(row);
  if (me.mon.work.includes(c.u)) d.append(el('small', 'muted', 'Arbeitet gerade auf Wennas Hof.'));
  box.append(d);
}
const DEX_MS = [[3, 'Bannkristalle ×10', () => me.mon.cr.b += 10], [6, 'Große Bannkristalle ×5', () => me.mon.cr.g += 5], [10, '1000 Gold + Lockduft ×2', () => { me.gold += 1000; me.mon.it.lure += 2; }], [15, 'Meisterkristall', () => me.mon.cr.m++], [20, 'Wunderbonbon ×3', () => me.mon.it.candy += 3], [25, '3000 Gold + Meisterkristall', () => { me.gold += 3000; me.mon.cr.m++; }], [30, 'Wunderbonbon ×5 + Große ×10', () => { me.mon.it.candy += 5; me.mon.cr.g += 10; }], [35, 'Meisterkristall ×2', () => me.mon.cr.m += 2], [SPECIES.length, '10000 Gold – Meister aller Kreaturen', () => me.gold += 10000]];
function renderDex(body) {
  const n = caughtCount(), nx = DEX_MS[me.mon.ms];
  const top = el('div', 'mon-ms');
  if (nx) { top.append(el('b', null, `Nächste Belohnung bei ${nx[0]} gefangenen Arten: ${nx[1]}`), progressBar(n / nx[0])); if (n >= nx[0]) { const b = el('button', 'btn gold', 'Belohnung abholen'); b.addEventListener('click', () => { nx[2](); me.mon.ms++; sfx.ach(); toast(`Kreaturenbuch-Belohnung: ${nx[1]}!`); renderSheet(); dirty(); }); top.append(b); } }
  else top.append(el('b', null, 'Du hast alle Belohnungen des Kreaturenbuchs abgeholt!'));
  const fe = SP[featured()]; top.append(el('small', 'muted', `Kreatur des Tages: ${me.mon.seen[fe.id] ? fe.n : '???'} (${ZONE_NAMES[fe.bio[0]] || 'am Wasser'}) – heute fünfmal so häufig. ${me.mon.fd === today() ? 'Bonus schon abgeholt.' : 'Fang eine für 300 Gold und 3 Kristalle!'}`));
  body.append(top);
  const cols = el('div', 'cols'), left = el('div', 'mon-dex'), right = el('div');
  for (const s of SPECIES) {
    const seen = me.mon.seen[s.id], got = me.mon.caught[s.id], b = el('button', 'dex-cell' + (got ? ' got' : '') + (dexSel === s.id ? ' sel' : ''));
    b.append(el('small', null, String(s.no).padStart(2, '0')), seen || got ? monCanvas(s.id, 0, 1.5, !got) : el('span', 'q', '?'));
    b.addEventListener('click', () => { dexSel = s.id; renderSheet(); }); left.append(b);
  }
  const s = SP[dexSel || SPECIES[0].id], seen = me.mon.seen[s.id], got = me.mon.caught[s.id], d = el('div', 'detail');
  if (!seen) d.append(el('div', 'nmx', `Nr. ${s.no} · ???`), el('p', 'muted', s.leg ? `Legendär. ${s.leg.hint}` : 'Diese Kreatur hast du noch nicht gesehen.'));
  else {
    d.append(monCanvas(s.id, 0, 4, !got), el('div', 'nmx', `Nr. ${s.no} · ${s.n}`), elemChip(s.el), el('p', null, s.d));
    const where = s.bio ? s.bio.map(b => b === 9 ? 'am Wasser' : ZONE_NAMES[b]).join(', ') + (s.tod === 'night' ? ' (nachts)' : s.tod === 'day' ? ' (tagsüber)' : '') : s.leg ? s.leg.hint : s.pre ? `Entwicklung von ${me.mon.seen[s.pre] ? SP[s.pre].n : '???'}` : '';
    if (where) d.append(el('small', 'muted', 'Vorkommen: ' + where));
    d.append(el('small', null, got ? '◆ Gefangen' : 'Gesehen, noch nicht gefangen'));
    const strong = STRONG[s.el].map(e => ELEM[e].name).join(', '); d.append(el('small', 'muted', `Stark gegen: ${strong}`));
  }
  right.append(d); cols.append(left, right); body.append(cols);
}

// ---------- HUD-Knopf ----------
(function () {
  const ref = document.getElementById('bMenu'); if (!ref) return;
  const b = document.createElement('button'); b.className = 'ibtn'; b.id = 'bMon'; b.setAttribute('aria-label', 'Kreaturen');
  const cv = document.createElement('canvas'); cv.width = 34; cv.height = 34; cv.style.width = '30px'; cv.style.height = '30px'; cv.style.imageRendering = 'pixelated'; b.append(cv);
  const dot = document.createElement('span'); dot.className = 'dot'; dot.hidden = true; b.append(dot);
  ref.parentNode.insertBefore(b, ref);
  b.addEventListener('click', () => openSheet('mon'));
  let lastKey = '';
  setInterval(() => {
    const c = me.mon && (monFollow() || me.mon.team[0]); const key = c ? c.s + c.sh : 'none';
    dot.hidden = !(me.mon && ((!me.mon.started) || (DEX_MS[me.mon.ms] && caughtCount() >= DEX_MS[me.mon.ms][0])));
    if (key === lastKey) return; lastKey = key;
    const g = cv.getContext('2d'); g.clearRect(0, 0, 34, 34); g.imageSmoothingEnabled = false;
    const s = MS.get(c ? c.s : 'knospling', c ? c.sh : 0); const k = Math.min(2, 32 / Math.max(s.c.width, s.c.height));
    if (!c) g.globalAlpha = .45; g.drawImage(s.c, (34 - s.c.width * k) / 2, 34 - s.c.height * k - 1, s.c.width * k, s.c.height * k); g.globalAlpha = 1;
  }, 700);
})();

// ---------- Erfolge ----------
if (typeof ACH !== 'undefined') ACH.push(
  { id: 'm1', name: 'Gefährte', desc: 'Bekomme deine erste Kreatur.', ok: () => me.mon.started, gold: 50 },
  { id: 'm5', name: 'Sammler', desc: 'Fange 5 verschiedene Arten.', ok: () => caughtCount() >= 5, gold: 200 },
  { id: 'm15', name: 'Forscher', desc: 'Fange 15 verschiedene Arten.', ok: () => caughtCount() >= 15, gold: 800 },
  { id: 'm30', name: 'Kreaturenkenner', desc: 'Fange 30 verschiedene Arten.', ok: () => caughtCount() >= 30, gold: 2500 },
  { id: 'mevo', name: 'Verwandlung', desc: 'Lass eine Kreatur sich entwickeln.', ok: () => me.mon.evoN >= 1, gold: 150 },
  { id: 'mb1', name: 'Erstes Abzeichen', desc: 'Besiege Arenaleiterin Juna.', ok: () => !!(me.mon.badges & 1), gold: 300 },
  { id: 'mb3', name: 'Drei Abzeichen', desc: 'Sammle alle drei Arena-Abzeichen.', ok: () => (me.mon.badges & 7) === 7, gold: 1200 },
  { id: 'mch', name: 'Champion', desc: 'Besiege Champion Orin.', ok: () => !!(me.mon.badges & 8), gold: 3000 },
  { id: 'msh', name: 'Funkelnd', desc: 'Fange eine schimmernde Kreatur.', ok: () => me.mon.shinyN >= 1, gold: 1000 },
  { id: 'mleg', name: 'Legende', desc: 'Fange eine legendäre Kreatur.', ok: () => SPECIES.some(s => s.leg && me.mon.caught[s.id]), gold: 3000 },
  { id: 'mw50', name: 'Kampferprobt', desc: 'Gewinne 50 Kreaturenkämpfe.', ok: () => me.mon.wins >= 50, gold: 600 },
);
// Hinweis für bestehende Spielstände
setTimeout(() => { if (me.mon && !me.mon.started && scene === 'world') { addSys('Neu: Kreaturen! Bändigerin Wenna im Dorf hat einen Gefährten für dich.'); } }, 9000);

// ---------- Kreatur des Tages ----------
function featured() { const base = SPECIES.filter(s => s.bio && !s.leg && !s.pre); let h = 0; for (const ch of today()) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return base[h % base.length].id; }
function featuredCaught(c) {
  if (c.s !== featured() || me.mon.fd === today()) return null;
  me.mon.fd = today(); me.gold += 300; me.mon.cr.b += 3; return 'Kreatur des Tages gefangen! +300 Gold, +3 Bannkristalle';
}
// ---------- Tagesaufträge mit Kreaturen ----------
const _dqEnsureMon = dqEnsure;
dqEnsure = function () {
  const r = _dqEnsureMon.apply(this, arguments);
  if (me.mon && me.mon.started && me.dq && !me.dq.list.some(q => q.k === 'mcatch' || q.k === 'mwin')) me.dq.list.push(pick([{ k: 'mcatch', n: 3, c: 0, text: 'Fange 3 Kreaturen' }, { k: 'mwin', n: 5, c: 0, text: 'Gewinne 5 Kreaturenkämpfe' }]));
  return r;
};
// ---------- Turm der Bändiger (endlos) ----------
addNpc({ id: 'turm', name: 'Turmwächter Bastian', x: CX - 1.5, y: CY + 7.4, kind: 'tower', pet: 'bergkoloss', look: { col: '#5a5a7a', hair: '#9a9a9a', beard: true, face: 1 }, lines: ['Der Turm der Bändiger hat kein Ende.'] });
const _interactablesMon2 = interactables;
interactables = function () { const out = _interactablesMon2.apply(this, arguments); for (const it of out) if (it.kind === 'tower') it.label = `Turm der Bändiger · Etage ${me.mon.tower + 1}`; return out; };
const _doInteractMon2 = doInteract;
doInteract = function (it) { if (it && it.kind === 'tower' && !me.dead) return towerTalk(); return _doInteractMon2.apply(this, arguments); };
const _drawNpcMon2 = drawNpc;
drawNpc = function (n, X, Y, z, now) {
  if (n.kind === 'tower') { return _drawNpcMon2.call(this, Object.assign({}, n, { kind: 'trainer', trainer: { id: '_' } }), X, Y, z, now); }
  return _drawNpcMon2.apply(this, arguments);
};
function towerTalk() {
  if (!needTeam()) return;
  if (!(me.mon.badges & 1)) { toast('Bastian: „Der Turm ist nur für Bändiger mit mindestens einem Arena-Abzeichen. Versuch es bei Juna.“'); return; }
  const fl = me.mon.tower + 1, lv = Math.round(8 + fl * 2.2), pool = SPECIES.filter(s => !s.leg && s.b.reduce((a, v) => a + v, 0) < 260 + fl * 8);
  const team = []; for (let i = 0; i < Math.min(6, 2 + Math.floor(fl / 4)); i++) { const sp = pick(pool); let id = sp.id, cur = SP[id]; while (cur.evo && lv >= cur.evo[1]) { id = cur.evo[0]; cur = SP[id]; } team.push(newMon(id, lv + rint(-1, 1), { iv: clamp(2 + Math.floor(fl / 6), 2, 5) })); }
  dialog('Turmwächter Bastian', [fl === 1 ? 'Willkommen im Turm der Bändiger! Jede Etage ist ein Kampf gegen ein Team, das stärker wird. Verlierst du, fängst du wieder unten an. Zwischen den Etagen darfst du bei Wenna heilen.' : `Etage ${fl}. Dein Rekord: Etage ${me.mon.towerBest}. Bereit?`], () =>
    mbStart({ kind: 'trainer', arena: true, name: `Turmgegner (Etage ${fl})`, foes: team, onEnd: res => {
      if (res === 'won') {
        me.mon.tower = fl; me.mon.towerBest = Math.max(me.mon.towerBest, fl); const g = 100 + fl * 40; me.gold += g; me.mon.cr.b++; let extra = '';
        if (fl % 5 === 0) { me.mon.cr.g += 3; me.mon.it.candy++; extra = ', 3 Große Bannkristalle, Wunderbonbon'; }
        if (fl % 10 === 0) { me.mon.cr.m++; extra += ', Meisterkristall'; }
        toast(`Etage ${fl} geschafft! +${g} Gold, +1 Bannkristall${extra}`); sfx.ach();
      } else if (res === 'lost') { addSys(`Turm der Bändiger: Du bist auf Etage ${fl} gescheitert. Rekord: ${me.mon.towerBest}.`); me.mon.tower = 0; }
      dirty();
    } }));
}
// ---------- Welt-Chat über Kreaturen ----------
if (typeof BOT_CHAT !== 'undefined') BOT_CHAT.push('Hab grad ein schimmerndes {mon} gefangen!!!', 'Wer tauscht {mon}?', 'Juna ist echt hart, ihr Dornhase haut rein', 'Nachts gibts Glimmwürmer im Grünland, sieht so schön aus', 'Mein {mon} hat sich endlich entwickelt', 'Wo finde ich {mon}?', 'Turm der Bändiger Etage 12 geschafft', 'Tipp: Glut ist stark gegen Flora und Frost', 'Hat schon wer Solgarion gesehen?', 'Kreaturenbuch bei 20/44, wer bietet mehr', 'Wenna hat mir ein Ei gegeben 🥚'.replace(' 🥚', ''));
if (typeof botFill === 'function') { const _botFillMon = botFill; botFill = function (t) { return _botFillMon(t).replace('{mon}', pick(SPECIES.filter(s => !s.leg)).n); }; }
if (typeof BOT_REPLIES !== 'undefined') BOT_REPLIES.push([/kreatur|fangen|kristall|wenna|arena|juna/i, ['Wenna im Dorf gibt dir deine erste Kreatur', 'Erst schwächen, dann Kristall werfen!', 'Große Bannkristalle lohnen sich ab Stufe 8', 'Juna ist die erste Arena, im Dorf links vom Brunnen']]);
