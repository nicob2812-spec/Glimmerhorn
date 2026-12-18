'use strict';
// ================= Zauberbuch: 11 neue Zauber, frei belegbare Plätze, Ultimate je Klasse, neue Effekte =================

// ---------- Alle Zauber ----------
const ALLSP = SPELLS.slice();
ALLSP.push(
  { id: 'blitz', name: 'Kettenblitz', lvl: 10, mp: 24, cd: 7000, desc: 'Ein Blitz trifft das nächste Ziel mit 150 % und springt auf bis zu vier weitere Gegner über.' },
  { id: 'schild', name: 'Schutzschild', lvl: 12, mp: 26, cd: 18000, desc: 'Eine Lichtkugel fängt 8 Sekunden lang Schaden in Höhe von 35 % deines Lebens ab.' },
  { id: 'meteor', name: 'Meteor', lvl: 14, mp: 40, cd: 16000, desc: 'Ruft einen Meteor auf dein Ziel. Nach kurzer Zeit schlägt er mit 320 % in weitem Umkreis ein.' },
  { id: 'schritt', name: 'Schattenschritt', lvl: 16, mp: 18, cd: 9000, desc: 'Du springst durch die Schatten hinter dein Ziel. Dein nächster Treffer ist kritisch.' },
  { id: 'gift', name: 'Giftwolke', lvl: 18, mp: 30, cd: 14000, desc: 'Eine Wolke hängt 6 Sekunden über dem Ziel und zersetzt alles darin, immer wieder mit 45 %.' },
  { id: 'rausch', name: 'Kampfrausch', lvl: 20, mp: 30, cd: 30000, desc: '10 Sekunden lang +35 % Angriff und +20 % Lauftempo.' },
  { id: 'raub', name: 'Lebensraub', lvl: 22, mp: 28, cd: 12000, desc: 'Entzieht bis zu drei Gegnern Lebenskraft (140 %) und heilt dich für jeden um 8 % deines Lebens.' },
  { id: 'sterne', name: 'Sternenregen', lvl: 26, mp: 55, cd: 28000, desc: 'Drei Sekunden lang fallen Sterne rund um dich vom Himmel. Jeder Einschlag trifft mit 130 %.' },
  { id: 'erd', name: 'Erdstoß', lvl: 8, mp: 20, cd: 9000, cls: 'krieger', desc: 'Nur Krieger: Du rammst die Waffe in den Boden. 200 % im Umkreis, Gegner sind kurz betäubt.' },
  { id: 'nova', name: 'Arkane Nova', lvl: 8, mp: 34, cd: 10000, cls: 'magier', desc: 'Nur Magier: Eine Welle reiner Magie trifft alles um dich mit 260 % und gibt dir pro Treffer Mana zurück.' },
  { id: 'hagel', name: 'Pfeilhagel', lvl: 8, mp: 22, cd: 9000, cls: 'jaeger', desc: 'Nur Waldläufer: Acht Pfeile jagen in Blickrichtung los, jeder trifft mit 120 %.' },
);
const SP_BY = {}; ALLSP.forEach(s => { SP_BY[s.id] = s; });
const spUsable = sp => ST.lvl >= sp.lvl && (!sp.cls || sp.cls === me.cls);
function applyBook() {
  const want = (me.v19.book && me.v19.book.length === 4 && me.v19.book.every(id => SP_BY[id]) && new Set(me.v19.book).size === 4) ? me.v19.book : ['fire', 'whirl', 'heal', 'frost'];
  me.v19.book = want.slice();
  for (let i = 0; i < 4; i++) SPELLS[i] = SP_BY[want[i]];
  try { refreshSkillButtons(); } catch (e) {}
}
window.spellCdMul = () => (me.cls === 'magier' ? .9 : 1);

