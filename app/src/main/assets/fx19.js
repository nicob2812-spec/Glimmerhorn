'use strict';
// ================= Stimmung und Wucht: Wetter je Land, Schwertbogen, Stufenaufstieg, Blenden =================

// ---------- Schnee, Sporen, Kristallfunkeln und Farbstimmung je Land (Bildschirm-Ebene, sehr billig) ----------
const _drawParticlesF = drawParticles;
drawParticles = function (now, cam) {
  const r = _drawParticlesF.apply(this, arguments);
  if (scene !== 'world' || typeof curBiome !== 'number') return r;
  const t0 = now / 1000, low = g2low();
  ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (curBiome === BI.FROST) {
    ctx.fillStyle = 'rgba(170,210,255,.07)'; ctx.fillRect(0, 0, vw, vh);
    const n = (raining() ? 150 : 70) * (low ? .5 : 1); ctx.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < n; i++) { const sp = .6 + hash(i + 7) * .8, x = ((hash(i) * vw * 1.3 + t0 * 26 * sp + Math.sin(t0 * .9 + i) * 14) % (vw * 1.3)) - vw * .15, y = (hash(i + 99) * vh + t0 * (60 + 50 * sp)) % (vh + 12) - 6, w = sp > 1.1 ? 3 : 2; ctx.fillRect(x, y, w, w); }
  } else if (curBiome === BI.JUNGLE) {
    ctx.fillStyle = 'rgba(30,110,60,.07)'; ctx.fillRect(0, 0, vw, vh);
    const n = low ? 12 : 26;
    for (let i = 0; i < n; i++) { const sp = .5 + hash(i + 3) * .8, x = (hash(i) * vw + Math.sin(t0 * .5 * sp + i * 2) * 26 + vw) % vw, y = vh - ((hash(i + 40) * vh + t0 * 14 * sp) % (vh + 10)), a = .35 + .35 * Math.sin(t0 * 1.6 + i * 1.3); ctx.fillStyle = i % 3 ? `rgba(190,255,140,${a})` : `rgba(255,240,150,${a})`; ctx.fillRect(x, y, 2, 2); }
  } else if (curBiome === BI.CRYSTAL) {
    ctx.fillStyle = 'rgba(150,90,255,.07)'; ctx.fillRect(0, 0, vw, vh);
    const n = low ? 10 : 22;
    for (let i = 0; i < n; i++) { const cyc = Math.floor(t0 / 2.2 + hash(i + 5) * 3), ph = (t0 / 2.2 + hash(i + 5) * 3) % 1, a = Math.sin(ph * Math.PI); if (a < .1) continue; const x = hash(i * 7 + cyc * 13) * vw, y = hash(i * 11 + cyc * 17 + 3) * vh, l = 5 * a; ctx.fillStyle = i % 2 ? `rgba(230,210,255,${a})` : `rgba(170,240,255,${a})`; ctx.fillRect(x - .75, y - l, 1.5, l * 2); ctx.fillRect(x - l, y - .75, l * 2, 1.5); }
  }
  ctx.restore();
  return r;
};

// ---------- Schwertbogen bei jedem Hieb ----------
const _attackF = attack;
attack = function (now) {
  const s0 = me.swingAt; const r = _attackF.apply(this, arguments);
  if (me.swingAt !== s0 && typeof fx2 === 'function') fx2('arc', { x: me.x, y: me.y, dir: me.dir, dur: 190, rush: typeof rauschUntil !== 'undefined' && now < rauschUntil });
  return r;
};
const _drawEffectsF = drawEffects;
drawEffects = function (now, cam) {
  const s = cam.s, z = cam.zoom;
  if (typeof FX2 !== 'undefined') for (const e of FX2) {
    if (e.k !== 'arc') continue; const age = (now - e.t) / e.dur; if (age > 1 || age < 0) continue; if (TP.on) TP.at(e.y, null, e.x);
    const X = e.x * s - cam.cx, Y = (e.y - .45) * s - cam.cy, base = [Math.PI / 2, 0, -Math.PI / 2, Math.PI][e.dir], a0 = base - 1.25 + age * 1.5, a1 = a0 + 1.0, R = 25 * z;
    ctx.save(); ctx.lineCap = 'round';
    ctx.strokeStyle = e.rush ? `rgba(255,120,70,${.5 * (1 - age)})` : `rgba(255,255,255,${.4 * (1 - age)})`; ctx.lineWidth = 9 * z * (1 - age * .5); ctx.beginPath(); ctx.ellipse(X, Y, R, R * .8, 0, a0, a1); ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,255,${.95 * (1 - age)})`; ctx.lineWidth = 3 * z; ctx.beginPath(); ctx.ellipse(X, Y, R + 2 * z, R * .8 + 2 * z, 0, a0 + .25, a1); ctx.stroke(); ctx.restore();
  }
  return _drawEffectsF.apply(this, arguments);
};

// ---------- Stufenaufstieg: Lichtwelle und großer Schriftzug ----------
let lvlF = ST.lvl;
setInterval(() => {
  if (ST.lvl === lvlF) return; const up = ST.lvl > lvlF; lvlF = ST.lvl; if (!up || !$('title').hidden) return;
  if (typeof fx2 === 'function') { fx2('nova', { x: me.x, y: me.y, r: 4.5, col: '255,220,110', dur: 800 }); fx2('ring', { x: me.x, y: me.y, r: 6, col: '255,245,200', dur: 1000 }); fx2('flash', { x: 0, y: 0, col: '255,235,170', a: .3, dur: 400 }); }
  const now = performance.now(); for (let k = 0; k < 24; k++) { const a = k / 24 * 6.28; parts.push({ k: 'pcoin', x: me.x, y: me.y - .6, vx: Math.cos(a) * 3, vy: Math.sin(a) * 2 - 2.5, t0: now, life: rnd(.6, 1), seed: Math.random(), glow: .5 }); }
  const d = el('div', 'lvlup'); d.innerHTML = '<span>Stufe</span><b></b>'; d.lastChild.textContent = ST.lvl; $('game').append(d); setTimeout(() => d.remove(), 2200);
}, 300);

// ---------- Weiche Blende beim Betreten und Verlassen von Dungeons ----------
function fade19() { const d = el('div', 'fade19'); $('game').append(d); setTimeout(() => d.remove(), 700); }
const _enterDungeonF = enterDungeon; enterDungeon = function () { fade19(); return _enterDungeonF.apply(this, arguments); };
const _leaveDungeonF = leaveDungeon; leaveDungeon = function () { if (dungeon) fade19(); return _leaveDungeonF.apply(this, arguments); };