// ---------- Effekte (eigene Liste, vorgerenderte Lichtkreise statt Verläufen pro Bild) ----------
const FX2 = [];
const fx2 = (k, o) => { o.k = k; o.t = performance.now(); FX2.push(o); return o; };
const FXD = { bolt: 260, ring: 520, nova: 480, meteor: 1100, cloud: 6000, beam: 380, star: 420, arrow: 200, crack: 4200, slam: 600, flash: 380, mark: 900 };
let shieldHp = 0, shieldUntil = 0, rauschUntil = 0, critNext = 0, ultLock = 0;
const _drawEffects2 = drawEffects;
drawEffects = function (now, cam) {
  const s = cam.s, z = cam.zoom;
  // Bodeneffekte zuerst
  for (const e of FX2) if (e.k === 'crack') { const a = 1 - (now - e.t) / FXD.crack; if (a <= 0) continue; if (TP.on) TP.at(e.y, null, e.x); const X = e.x * s - cam.cx, Y = e.y * s - cam.cy; ctx.fillStyle = `rgba(20,10,6,${.42 * a})`; ctx.beginPath(); ctx.ellipse(X, Y, e.r * s * .8, e.r * s * .46, 0, 0, 6.29); ctx.fill(); ctx.fillStyle = `rgba(255,120,40,${.35 * a * a})`; ctx.beginPath(); ctx.ellipse(X, Y, e.r * s * .45, e.r * s * .24, 0, 0, 6.29); ctx.fill(); }
  const r = _drawEffects2.apply(this, arguments);
  for (let i = FX2.length - 1; i >= 0; i--) {
    const e = FX2[i], dur = e.dur || FXD[e.k] || 500, age = (now - e.t) / dur;
    if (age > 1) { FX2.splice(i, 1); continue; }
    if (age < 0) continue;
    if (TP.on) { if (e.k === 'flash') TP.screen(); else TP.at(e.y, null, e.x); }
    const X = e.x * s - cam.cx, Y = e.y * s - cam.cy;
    if (e.k === 'bolt') {
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const [w, col] of [[7 * z, `rgba(120,180,255,${.35 * (1 - age)})`], [3 * z, `rgba(200,230,255,${.9 * (1 - age)})`], [1.2 * z, `rgba(255,255,255,${1 - age})`]]) {
        ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
        e.pts.forEach((p, k) => { const px = p[0] * s - cam.cx, py = p[1] * s - cam.cy; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }); ctx.stroke();
      }
      ctx.restore();
    } else if (e.k === 'ring' || e.k === 'nova' || e.k === 'slam') {
      const R = (e.r || 3) * s * (e.k === 'slam' ? Math.min(1, age * 2.2) : (1 - Math.pow(1 - age, 2.4))), col = e.col || '255,255,255';
      if (e.k !== 'ring') { ctx.save(); ctx.globalAlpha = .85 * (1 - age * age); ctx.drawImage(glowSprite(col, .6), X - R, Y - R * .6, R * 2, R * 1.2); ctx.restore(); }
      ctx.strokeStyle = `rgba(${col},${1 - age})`; ctx.lineWidth = (e.k === 'slam' ? 7 : 4.5) * z * (1 - age * .6); ctx.beginPath(); ctx.ellipse(X, Y, R, R * .58, 0, 0, 6.29); ctx.stroke();
      if (e.k === 'slam') { ctx.fillStyle = `rgba(${col},${1 - age})`; for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283 + e.x, rr = R * (.55 + (k % 3) * .2); ctx.fillRect(X + Math.cos(a) * rr - 3 * z, Y + Math.sin(a) * rr * .58 - (10 + (k % 4) * 6) * z * Math.sin(age * Math.PI), 5 * z, 5 * z); } }
    } else if (e.k === 'meteor') {
      const k = age * age, mx = X + (1 - k) * 120 * z, my = Y - (1 - k) * 380 * z;
      ctx.save(); ctx.globalAlpha = .25 + .3 * age; ctx.fillStyle = 'rgba(255,80,30,.5)'; ctx.beginPath(); ctx.ellipse(X, Y, e.r * s * age, e.r * s * .58 * age, 0, 0, 6.29); ctx.fill(); ctx.restore();
      ctx.strokeStyle = 'rgba(255,120,60,.9)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(X, Y, e.r * s, e.r * s * .58, 0, 0, 6.29); ctx.stroke();
      for (let q = 0; q < 6; q++) { ctx.globalAlpha = .5 - q * .08; ctx.drawImage(glowSprite('255,150,50', .5), mx + q * 9 * z - 22 * z, my - q * 28 * z - 22 * z, 44 * z, 44 * z); }
      ctx.globalAlpha = 1; ctx.drawImage(glowSprite('255,240,190', .8), mx - 26 * z, my - 26 * z, 52 * z, 52 * z); circ(ctx, mx, my, 9 * z, '#5a2a18'); circ(ctx, mx - 2 * z, my - 2 * z, 5 * z, '#ff9a4a');
    } else if (e.k === 'cloud') {
      const a = Math.min(1, age * 8) * Math.min(1, (1 - age) * 5);
      for (let q = 0; q < 9; q++) { const ang = q * 2.4 + now / 900 * (q % 2 ? 1 : -1), rr = e.r * s * (.25 + (q % 3) * .22); ctx.globalAlpha = .6 * a; ctx.drawImage(glowSprite(q % 2 ? '130,230,70' : '70,170,50', .7), X + Math.cos(ang) * rr - 34 * z, Y + Math.sin(ang) * rr * .55 - 34 * z - 6 * z, 68 * z, 60 * z); }
      ctx.globalAlpha = 1; ctx.strokeStyle = `rgba(150,240,90,${.5 * a})`; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.ellipse(X, Y, e.r * s, e.r * s * .58, 0, 0, 6.29); ctx.stroke(); ctx.setLineDash([]);
    } else if (e.k === 'beam') {
      const X2 = e.x2 * s - cam.cx, Y2 = e.y2 * s - cam.cy; ctx.save(); ctx.lineCap = 'round';
      for (const [w, col] of [[9 * z, `rgba(200,40,90,${.35 * (1 - age)})`], [4 * z, `rgba(255,90,140,${.9 * (1 - age)})`], [1.5 * z, `rgba(255,230,240,${1 - age})`]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(X, Y); ctx.quadraticCurveTo((X + X2) / 2, Math.min(Y, Y2) - 30 * z, X2, Y2); ctx.stroke(); }
      const q = age; circ(ctx, X + (X2 - X) * q, Y + (Y2 - Y) * q - Math.sin(q * Math.PI) * 15 * z, 4 * z, `rgba(255,200,220,${1 - age})`); ctx.restore();
    } else if (e.k === 'star') {
      const k = age * age, sx = X + (1 - k) * 60 * z, sy = Y - (1 - k) * 300 * z;
      ctx.strokeStyle = `rgba(255,240,170,${.8})`; ctx.lineWidth = 3 * z; ctx.beginPath(); ctx.moveTo(sx + 14 * z, sy - 70 * z); ctx.lineTo(sx, sy); ctx.stroke();
      ctx.drawImage(glowSprite('255,235,150', .7), sx - 34 * z, sy - 34 * z, 68 * z, 68 * z); ctx.fillStyle = '#ffffff'; ctx.fillRect(sx - 3 * z, sy - 3 * z, 6 * z, 6 * z);
    } else if (e.k === 'arrow') {
      const X2 = e.x2 * s - cam.cx, Y2 = e.y2 * s - cam.cy, ax = X + (X2 - X) * age, ay = Y + (Y2 - Y) * age, d = Math.hypot(X2 - X, Y2 - Y) || 1, ux = (X2 - X) / d, uy = (Y2 - Y) / d;
      ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 2 * z; ctx.beginPath(); ctx.moveTo(ax - ux * 40 * z, ay - uy * 40 * z); ctx.lineTo(ax, ay); ctx.stroke();
      ctx.strokeStyle = '#e8d8a8'; ctx.lineWidth = 2.5 * z; ctx.beginPath(); ctx.moveTo(ax - ux * 14 * z, ay - uy * 14 * z); ctx.lineTo(ax, ay); ctx.stroke(); ctx.fillStyle = '#c8ced6'; ctx.fillRect(ax - 2 * z, ay - 2 * z, 4 * z, 4 * z);
    } else if (e.k === 'flash') { ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = `rgba(${e.col || '255,255,255'},${(e.a || .5) * (1 - age)})`; ctx.fillRect(0, 0, vw, vh); ctx.restore(); }
    else if (e.k === 'mark') { ctx.strokeStyle = `rgba(190,120,255,${1 - age})`; ctx.lineWidth = 3 * z; for (let q = 0; q < 3; q++) { ctx.beginPath(); ctx.moveTo(X - 14 * z + q * 10 * z, Y - 34 * z + age * 20 * z); ctx.lineTo(X - 4 * z + q * 10 * z, Y - 4 * z + age * 20 * z); ctx.stroke(); } }
  }
  ctx.globalAlpha = 1;
  // Dauereffekte am Ritter
  if (scene && !me.dead) {
    const X = me.x * s - cam.cx, Y = me.y * s - cam.cy;
    if (now < shieldUntil && shieldHp > 0) { const p = .75 + .12 * Math.sin(now / 160); ctx.save(); ctx.globalAlpha = .34; ctx.drawImage(glowSprite('140,220,255', .75), X - 26 * z * p, Y - 46 * z * p + 6 * z, 52 * z * p, 60 * z * p); ctx.globalAlpha = 1; ctx.strokeStyle = 'rgba(200,240,255,.85)'; ctx.lineWidth = 2 * z; ctx.beginPath(); ctx.ellipse(X, Y - 15 * z, 19 * z * p, 25 * z * p, 0, 0, 6.29); ctx.stroke(); ctx.restore(); }
    if (now < rauschUntil) { ctx.save(); ctx.globalAlpha = .3 + .12 * Math.sin(now / 90); ctx.drawImage(glowSprite('255,70,40', .6), X - 24 * z, Y - 44 * z, 48 * z, 56 * z); ctx.restore(); if (Math.random() < .3) parts.push({ k: 'ember', x: me.x + rnd(-.3, .3), y: me.y - rnd(.2, .9), vx: rnd(-.2, .2), vy: rnd(-1.2, -.5), t0: now, life: .5, seed: Math.random(), glow: .4 }); }
    if (critNext > now) { ctx.strokeStyle = `rgba(190,120,255,${.6 + .3 * Math.sin(now / 80)})`; ctx.lineWidth = 2 * z; ctx.beginPath(); ctx.ellipse(X, Y, 14 * z, 7 * z, 0, 0, 6.29); ctx.stroke(); }
    if (ULT.c >= 100) { ctx.save(); ctx.globalAlpha = .22 + .1 * Math.sin(now / 140); ctx.drawImage(glowSprite('255,215,90', .5), X - 22 * z, Y - 10 * z, 44 * z, 20 * z); ctx.restore(); }
  }
  return r;
};

// ---------- Treffer-Helfer: trifft Monster und wilde Kreaturen ----------
function foesIn(x, y, r) {
  const out = [];
  for (const m of [...viewMonsters()]) if (!m.dead && Math.hypot(m.x - x, m.y - y) < r) out.push({ x: m.x, y: m.y, m });
  if (typeof WILD !== 'undefined') for (const w of WILD.slice()) if (w.c && !w.catching && !w.owner && Math.hypot(w.x - x, w.y - y) < r) out.push({ x: w.x, y: w.y, w });
  return out;
}
function hitFoe(f, mult, opts = {}) {
  opts.spell = true;
  if (f.m) { if (f.m.dead) return false; dealDamage(f.m, mult, opts); if (opts.stun) f.m.frozenUntil = Math.max(f.m.frozenUntil || 0, performance.now() + opts.stun); }
  else if (f.w && typeof knightHit === 'function') { knightHit(f.w, mult, opts); if (opts.stun || opts.freeze) f.w.frozen = performance.now() + (opts.stun || 3000); }
  return true;
}
function hitArea(x, y, r, mult, opts) { let n = 0; for (const f of foesIn(x, y, r)) if (hitFoe(f, mult, Object.assign({}, opts))) n++; return n; }
function aimPoint(range) {
  const tg = (target != null && findMon(target)) || nearestMonster(range) || (typeof nearWild === 'function' ? nearWild(range) : null);
  if (tg) return { x: tg.x, y: tg.y, tg };
  return { x: me.x + FACE[me.dir][0] * 4, y: me.y + FACE[me.dir][1] * 4, tg: null };
}
const jag = (x0, y0, x1, y1) => { const pts = [[x0, y0]], n = 5; for (let k = 1; k < n; k++) pts.push([x0 + (x1 - x0) * k / n + rnd(-.3, .3), y0 + (y1 - y0) * k / n + rnd(-.3, .3)]); pts.push([x1, y1]); return pts; };

window.castExtra = function (sp, now) {
  me.swing = (me.swing + 1) % 1000; me.swingAt = now;
  if (sp.id === 'blitz') {
    const first = foesIn(me.x, me.y, 8).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y))[0];
    if (!first) { fx2('bolt', { x: me.x, y: me.y, pts: jag(me.x, me.y - .8, me.x + FACE[me.dir][0] * 5, me.y + FACE[me.dir][1] * 5 - .5) }); sfx.crit(); return; }
    let cur = first, px = me.x, py = me.y - .8; const done = new Set(), mults = [1.5, 1.1, .9, .7, .5];
    for (let k = 0; k < 5 && cur; k++) {
      done.add(cur.m || cur.w); fx2('bolt', { x: px, y: py, pts: jag(px, py, cur.x, cur.y - .5), dur: 260 + k * 40 }); fx2('nova', { x: cur.x, y: cur.y - .3, r: .9, col: '170,210,255', dur: 300 });
      hitFoe(cur, mults[k], { col: '#bfe0ff' }); px = cur.x; py = cur.y - .5;
      cur = foesIn(px, py, 4.2).filter(f => !done.has(f.m || f.w)).sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py))[0];
    }
    fx2('flash', { x: 0, y: 0, col: '200,225,255', a: .22, dur: 160 }); sfx.crit(); sfx.boom(); shake(5, 180);
  } else if (sp.id === 'schild') {
    shieldHp = Math.round(ST.maxHp * .35); shieldUntil = now + 8000; fx2('ring', { x: me.x, y: me.y, r: 1.6, col: '170,230,255' }); sfx.shrine();
    floatText(me.x, me.y - 1.6, 'Schild ' + shieldHp, '#bfeaff', true);
  } else if (sp.id === 'meteor') {
    const a = aimPoint(9); fx2('meteor', { x: a.x, y: a.y, r: 2.8 }); sfx.fire();
    setTimeout(() => { const n2 = performance.now(); hitArea(a.x, a.y, 2.9, 3.2, { col: '#ffb27a' }); fx2('nova', { x: a.x, y: a.y, r: 3.6, col: '255,150,60', dur: 600 }); fx2('crack', { x: a.x, y: a.y, r: 2.8 }); fx2('flash', { x: 0, y: 0, col: '255,200,140', a: .3, dur: 220 }); effects.push({ k: 'boom', x: a.x, y: a.y, t: n2 }); for (let k = 0; k < 18; k++) parts.push({ k: 'ember', x: a.x + rnd(-1.5, 1.5), y: a.y + rnd(-.8, .8), vx: rnd(-2, 2), vy: rnd(-3.5, -1), t0: n2, life: rnd(.5, 1), seed: Math.random(), glow: .5 }); sfx.boom(); shake(11, 420); }, 1080);
  } else if (sp.id === 'schritt') {
    const a = aimPoint(8); effects.push({ k: 'ghost', x: me.x, y: me.y, t: now, dir: me.dir }); fx2('mark', { x: me.x, y: me.y });
    let nx = me.x, ny = me.y;
    if (a.tg) { for (const [dx, dy] of [[-FACE[me.dir][0], -FACE[me.dir][1]], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const tx = a.x + dx * .9, ty = a.y + dy * .9; if (canStand(tx, ty)) { nx = tx; ny = ty; break; } } }
    else { for (let d = 5; d > 0; d -= .5) { const tx = me.x + FACE[me.dir][0] * d, ty = me.y + FACE[me.dir][1] * d; if (canStand(tx, ty)) { nx = tx; ny = ty; break; } } }
    me.x = nx; me.y = ny; path = []; me.invulnUntil = Math.max(me.invulnUntil || 0, now + 450); critNext = now + 5000;
    if (a.tg) { const dx = a.x - me.x, dy = a.y - me.y; me.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 0 : 2); }
    fx2('mark', { x: me.x, y: me.y }); fx2('ring', { x: me.x, y: me.y, r: 1.4, col: '190,120,255', dur: 350 }); sfx.portal();
  } else if (sp.id === 'gift') {
    const a = aimPoint(8), c = fx2('cloud', { x: a.x, y: a.y, r: 2.6 }); sfx.frost();
    let n = 0; const iv = setInterval(() => { if (++n > 10 || scene == null) { clearInterval(iv); return; } hitArea(c.x, c.y, 2.7, .45, { col: '#9ae85a', noCrit: true }); }, 600);
  } else if (sp.id === 'rausch') {
    rauschUntil = now + 10000; fx2('nova', { x: me.x, y: me.y, r: 2.2, col: '255,90,50' }); fx2('flash', { x: 0, y: 0, col: '255,80,40', a: .18 }); sfx.roar(); shake(4, 200);
    floatText(me.x, me.y - 1.6, 'Kampfrausch!', '#ff7a5a', true);
  } else if (sp.id === 'raub') {
    const fs = foesIn(me.x, me.y, 5.5).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)).slice(0, 3);
    for (const f of fs) { fx2('beam', { x: f.x, y: f.y - .5, x2: me.x, y2: me.y - .7 }); hitFoe(f, 1.4, { col: '#ff8ab0' }); }
    if (fs.length) { const h = Math.round(ST.maxHp * .08 * fs.length); me.hp = Math.min(ST.maxHp, me.hp + h); floatText(me.x, me.y - 1.4, '+' + h, '#ff8ab0', true); effects.push({ k: 'heal', x: me.x, y: me.y, t: now }); }
    sfx.heal();
  } else if (sp.id === 'sterne') {
    sfx.shrine(); fx2('ring', { x: me.x, y: me.y, r: 5, col: '255,235,150', dur: 900 });
    const cx = me.x, cy = me.y;
    for (let k = 0; k < 12; k++) setTimeout(() => {
      const fs = foesIn(me.x, me.y, 5.5), f = fs.length && Math.random() < .75 ? pick(fs) : null, a = Math.random() * 6.28, rr = Math.random() * 4.5;
      const x = f ? f.x + rnd(-.4, .4) : me.x + Math.cos(a) * rr, y = f ? f.y + rnd(-.3, .3) : me.y + Math.sin(a) * rr * .7;
      fx2('star', { x, y }); setTimeout(() => { hitArea(x, y, 1.5, 1.3, { col: '#fff0a8' }); fx2('nova', { x, y, r: 1.5, col: '255,235,150', dur: 380 }); sfx.hit(); shake(3, 90); }, 400);
    }, 150 + k * 240);
  } else if (sp.id === 'erd') {
    me.whirlAt = now; const n = hitArea(me.x, me.y, 3.5, 2, { stun: 1500, col: '#e8c890' }); fx2('slam', { x: me.x, y: me.y, r: 3.5, col: '220,180,120' }); fx2('crack', { x: me.x, y: me.y, r: 2.2 }); sfx.boom(); shake(9, 300);
  } else if (sp.id === 'nova') {
    const n = hitArea(me.x, me.y, 3.7, 2.6, { col: '#d0a0ff' }); me.mp = Math.min(ST.maxMp, me.mp + n * 4);
    fx2('nova', { x: me.x, y: me.y, r: 3.8, col: '190,130,255', dur: 560 }); fx2('ring', { x: me.x, y: me.y, r: 4.4, col: '230,200,255', dur: 700 }); fx2('flash', { x: 0, y: 0, col: '200,150,255', a: .2 }); sfx.frost(); sfx.boom(); shake(6, 220);
  } else if (sp.id === 'hagel') {
    const a = aimPoint(8), bx = a.tg ? a.x - me.x : FACE[me.dir][0], by = a.tg ? a.y - me.y : FACE[me.dir][1], base = Math.atan2(by, bx);
    const fs = foesIn(me.x, me.y, 8).filter(f => { let d = Math.atan2(f.y - me.y, f.x - me.x) - base; d = Math.atan2(Math.sin(d), Math.cos(d)); return Math.abs(d) < .7; });
    for (let k = 0; k < 8; k++) setTimeout(() => {
      const f = fs.length ? fs[k % fs.length] : null, ang = base + (k - 3.5) * .11, x2 = f ? f.x : me.x + Math.cos(ang) * 7, y2 = f ? f.y - .4 : me.y + Math.sin(ang) * 7;
      fx2('arrow', { x: me.x, y: me.y - .6, x2, y2 }); if (f) setTimeout(() => hitFoe(f, 1.2, {}), 180); sfx.hit();
    }, k * 70);
  }
};

// ---------- Kampfwerte: Schild, Rausch, garantierter Krit ----------
window.atkMul = () => (performance.now() < rauschUntil ? 1.35 : 1);
const _takeDamage2 = takeDamage;
takeDamage = function (d, t) {
  const now = performance.now();
  if (now < ultLock) { floatText(me.x, me.y - 1.2, 'Unverwundbar', '#ffe9a0'); return; }
  if (now < shieldUntil && shieldHp > 0 && !me.dead && !inSafe(me.x, me.y) && now >= (me.invulnUntil || 0)) {
    const raw = Math.max(1, Math.round(d * 100 / (100 + ST.def * 1.5)));
    if (raw <= shieldHp) { shieldHp -= raw; floatText(me.x, me.y - 1.2, 'Schild -' + raw, '#bfeaff'); fx2('ring', { x: me.x, y: me.y - .4, r: .9, col: '170,230,255', dur: 260 }); sfx.hit(); if (shieldHp <= 0) shieldUntil = 0; ultGain(1); return; }
    d = d * (1 - shieldHp / raw); shieldHp = 0; shieldUntil = 0;
  }
  const hp0 = me.hp; const r = _takeDamage2.call(this, d, t); if (me.hp < hp0) ultGain(2); return r;
};
const _dealDamage2 = dealDamage;
dealDamage = function (m, mult, opts = {}) {
  const now = performance.now(); let forced = false;
  if (critNext > now && !opts.spell && !opts.noCrit) { critNext = 0; forced = true; mult *= 1.5; }
  const c0 = CB.crit; if (forced) CB.crit = 1;
  let r; try { r = _dealDamage2.call(this, m, mult, opts); } finally { if (forced) CB.crit = c0; }
  ultGain(opts.noCrit ? .12 : opts.spell ? .35 : .6);
  return r;
};
const _handleKill2 = handleKill;
handleKill = function (msg) { const r = _handleKill2.apply(this, arguments); if (msg && msg.by === myPeer) ultGain(BOSS(msg.t) ? 15 : 2); return r; };
// Lauftempo im Rausch
const _recalc2 = recalc;
recalc = function () { const r = _recalc2.apply(this, arguments); if (performance.now() < rauschUntil) CB.spd *= 1.2; return r; };
setInterval(() => { const on = performance.now() < rauschUntil; if (on !== recalc.r19) { recalc.r19 = on; recalc(); } }, 400);

// ---------- Ultimate ----------
const ULT = { c: 0 };
const ULTS = {
  none: { name: 'Heldenmut', desc: 'Heilt dich vollständig und schleudert alle Gegner in der Nähe mit 300 % zurück.' },
  krieger: { name: 'Titanenschlag', desc: 'Ein gewaltiger Hieb: 600 % im weiten Umkreis, Gegner sind 3 Sekunden betäubt, du bekommst einen Schild.' },
  magier: { name: 'Zeitriss', desc: 'Friert alle Gegner im weiten Umkreis 5 Sekunden ein, trifft sie mit 400 % und setzt alle Zauber sofort zurück.' },
  jaeger: { name: 'Klingensturm', desc: 'Zehn blitzschnelle Hiebe auf Gegner in der Nähe, je 180 %. Währenddessen bist du unverwundbar.' },
};
const ultDef = () => ULTS[me.cls] || ULTS.none;
function ultGain(n) { if (me.dead) return; ULT.c = Math.min(100, ULT.c + n); }
const ultBtn = el('button', 'act sk ult'); ultBtn.id = 'bUlt'; ultBtn.hidden = true; ultBtn.setAttribute('aria-label', 'Ultimate'); ultBtn.innerHTML = '<img alt=""><span class="k">ULT</span>';
const ultRing = el('div', 'ultring');
(function () { const a = $('actions'); if (a) { a.append(ultRing); a.append(ultBtn); } })();
ultBtn.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); castUlt(); });
window.addEventListener('keydown', e => { if ((e.key === 'q' || e.key === 'Q') && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || '')) castUlt(); });
let ultShown = -1;
setInterval(() => {
  if (!$('title').hidden) return;
  const v = Math.round(ULT.c / 2) * 2; if (v !== ultShown) { ultShown = v; ultRing.style.setProperty('--u', v); ultRing.classList.toggle('full', v >= 100); }
  const want = ULT.c >= 100 && !me.dead; if (ultBtn.hidden === want) { ultBtn.hidden = !want; if (want) { ultBtn.querySelector('img').src = icon('ult' + (me.cls || 'none')); sfx.ach && sfx.ach(); toast(`${ultDef().name} ist bereit!`); } }
}, 200);
function castUlt() {
  if (ULT.c < 100 || me.dead || !scene) return;
  const now = performance.now(), u = ultDef(); ULT.c = 0; me.v19.ultN++; dismount();
  const cut = el('div', 'ultcut'); cut.innerHTML = '<b></b>'; cut.firstChild.textContent = u.name; $('game').append(cut); setTimeout(() => cut.remove(), 1300);
  fx2('flash', { x: 0, y: 0, col: '255,240,200', a: .55, dur: 420 }); shake(12, 500); sfx.roar(); sfx.level && sfx.level();
  if (typeof vibrate === 'function') try { vibrate(120); } catch (e) {}
  const cls = me.cls || 'none';
  if (cls === 'none') {
    me.hp = ST.maxHp; hitArea(me.x, me.y, 3.6, 3, { stun: 1200, col: '#ffe9a0' }); fx2('nova', { x: me.x, y: me.y, r: 4, col: '255,225,140', dur: 700 }); fx2('slam', { x: me.x, y: me.y, r: 3.6, col: '255,225,140' }); effects.push({ k: 'pillar', x: me.x, y: me.y, t: now, col: '255,225,140' });
  } else if (cls === 'krieger') {
    me.whirlAt = now; ultLock = now + 700;
    setTimeout(() => { hitArea(me.x, me.y, 4.4, 6, { stun: 3000, col: '#ffcf6a' }); fx2('slam', { x: me.x, y: me.y, r: 4.4, col: '255,200,110', dur: 800 }); fx2('nova', { x: me.x, y: me.y, r: 4.6, col: '255,170,80', dur: 700 }); fx2('crack', { x: me.x, y: me.y, r: 3.4 }); shieldHp = Math.round(ST.maxHp * .3); shieldUntil = performance.now() + 6000; sfx.boom(); shake(16, 600); }, 260);
  } else if (cls === 'magier') {
    hitArea(me.x, me.y, 7.2, 4, { freeze: true, stun: 5000, col: '#bfeaff' }); for (let i = 0; i < 4; i++) spellCd[i] = 0; me.mp = Math.min(ST.maxMp, me.mp + ST.maxMp * .5);
    fx2('nova', { x: me.x, y: me.y, r: 7.2, col: '150,200,255', dur: 900 }); fx2('ring', { x: me.x, y: me.y, r: 7.6, col: '230,245,255', dur: 1100 }); fx2('ring', { x: me.x, y: me.y, r: 4, col: '190,130,255', dur: 700 }); effects.push({ k: 'frost', x: me.x, y: me.y, t: now }); sfx.frost();
  } else {
    ultLock = now + 1900; const ox = me.x, oy = me.y;
    for (let k = 0; k < 10; k++) setTimeout(() => {
      const fs = foesIn(ox, oy, 7.5); if (!fs.length || me.dead) return; const f = pick(fs), n2 = performance.now();
      effects.push({ k: 'ghost', x: me.x, y: me.y, t: n2, dir: me.dir });
      const a = Math.random() * 6.28, tx = f.x + Math.cos(a) * .8, ty = f.y + Math.sin(a) * .8; if (canStand(tx, ty)) { me.x = tx; me.y = ty; }
      me.dir = f.x > me.x ? 1 : 3; me.swing = (me.swing + 1) % 1000; me.swingAt = n2; fx2('mark', { x: f.x, y: f.y, dur: 300 }); hitFoe(f, 1.8, { col: '#d8b8ff' }); sfx.crit(); shake(4, 80);
    }, 120 + k * 170);
    setTimeout(() => { if (canStand(ox, oy) && Math.hypot(me.x - ox, me.y - oy) > 9) { me.x = ox; me.y = oy; } }, 1950);
  }
  dirty();
}

// ---------- Symbole der neuen Zauber ----------
(function () {
  const C = (g, x, y, r, col) => circ(g, x, y, r, col);
  Object.assign(ICON2, {
    blitz: (p, t, P, g) => { g.fillStyle = '#ffe27a'; g.beginPath(); g.moveTo(14, 1); g.lineTo(5, 13); g.lineTo(11, 13); g.lineTo(8, 23); g.lineTo(19, 9); g.lineTo(13, 9); g.lineTo(16, 1); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(12, 4, 2, 5); g.fillRect(9, 13, 2, 4); },
    schild: (p, t, P, g) => { C(g, 12, 12, 10, '#3f7fc8'); C(g, 12, 12, 8, '#7fc0f0'); C(g, 12, 12, 5.5, '#c8ecff'); p(11, 5, 2, 14, '#ffffff'); p(5, 11, 14, 2, '#ffffff'); C(g, 8, 8, 1.5, '#ffffff'); },
    meteor: (p, t, P, g) => { for (let k = 0; k < 6; k++) { p(13 + k * 1.5, 2 + k * .5, 9 - k, 2, k % 2 ? '#ff9a3a' : '#ffd23a'); p(15 + k * 1.2, 7 + k * .2, 7 - k, 2, '#e8541d'); } C(g, 9, 15, 7, '#5a2a18'); C(g, 9, 15, 5.5, '#8a4a2a'); C(g, 7, 13, 2, '#ff9a4a'); p(10, 16, 3, 2, '#3a1a0e'); p(5, 17, 2, 2, '#3a1a0e'); g.strokeStyle = '#ffb040'; g.lineWidth = 1.5; g.beginPath(); g.arc(9, 15, 8, 2.2, 5.2); g.stroke(); },
    schritt: (p, t, P, g) => { for (let k = 0; k < 3; k++) { g.fillStyle = `rgba(150,90,230,${.35 + k * .3})`; g.beginPath(); g.moveTo(3 + k * 5, 5); g.lineTo(9 + k * 5, 12); g.lineTo(3 + k * 5, 19); g.lineTo(6 + k * 5, 12); g.fill(); } p(17, 6, 4, 4, '#1c1230'); p(16, 10, 6, 8, '#2a1c48'); p(18, 7, 1, 1, '#e0c0ff'); p(20, 7, 1, 1, '#e0c0ff'); },
    gift: (p, t, P, g) => { C(g, 8, 14, 6, '#4f9a3a'); C(g, 15, 12, 7, '#62b84a'); C(g, 12, 17, 5, '#3f7f30'); C(g, 15, 10, 4, '#8ad86a'); p(11, 9, 6, 5, '#e8f8d8'); p(12, 14, 4, 2, '#e8f8d8'); p(12, 10, 1, 2, '#1c2a14'); p(15, 10, 1, 2, '#1c2a14'); p(13, 15, 1, 1, '#1c2a14'); p(15, 15, 1, 1, '#1c2a14'); },
    rausch: (p, t, P, g) => { C(g, 12, 13, 9, '#a8201a'); C(g, 12, 13, 7, '#e0402a'); p(6, 10, 5, 2, '#1c0a08'); p(13, 10, 5, 2, '#1c0a08'); p(7, 9, 2, 1, '#1c0a08'); p(15, 9, 2, 1, '#1c0a08'); p(8, 16, 8, 3, '#1c0a08'); for (let k = 0; k < 4; k++) p(8 + k * 2, 16, 1, 2, '#ffffff'); tri(g, 4, 6, 7, 1, 9, 7, '#ff9a3a'); tri(g, 15, 7, 17, 1, 20, 6, '#ff9a3a'); },
    raub: (p, t, P, g) => { C(g, 8, 9, 5, '#e8306a'); C(g, 16, 9, 5, '#e8306a'); tri(g, 3, 11, 21, 11, 12, 22, '#e8306a'); C(g, 8, 8, 2, '#ffa0c0'); p(11, 12, 2, 8, '#6a0a2a'); p(9, 15, 6, 1, '#6a0a2a'); g.strokeStyle = '#ffd0e0'; g.lineWidth = 1; g.beginPath(); g.arc(12, 12, 10.5, 3.6, 5.6); g.stroke(); },
    sterne: (p, t, P, g) => { g.fillStyle = '#241c60'; g.fillRect(1, 1, 22, 22); const st = (x, y, s2, c) => { p(x, y - s2, 1, s2 * 2 + 1, c); p(x - s2, y, s2 * 2 + 1, 1, c); p(x - 1, y - 1, 3, 3, c); }; st(7, 7, 3, '#ffe27a'); st(16, 13, 4, '#ffffff'); st(8, 18, 2, '#b9a8ff'); st(19, 4, 2, '#ffe27a'); for (const [x, y] of [[11, 3], [14, 8], [10, 12]]) { p(x + 2, y - 3, 1, 1, '#fff6c0'); p(x + 3, y - 5, 1, 1, '#c0b0ff'); } },
    erd: (p, t, P, g) => { p(2, 18, 20, 4, '#6b4a2b'); tri(g, 3, 18, 7, 9, 10, 18, '#a8845a'); tri(g, 9, 18, 13, 4, 17, 18, '#c8a070'); tri(g, 15, 18, 19, 10, 22, 18, '#a8845a'); p(12, 8, 2, 8, '#f0d8a8'); p(6, 13, 1, 4, '#e0c090'); p(18, 13, 1, 4, '#e0c090'); p(2, 21, 20, 1, '#3f2a16'); for (const [x, y] of [[4, 5], [20, 5], [9, 2]]) p(x, y, 2, 2, '#c8a070'); },
    nova: (p, t, P, g) => { C(g, 12, 12, 10, '#5a2aa8'); C(g, 12, 12, 7.5, '#9a5ae8'); C(g, 12, 12, 4.5, '#d8b0ff'); C(g, 12, 12, 2, '#ffffff'); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; p(12 + Math.cos(a) * 10 - 1, 12 + Math.sin(a) * 10 - 1, 2, 2, '#f0d8ff'); } },
    hagel: (p, t, P, g) => { for (const [x, y] of [[3, 3], [9, 1], [1, 10], [8, 8]]) { for (let k = 0; k < 9; k++) p(x + k, y + k, 2, 1, k > 6 ? '#c8ced6' : '#b08a52'); p(x + 9, y + 8, 3, 3, '#e8eef4'); p(x, y, 2, 2, '#e0584a'); } },
    ultnone: (p, t, P, g) => { C(g, 12, 12, 10, '#e2b54a'); C(g, 12, 12, 7, '#fff1c1'); p(11, 4, 2, 16, '#e2b54a'); p(4, 11, 16, 2, '#e2b54a'); C(g, 12, 12, 3, '#ffffff'); },
    ultkrieger: (p, t, P, g) => { p(10, 2, 4, 14, '#c8ced6'); p(11, 2, 1, 14, '#ffffff'); p(5, 3, 14, 7, '#8e98a3'); p(5, 3, 14, 2, '#dfe5ec'); p(11, 16, 2, 6, '#6b4a2b'); p(2, 20, 20, 2, '#ffb040'); tri(g, 3, 20, 6, 13, 8, 20, '#ff9a3a'); tri(g, 16, 20, 18, 13, 21, 20, '#ff9a3a'); },
    ultmagier: (p, t, P, g) => { C(g, 12, 12, 10, '#243f78'); C(g, 12, 12, 8, '#a8d6ff'); C(g, 12, 12, 7, '#eaf8ff'); p(11, 6, 2, 7, '#243f78'); p(11, 11, 6, 2, '#243f78'); for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; p(12 + Math.cos(a) * 8.5 - .5, 12 + Math.sin(a) * 8.5 - .5, 1, 1, '#243f78'); } g.strokeStyle = '#b08af8'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(3, 21); g.lineTo(9, 15); g.lineTo(7, 12); g.lineTo(21, 3); g.stroke(); },
    ultjaeger: (p, t, P, g) => { g.lineCap = 'round'; for (const [a, col] of [[0, '#ffffff'], [2.1, '#d8b8ff'], [4.2, '#9a6ad8']]) { g.strokeStyle = col; g.lineWidth = 2.5; g.beginPath(); g.arc(12, 12, 8, a, a + 1.5); g.stroke(); } for (let k = 0; k < 7; k++) p(8 + k, 15 - k, 2, 2, '#eef2f6'); p(6, 15, 4, 2, '#e2b54a'); p(5, 17, 3, 3, '#5a3a1f'); },
  });
})();

// ---------- Zauberbuch im Menü ----------
renderSpells = function (body) {
  const now = performance.now();
  const u = ultDef(), uc = el('div', 'card spell ultcard'), ui2 = el('img'); ui2.src = icon('ult' + (me.cls || 'none')); ui2.alt = '';
  const ud = el('div'); ud.append(el('h3', null, `Ultimate: ${u.name}`), el('div', 'muted', u.desc), el('div', 'ultbar')); ud.lastChild.innerHTML = `<i style="width:${Math.round(ULT.c)}%"></i>`;
  ud.append(el('div', 'muted', ULT.c >= 100 ? 'Bereit! Der goldene Knopf erscheint links neben den Kampfknöpfen.' : `Lädt sich im Kampf auf: ${Math.round(ULT.c)} %`)); uc.append(ui2, ud); body.append(uc);
  body.append(el('h3', null, 'Deine vier Zauberplätze'));
  const bar = el('div', 'bookbar');
  SPELLS.forEach((sp, i) => { const b = el('div', 'bookslot'), im = el('img'); im.src = icon(sp.id); im.alt = ''; b.append(el('i', null, String(i + 1)), im, el('span', null, sp.name)); bar.append(b); });
  body.append(bar, el('p', 'muted', 'Tippe bei einem Zauber auf 1 bis 4, um ihn auf diesen Platz zu legen. Klassenzauber gibt es ab Stufe 8, wenn du eine Klasse gewählt hast.'));
  const list = ALLSP.slice().sort((a, b) => (spUsable(b) - spUsable(a)) || a.lvl - b.lvl);
  for (const sp of list) {
    const ok = spUsable(sp), at = SPELLS.indexOf(sp);
    const c = el('div', 'card spell' + (ok ? '' : ' lockd') + (at >= 0 ? ' eqd' : '')), im = el('img'); im.src = icon(sp.id); im.alt = '';
    const d = el('div'); d.append(el('h3', null, sp.name + (sp.cls ? ` · ${CLASSES[sp.cls].name}` : '')), el('div', 'muted', sp.desc), el('div', null, ok ? `Mana ${sp.mp} · Abklingzeit ${Math.round(sp.cd / 100) / 10} s` : (sp.cls && sp.cls !== me.cls ? `Nur für ${CLASSES[sp.cls].name}` : `Ab Stufe ${sp.lvl}`)));
    if (ok) { const row = el('div', 'row bookpick'); for (let i = 0; i < 4; i++) { const b = el('button', 'btn small' + (at === i ? ' gold' : ''), String(i + 1)); b.disabled = at === i; b.addEventListener('click', () => { const bk = me.v19.book.slice(), old = bk[i]; if (at >= 0) bk[at] = old; bk[i] = sp.id; me.v19.book = bk; const t = performance.now() + 2500; spellCd[i] = Math.max(spellCd[i], t); if (at >= 0) spellCd[at] = Math.max(spellCd[at], t); applyBook(); sfx.tap ? sfx.tap() : sfx.coin(); dirty(); renderSheet(); }); row.append(b); } d.append(row); }
    c.append(im, d); body.append(c);
  }
  const dd = el('div', 'card spell'), dim = el('img'); dim.src = icon('dodge'); dim.alt = '';
  const di = el('div'); di.append(el('h3', null, 'Ausweichrolle'), el('div', 'muted', 'Rolle in Laufrichtung und sei kurz unverwundbar. Weichst du im letzten Moment aus, ist die Rolle sofort wieder bereit und dein nächster Treffer kritisch.')); dd.append(dim, di); body.append(dd);
};
// Neue Zauber ankündigen, sobald die Stufe erreicht ist
let lastLvl19 = ST.lvl;
setInterval(() => {
  if (ST.lvl === lastLvl19) return; const from = lastLvl19; lastLvl19 = ST.lvl;
  const fresh = ALLSP.filter(s => s.o == null && s.lvl > from && s.lvl <= ST.lvl && (!s.cls || s.cls === me.cls));
  if (fresh.length && $('title').hidden) { setTimeout(() => { toast(`Neuer Zauber: ${fresh.map(s => s.name).join(', ')}. Menü → Zauber`); addSys(`Neuer Zauber im Zauberbuch: ${fresh.map(s => s.name).join(', ')}.`); const dot = $('menuDot'); if (dot) dot.hidden = false; }, 2500); }
  try { refreshSkillButtons(); } catch (e) {}
}, 1500);
applyBook();
