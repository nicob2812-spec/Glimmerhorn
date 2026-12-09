'use strict';
// ================= Echtzeit-Kämpfe mit Kreaturen (Palworld-Stil) =================
// Wilde Kreaturen haben Leben, wehren sich, fliehen; Ritter und Begleiter kämpfen direkt in der Welt; Kristalle werden in der Welt geworfen.
const RTP = [];          // Projektile von Kreaturen
const RTC = [];          // geworfene Kristalle im Flug
let RT = null;           // laufender Bändigerkampf
let rtCombatAt = -1e9, rtCrys = 'b', rtLastTarget = null;
const isEvolved = sid => !!SP[sid].pre;
function wildMake(w) {
  if (w.c) return w;
  w.c = newMon(w.sid, w.lv, { sh: w.sh, iv: w.leg || w.alpha ? 5 : 0 }); w.c.u = -1; if (w.alpha) w.c.hp = monStats(w.c).hp * 4;
  w.aggro = false; w.atkAt = 0; w.hitAt = 0; w.target = null; w.flee = 0; w.lunge = 0;
  w.angry = w.leg || w.alpha || (isEvolved(w.sid) && Math.random() < .5);
  return w;
}
const wMax = w => monStats(w.c).hp * (w.alpha ? 4 : 1);
function moveSpeedOK(nx, ny) { return walkable(nx | 0, ny | 0); }
function stepTo(o, tx, ty, sp, dt) {
  const dx = tx - o.x, dy = ty - o.y, d = Math.hypot(dx, dy); if (d < .05) return d;
  const s = Math.min(d, sp * dt), nx = o.x + dx / d * s, ny = o.y + dy / d * s;
  if (moveSpeedOK(nx, ny)) { o.x = nx; o.y = ny; } else if (moveSpeedOK(nx, o.y)) o.x = nx; else if (moveSpeedOK(o.x, ny)) o.y = ny;
  if (Math.abs(dx) > .05) o.face = dx > 0 ? 1 : -1; return d;
}
function bestMove(c, defEl) {
  let best = null, bv = -1;
  for (const id of c.mv) { const M2 = MOVES[id]; if (!M2.p) continue; const v = M2.p * effOf(M2.el, defEl) * (M2.el === SP[c.s].el ? 1.3 : 1) * M2.acc / 100; if (v > bv) { bv = v; best = id; } }
  return best || 'rempler';
}
function rtDmg(att, def, mv) {
  const M2 = MOVES[mv], A = monStats(att).atk, D = monStats(def).def, eff = effOf(M2.el, SP[def.s].el), stab = M2.el === SP[att.s].el ? 1.3 : 1, crit = Math.random() < .08;
  return { dmg: Math.max(1, Math.floor(((2 * att.lv / 5 + 2) * M2.p * A / D / 50 + 2) * eff * stab * (crit ? 1.5 : 1) * rnd(.85, 1))), eff, crit };
}
function elCol(el) { return el === 'neutral' ? '#ffffff' : ELEM[el].col; }
// ---------- Schaden an wilden Kreaturen ----------
function hurtWild(w, dmg, by, opts = {}) {
  if (!w.c || w.dead || w.catching) return;
  w.c.hp = Math.max(0, w.c.hp - dmg); w.hitAt = performance.now(); w.aggro = true; rtCombatAt = performance.now();
  if (by === 'me' || !w.target) w.target = by; rtLastTarget = w;
  floatText(w.x + rnd(-.2, .2), w.y - 1.3, (opts.crit ? 'Krit! ' : '') + dmg, opts.col || (opts.crit ? '#ffd23a' : '#ffffff'), opts.crit || opts.eff > 1);
  if (opts.eff > 1) floatText(w.x, w.y - 1.9, 'Sehr effektiv!', '#ffe27a'); else if (opts.eff < 1) floatText(w.x, w.y - 1.9, 'Schwach…', '#b8b8c8');
  effects.push({ k: 'spark', x: w.x, y: w.y - .4, t: performance.now() });
  if (!w.owner && !isEvolved(w.sid) && !w.leg && w.c.hp > 0 && w.c.hp < wMax(w) * .3 && !w.fled && !w.alpha && Math.random() < .45) { w.flee = performance.now() + 2600; w.fled = true; floatText(w.x, w.y - 1.6, 'flieht!', '#9fd0ff'); }
  if (w.c.hp <= 0) wildDown(w, by);
}
function wildDown(w, by) {
  w.dead = true; const i = WILD.indexOf(w); if (i >= 0) WILD.splice(i, 1);
  effects.push({ k: 'puff', x: w.x, y: w.y, t: performance.now(), big: w.leg });
  const c = w.c, base = SP[c.s].b.reduce((a, v) => a + v, 0) / 4 * c.lv / 5 * (w.owner ? 1.5 : 1) * (w.leg ? 2 : 1);
  const pal = monFollow(); const log = t => addSys(t);
  for (const m of me.mon.team) { if (m.hp <= 0 && m !== pal) continue; monGainXp(m, base * (m === pal ? 1 : .35), m === pal ? log : null); }
  if (!w.owner) {
    gainXp(Math.round(c.lv * 2.5)); const g = Math.round(c.lv * 1.5 + 4); me.gold += g;
    const k = WORK_YIELD[SP[c.s].el]; if (Math.random() < .45 && typeof addMat === 'function' && MATS[k]) addMat(k, 1 + (c.lv > 25 ? 1 : 0), w.x, w.y);
    if (Math.random() < .12) { me.mon.cr.b++; floatText(w.x, w.y - 1, '+1 Bannkristall', '#9fe8ff'); }
    if (w.alpha) { me.mon.alphaT[w.sid] = today(); const g = 400 + c.lv * 30; me.gold += g; me.mon.cr.g += 3; me.mon.it.candy++; toast(`Alpha-${SP[c.s].n} besiegt! +${g} Gold, 3 Große Bannkristalle, Wunderbonbon`); sfx.ach(); }
    if (w.leg) { me.mon.legT[w.sid] = today(); addSys(`${SP[w.sid].n} zieht sich zurück. Vielleicht zeigt es sich morgen wieder.`); }
    me.mon.wins++; if (window.dqProgress) dqProgress('mwin');
  }
  if (RT && w.owner) rtFoeDown(w);
  if (evoQueue.length) setTimeout(runEvolutions, 900);
  dirty();
}
// Ritter-Angriffe treffen auch Kreaturen
const ownerMul = w => w.owner ? .4 : 1;
function knightHit(w, mult, opts = {}) {
  const st = monStats(w.c), crit = !opts.noCrit && Math.random() < .12 + (CB.crit || 0);
  const dmg = Math.max(1, Math.round(atkNow() * mult * (opts.spell ? ST.spell : 1) * rnd(.88, 1.12) * (crit ? (CB.critM || 1.6) : 1) * 100 / (100 + st.def * 1.2) * ownerMul(w)));
  hurtWild(w, dmg, 'me', { crit, col: opts.col }); return crit;
}
const _attackRT = attack;
attack = function (now) {
  const was = lastAtk; const r = _attackRT.apply(this, arguments);
  if (lastAtk === was || scene !== 'world') return r;
  const fv = FACE[me.dir]; let hits = 0, crits = 0;
  // zur nächsten Kreatur drehen, wenn kein Monster in Reichweite
  if (!nearestMonster(1.7)) { const nw = nearWild(1.7); if (nw) { const dx = nw.x - me.x, dy = nw.y - me.y; me.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 0 : 2); } }
  const f2 = FACE[me.dir];
  for (const w of WILD.slice()) { if (!w.c || w.catching) continue; const dx = w.x - me.x, dy = w.y - me.y, d = Math.hypot(dx, dy); if (d > (w.leg ? 2.2 : 1.6)) continue; if (d > .6 && (dx * f2[0] + dy * f2[1]) / d < .1) continue; if (knightHit(w, 1)) crits++; if (++hits >= 3) break; }
  if (hits) { crits ? sfx.crit() : sfx.hit(); shake(crits ? 4 : 2, 90); }
  return r;
};
function nearWild(range, x = me.x, y = me.y, filter) { let b = null, bd = range; for (const w of WILD) { if (!w.c || w.catching || (filter && !filter(w))) continue; const d = Math.hypot(w.x - x, w.y - y); if (d < bd) { bd = d; b = w; } } return b; }
const _castRT = cast;
cast = function (i) {
  const sp = SPELLS[i], before = me.mp; const r = _castRT.apply(this, arguments);
  if (!sp || me.mp >= before || scene !== 'world') return r;
  if (sp.id === 'whirl') for (const w of WILD.slice()) if (w.c && !w.catching && Math.hypot(w.x - me.x, w.y - me.y) < 2.2) knightHit(w, 1.3, { spell: true });
  if (sp.id === 'frost') for (const w of WILD.slice()) if (w.c && !w.catching && Math.hypot(w.x - me.x, w.y - me.y) < 3.2) { knightHit(w, .9, { spell: true, col: '#bfeaff' }); w.frozen = performance.now() + 3000; }
  if (sp.id === 'fire' && !nearestMonster(9)) { const nw = nearWild(9); const p = projs[projs.length - 1]; if (nw && p && p.mine) { const dx = nw.x - me.x, dy = nw.y - .4 - (me.y - .5), d = Math.hypot(dx, dy) || 1; p.vx = dx / d * 9; p.vy = dy / d * 9; } }
  return r;
};
const _updateProjsRT = updateProjs;
updateProjs = function (dt, now) {
  for (const p of projs) if (p.mine && WILD.some(w => w.c && !w.catching && Math.hypot(w.x - p.x, w.y - .4 - p.y) < .75)) p.born = -1e9;
  return _updateProjsRT.apply(this, arguments);
};
const _explodeRT = explode;
explode = function (p, now) { const r = _explodeRT.apply(this, arguments); if (p.mine && scene === 'world') for (const w of WILD.slice()) if (w.c && !w.catching && Math.hypot(w.x - p.x, w.y - .4 - p.y) < 1.8) knightHit(w, 1.6, { spell: true, col: '#ffb27a' }); return r; };

// ---------- Verhalten der wilden Kreaturen ----------
wildTick = function (dt, now) {
  if (scene !== 'world' || !me.mon.started) { if (scene !== 'world') WILD.length = 0; return; }
  if (now > wildNext && !RT) { wildNext = now + (lureOn() ? 700 : 1500); spawnWild(); }
  const pal = monFollow(), palOk = pal && pal.hp > 0;
  for (let i = WILD.length - 1; i >= 0; i--) {
    const w = wildMake(WILD[i]), d = Math.hypot(w.x - me.x, w.y - me.y);
    if (w.catching) continue;
    if (!w.owner && ((!w.leg && !w.alpha && (d > 22 || (now - w.born > 240000 && !w.aggro))) || ((w.leg || w.alpha) && d > 40))) { WILD.splice(i, 1); continue; }
    if (w.frozen && now < w.frozen) { w.moving = false; continue; }
    if (!w.aggro && w.angry && !me.dead && d < 3.2 && !inSafe(me.x, me.y)) { w.aggro = true; w.target = 'me'; floatText(w.x, w.y - 1.5, '!', '#ff6a4a', true); }
    if (w.aggro && (me.dead || (!w.owner && Math.hypot(w.x - w.hx, w.y - w.hy) > 14))) { w.aggro = false; w.target = null; w.c.hp = wMax(w); }
    if (w.flee && now < w.flee) { const a = Math.atan2(w.y - me.y, w.x - me.x); w.moving = true; stepTo(w, w.x + Math.cos(a) * 2, w.y + Math.sin(a) * 2, 3, dt); continue; }
    if (w.aggro) {
      rtCombatAt = now;
      // Ziel: Ritter oder Begleiter (der Nähere, Bändigerkreaturen bevorzugen den Begleiter)
      let tx = me.x, ty = me.y, tgt = 'me';
      if (palOk) { const dp = Math.hypot(pet.x - w.x, pet.y - w.y); if (w.owner ? (dp < d + 4) : (w.target === 'pet' || dp < d - .5)) { tx = pet.x; ty = pet.y; tgt = 'pet'; } }
      if (w.owner && !palOk && inSafe(me.x, me.y)) { w.moving = false; continue; }
      const mv = w.mvNext || (w.mvNext = bestMove(w.c, tgt === 'pet' ? SP[pal.s].el : 'neutral')), M2 = MOVES[mv], ranged = M2.el !== 'neutral' && !w.melee;
      const reach = ranged ? 4 : (w.leg ? 1.6 : 1.05), dd = Math.hypot(tx - w.x, ty - w.y);
      const cd = Math.max(900, 2200 - monStats(w.c).spd * 6);
      if (dd > reach * .9) { w.moving = true; stepTo(w, tx, ty, w.leg ? 2.6 : 2.3, dt); }
      else { w.moving = false; w.face = tx > w.x ? 1 : -1; }
      if (dd <= reach && now - w.atkAt > cd) {
        w.atkAt = now; w.lunge = now; w.mvNext = null; if (Math.random() < .3) w.melee = !w.melee;
        if (ranged) RTP.push({ x: w.x, y: w.y - .5, tgt, from: w, mv, col: elCol(M2.el), born: now, sp: 7 });
        else rtStrike(w, tgt, mv);
      }
      continue;
    }
    if (!w.wander || now > w.wander.until) { const a = Math.random() * 6.28, rr = Math.random() * 2.5; w.wander = { x: w.hx + Math.cos(a) * rr, y: w.hy + Math.sin(a) * rr, until: now + rnd(1500, 5000), idle: Math.random() < .45 }; }
    w.moving = !w.wander.idle && Math.hypot(w.wander.x - w.x, w.wander.y - w.y) > .15;
    if (w.moving) stepTo(w, w.wander.x, w.wander.y, 1.1, dt);
    if (w.c.hp < wMax(w) && now - w.hitAt > 8000) w.c.hp = Math.min(wMax(w), w.c.hp + wMax(w) * .05 * dt);
  }
  // Projektile
  for (let i = RTP.length - 1; i >= 0; i--) {
    const p = RTP[i], pal2 = monFollow(), tx = p.tgt === 'pet' && pal2 ? pet.x : p.tgt === 'me' ? me.x : (p.tw ? p.tw.x : me.x), ty = (p.tgt === 'pet' && pal2 ? pet.y : p.tgt === 'me' ? me.y : (p.tw ? p.tw.y : me.y)) - .5;
    const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy);
    if (Math.random() < .6) parts.push({ k: 'ember', x: p.x + rnd(-.1, .1), y: p.y + rnd(-.1, .1), vx: rnd(-.3, .3), vy: rnd(-.5, .1), t0: now, life: .4, seed: Math.random(), glow: .4 });
    if (d < .45 || now - p.born > 1600) { RTP.splice(i, 1); if (d < .9) { if (p.fromPal) palHit(p.tw, p.mv); else rtStrike(p.from, p.tgt, p.mv); } continue; }
    p.x += dx / d * p.sp * dt; p.y += dy / d * p.sp * dt;
  }
  rtTick(now);
};
function rtStrike(w, tgt, mv) {
  if (!w || !w.c || w.dead) return;
  const M2 = MOVES[mv], pal = monFollow();
  if (tgt === 'pet' && pal && pal.hp > 0) {
    if (Math.hypot(pet.x - w.x, pet.y - w.y) > 6) return;
    const r = rtDmg(w.c, pal, mv); if (w.alpha) r.dmg = Math.round(r.dmg * 1.5); pal.hp = Math.max(0, pal.hp - r.dmg); pet.hitAt = performance.now();
    floatText(pet.x, pet.y - 1.1, '-' + r.dmg, '#ffb0a0'); effects.push({ k: 'spark', x: pet.x, y: pet.y - .3, t: performance.now() });
    if (pal.hp <= 0) palFaint(pal);
  } else if (tgt === 'me') {
    if (Math.hypot(me.x - w.x, me.y - w.y) > 6) return;
    const P = M2.p || 40, eff = 1; const d = Math.round((3 + w.c.lv * 1.05) * P / 60 * rnd(.85, 1.15) * eff * (w.leg ? 1.4 : w.alpha ? 1.6 : 1));
    takeDamage(d, 0);
  }
}
function palFaint(c) {
  toast(`${monName(c)} ist erschöpft und zieht sich in den Kristall zurück!`); sfx.hurt();
  effects.push({ k: 'puff', x: pet.x, y: pet.y, t: performance.now() });
  const next = me.mon.team.find(m => m.hp > 0 && m !== c);
  if (next) { me.mon.follow = next.u; setTimeout(() => { if (monFollow() === next) { toast(`Los, ${monName(next)}!`); effects.push({ k: 'pillar', x: me.x - .8, y: me.y, t: performance.now(), col: '255,230,150' }); pet.x = me.x - .8; pet.y = me.y; } }, 500); }
  if (RT && !me.mon.team.some(m => m.hp > 0)) rtEnd('lost');
  dirty();
}

// ---------- Begleiter kämpft mit eigenen Attacken ----------
const _petTickRT = petTick;
petTick = function (dt, now) {
  const c = monFollow();
  if (c && c.hp > 0 && scene === 'world') {
    const tg = nearWild(7, me.x, me.y, w => w.aggro || w === rtLastTarget);
    if (tg && !tg.catching) { palFight(c, tg, dt, now); return; }
  }
  return _petTickRT.apply(this, arguments);
};
function palFight(c, w, dt, now) {
  const mv = bestMove(c, SP[w.sid].el), M2 = MOVES[mv], ranged = M2.el !== 'neutral', reach = ranged ? 3.6 : 1.1;
  const d = Math.hypot(w.x - pet.x, w.y - pet.y);
  if (d > reach * .85) { pet.moving = true; stepTo(pet, w.x - (ranged ? 0 : .6 * Math.sign(w.x - pet.x || 1)), w.y, 6, dt); }
  else { pet.moving = false; pet.face = w.x > pet.x ? 1 : -1; }
  if (Math.hypot(pet.x - me.x, pet.y - me.y) > 12) { pet.x = me.x - .8; pet.y = me.y; }
  const cd = Math.max(800, 1900 - monStats(c).spd * 5);
  if (d <= reach && now - (pet.atkAt || 0) > cd) {
    pet.atkAt = now; pet.lungeAt = now;
    if (ranged) RTP.push({ x: pet.x, y: pet.y - .5, tgt: 'wild', tw: w, fromPal: true, mv, col: elCol(M2.el), born: now, sp: 9 });
    else palHit(w, mv);
  }
}
function palHit(w, mv) {
  const c = monFollow(); if (!c || !w || !w.c || w.dead || w.catching) return;
  const r = rtDmg(c, w.c, mv); hurtWild(w, r.dmg, 'pet', { crit: r.crit, eff: r.eff, col: elCol(MOVES[mv].el) === '#ffffff' ? '#ffe0b0' : elCol(MOVES[mv].el) });
  if (!w.target || w.target !== 'me') w.target = 'pet';
}

// ---------- Kristall werfen ----------
function catchP(w, k) {
  if (k === 'm') return 1; const c = w.c, M2 = wMax(w), H2 = Math.max(1, c.hp), ball = k === 'g' ? 1.8 : 1;
  const r = w.leg ? 12 : w.alpha ? Math.max(8, SP[c.s].r / 3) : SP[c.s].r, low = c.lv < 15 ? 1 + (15 - c.lv) / 20 : 1, calm = w.aggro ? 1 : 1.25, frz = w.frozen && performance.now() < w.frozen ? 1.6 : 1;
  return clamp((3 * M2 - 2 * H2) * r * ball * low * calm * frz / (3 * M2) / 255, .01, 1);
}
function catchTarget() { const t = rtLastTarget && WILD.includes(rtLastTarget) && !rtLastTarget.owner && !rtLastTarget.catching && Math.hypot(rtLastTarget.x - me.x, rtLastTarget.y - me.y) < 7 ? rtLastTarget : null; return t || nearWild(6, me.x, me.y, w => !w.owner); }
function bestCrys() { if (me.mon.cr[rtCrys] > 0) return rtCrys; for (const k of ['b', 'g', 'm']) if (me.mon.cr[k] > 0) return k; return null; }
function throwCrys() {
  if (me.dead || !me.mon.started) return;
  const w = catchTarget(); if (!w) { toast('Keine wilde Kreatur in Reichweite.'); return; }
  const k = bestCrys(); if (!k) { toast('Du hast keine Bannkristalle mehr. Wenna verkauft welche.'); return; }
  me.mon.cr[k]--; wildMake(w); w.catching = { phase: 'fly', k, t0: performance.now() };
  RTC.push({ x: me.x, y: me.y - .6, sx: me.x, sy: me.y - .6, w, k, t0: performance.now() });
  me.swingAt = performance.now(); tone(600, .3, 'triangle', .03, 0, 1.8); dirty();
}
function crysTick(now) {
  for (let i = RTC.length - 1; i >= 0; i--) {
    const c = RTC[i], t = (now - c.t0) / 450, w = c.w;
    if (!WILD.includes(w)) { RTC.splice(i, 1); continue; }
    if (t >= 1) { RTC.splice(i, 1); const p = catchP(w, c.k), each = Math.pow(p, 1 / 3); let pass = 0; while (pass < 3 && Math.random() <= each) pass++; w.catching = { phase: 'sit', k: c.k, t0: now, pass, ok: pass >= 3 }; effects.push({ k: 'pillar', x: w.x, y: w.y, t: now, col: '255,255,255' }); tone(900, .25, 'sine', .04, 0, .4); continue; }
    c.x = c.sx + (w.x - c.sx) * t; c.y = c.sy + (w.y - .3 - c.sy) * t - Math.sin(t * Math.PI) * 1.6;
  }
  for (const w of WILD) {
    const C = w.catching; if (!C || C.phase !== 'sit') continue;
    const el = now - C.t0, wig = Math.floor(el / 650);
    if (C.lastWig !== wig && wig >= 1 && wig <= 3) { C.lastWig = wig; if (wig <= C.pass) tone(380 + wig * 80, .12, 'square', .03); }
    if (!C.ok && el > 650 * (C.pass + 1) + 150) { // befreit
      w.catching = null; w.aggro = true; w.target = 'me'; effects.push({ k: 'boom', x: w.x, y: w.y, t: now }); tone(200, .2, 'square', .04, 0, .5);
      floatText(w.x, w.y - 1.4, pick(['Befreit!', 'Knapp daneben!', 'Ausgebrochen!']), '#ff9a7a', true);
    } else if (C.ok && el > 650 * 3 + 300) { caughtWild(w); }
  }
}
function caughtWild(w) {
  const i = WILD.indexOf(w); if (i >= 0) WILD.splice(i, 1);
  const c = w.c; c.u = me.mon.nid++; c.hp = Math.min(c.hp, monStats(c).hp); if (w.alpha) { me.mon.alphaT[w.sid] = today(); addSys(`Alpha-${SP[c.s].n} gefangen! Was für ein Fang!`); }
  effects.push({ k: 'pillar', x: w.x, y: w.y, t: performance.now(), col: '255,230,120' }); [784, 988, 1175, 1568].forEach((f, j) => tone(f, .25, 'triangle', .05, j * .1));
  const nw = dexCatch(c.s), where = addMon(c); me.mon.caughtN++; if (c.sh) me.mon.shinyN++;
  toast(`Gefangen! ${monName(c)} (Stufe ${c.lv}) gehört jetzt zu dir!` + (where === 'box' ? ' Es wartet in der Box.' : ''));
  addSys(nw ? `Neu im Kreaturenbuch: ${SP[c.s].n} (${caughtCount()}/${SPECIES.length})` : `${SP[c.s].n} gefangen.`);
  floatText(w.x, w.y - 1.4, 'Gefangen!', '#ffe27a', true);
  gainXp(8 + c.lv * 4); const pal = monFollow(); if (pal) monGainXp(pal, SP[c.s].b.reduce((a, v) => a + v, 0) / 4 * c.lv / 5 * .6, t => addSys(t));
  if (window.dqProgress) dqProgress('mcatch'); const fdm = featuredCaught(c); if (fdm) toast(fdm);
  if (w.leg) addSys(`Legendär! ${SP[c.s].n} hat sich dir angeschlossen.`);
  if (evoQueue.length) setTimeout(runEvolutions, 900);
  dirty();
}
// Knopf
(function () {
  const acts = document.getElementById('actions'); if (!acts) return;
  const b = document.createElement('button'); b.className = 'act crys'; b.id = 'bCrys'; b.setAttribute('aria-label', 'Kristall werfen'); b.hidden = true;
  b.innerHTML = '<i class="gem"></i><span class="pct"></span><span class="cnt"></span>';
  const sw = document.createElement('button'); sw.className = 'act crysw'; sw.id = 'bCrysW'; sw.setAttribute('aria-label', 'Kristallart wechseln'); sw.hidden = true;
  acts.append(b, sw);
  b.addEventListener('click', throwCrys);
  sw.addEventListener('click', () => { const ks = ['b', 'g', 'm'].filter(k => me.mon.cr[k] > 0); if (!ks.length) return; const i = ks.indexOf(rtCrys); rtCrys = ks[(i + 1) % ks.length]; sfx.clang(); upd(true); });
  let last = '';
  function upd(force) {
    const w = me.mon && me.mon.started && scene === 'world' && !me.dead ? catchTarget() : null, k = w ? bestCrys() : null;
    const key = w ? `${k}|${Math.round(catchP(wildMake(w), k || 'b') * 100)}|${k ? me.mon.cr[k] : 0}` : '';
    if (key === last && !force) return; last = key;
    b.hidden = sw.hidden = !w;
    if (!w) return;
    b.dataset.k = k || 'b'; sw.textContent = { b: 'B', g: 'G', m: 'M' }[k || 'b'];
    b.querySelector('.pct').textContent = k ? Math.round(catchP(w, k) * 100) + ' %' : '–';
    b.querySelector('.cnt').textContent = k ? me.mon.cr[k] : 0; b.classList.toggle('empty', !k);
  }
  setInterval(upd, 250);
})();

// ---------- Zeichnen ----------
const _drawMonSpriteRT = drawMonSprite;
drawMonSprite = function (sid, sh, X, Y, z, face, now, opt = {}) {
  const top = _drawMonSpriteRT.call(this, sid, sh, X + (opt.ox || 0), Y, z, face, now, opt);
  if (opt.flash > 0) { const s = MS.get(sid, sh), sc = z * (opt.scale || 1.35); ctx.save(); ctx.translate(Math.round(X + (opt.ox || 0)), Math.round(Y)); if (face < 0) ctx.scale(-1, 1); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = opt.flash; ctx.drawImage(s.c, -s.ax * sc, -s.ay * sc, s.c.width * sc, s.c.height * sc); ctx.restore(); }
  return top;
};
function drawGem(X, Y, z, k, rot, glow) {
  const col = k === 'm' ? ['#d8a0ff', '#7a3ad8'] : k === 'g' ? ['#ffd87a', '#c88a1a'] : ['#9fe8ff', '#2a8ac8'];
  ctx.save(); ctx.translate(X, Y); ctx.rotate(rot || 0); const s = z * 1.1;
  if (glow) { ctx.globalAlpha = .35 + .2 * Math.sin(performance.now() / 90); circ(ctx, 0, 0, 12 * s, '#fff6c0'); ctx.globalAlpha = 1; }
  ctx.fillStyle = col[1]; ctx.beginPath(); ctx.moveTo(0, -8 * s); ctx.lineTo(6 * s, 0); ctx.lineTo(0, 8 * s); ctx.lineTo(-6 * s, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = col[0]; ctx.beginPath(); ctx.moveTo(0, -8 * s); ctx.lineTo(6 * s, 0); ctx.lineTo(0, 1 * s); ctx.lineTo(-6 * s, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillRect(-2 * s, -5 * s, 2 * s, 3 * s);
  ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, -8 * s); ctx.lineTo(6 * s, 0); ctx.lineTo(0, 8 * s); ctx.lineTo(-6 * s, 0); ctx.closePath(); ctx.stroke();
  ctx.restore();
}
window.extraEnts = function (list, x0, y0, x1, y1, world) {
  if (!world || !me.mon) return;
  const now = performance.now();
  crysTick(now);
  for (const w of WILD) if (w.x > x0 - 3 && w.x < x1 + 3 && w.y > y0 - 3 && w.y < y1 + 4) list.push({ y: w.y, k: 'x', draw: (s, cam, z, nw) => {
    wildMake(w);
    const X = w.x * s - cam.cx, Y = w.y * s - cam.cy, C = w.catching;
    if (C && C.phase === 'sit') { const el = nw - C.t0, ph = (el % 650) / 650, wig = Math.floor(el / 650); const rot = wig >= 1 && wig <= C.pass && ph < .5 ? Math.sin(ph / .5 * Math.PI * 3) * .45 : 0; ell(ctx, X, Y, 7 * z, 2.5 * z, 'rgba(0,0,0,.3)'); drawGem(X, Y - 8 * z, z * 1.3, C.k, rot, C.ok && el > 1950); return null; }
    if (C && C.phase === 'fly') { const k = clamp((nw - C.t0) / 450, 0, 1); drawMonSprite(w.sid, w.sh, X, Y, z, w.face, nw, { alpha: 1 - k * .3, flash: k }); return null; }
    if (w.leg) { ctx.save(); ctx.globalAlpha = .25 + .1 * Math.sin(nw / 300); ell(ctx, X, Y, 26 * z, 9 * z, ELEM[SP[w.sid].el].col); ctx.restore(); }
    if (w.aggro && !w.owner) { ctx.save(); ctx.globalAlpha = .5; ell(ctx, X, Y + z, 11 * z, 4 * z, 'rgba(255,70,50,.55)'); ctx.restore(); }
    if (w.owner) { ctx.save(); ctx.globalAlpha = .6; ell(ctx, X, Y + z, 11 * z, 4 * z, 'rgba(120,170,255,.6)'); ctx.restore(); }
    const lk = nw - w.lunge < 250 ? Math.sin((nw - w.lunge) / 250 * Math.PI) * 7 * z * (w.face || 1) : 0;
    const fl = nw - w.hitAt < 200 ? .8 * (1 - (nw - w.hitAt) / 200) : 0;
    if (w.alpha) { ctx.save(); ctx.globalAlpha = .3 + .1 * Math.sin(nw / 250); ell(ctx, X, Y, 30 * z, 10 * z, '#ff4a3a'); ctx.restore(); }
    const top = drawMonSprite(w.sid, w.sh, X, Y, z, w.face, nw, { moving: w.moving, seed: w.hx, glow: w.leg, ox: lk, flash: fl, scale: w.alpha ? 2.4 : undefined });
    if (w.alpha) drawCrown(X, top - 2 * z, z, nw);
    if (w.frozen && nw < w.frozen) { ctx.save(); ctx.globalAlpha = .35; ell(ctx, X, Y - 8 * z, 12 * z, 12 * z, '#bfeaff'); ctx.restore(); }
    const pct = Math.round(w.c.hp / wMax(w) * 100), near = Math.hypot(w.x - me.x, w.y - me.y) < 5;
    if (near || w.leg || pct < 100 || w.owner) return { X, Y: top - 4 * z + 62 * z, label: `${w.alpha ? '♛ Alpha-' : me.mon.caught[w.sid] ? '◆ ' : ''}${SP[w.sid].n}  ${w.c.lv}`, sign: w.leg || w.alpha, mine: w.aggro && !w.owner, hp: pct < 100 ? pct : null, z };
    return null;
  } });
  const c = monFollow();
  if (c) list.push({ y: pet.y, k: 'x', draw: (s, cam, z, nw) => {
    const X = pet.x * s - cam.cx, Y = pet.y * s - cam.cy, lk = nw - (pet.lungeAt || 0) < 250 ? Math.sin((nw - pet.lungeAt) / 250 * Math.PI) * 7 * z * (pet.face || 1) : 0;
    const fl = nw - (pet.hitAt || 0) < 200 ? .8 : 0;
    const top = drawMonSprite(c.s, c.sh, X, Y, z, pet.face, nw, { moving: pet.moving, alpha: c.hp > 0 ? 1 : .45, ox: lk, flash: fl });
    const mx = monStats(c).hp; if (c.hp < mx) return { X, Y: top - 4 * z + 62 * z, label: `${monName(c)}  ${c.lv}`, npc: true, hp: Math.round(c.hp / mx * 100), z };
    return null;
  } });
  for (const p of RTP) list.push({ y: p.y + .5, k: 'x', draw: (s, cam, z) => { const X = p.x * s - cam.cx, Y = p.y * s - cam.cy; ctx.save(); ctx.globalAlpha = .35; circ(ctx, X, Y, 9 * z, p.col); ctx.globalAlpha = 1; circ(ctx, X, Y, 5 * z, p.col); circ(ctx, X - z, Y - z, 2.2 * z, '#fff'); ctx.restore(); return null; } });
  for (const g of RTC) list.push({ y: g.y + 1, k: 'x', draw: (s, cam, z, nw) => { drawGem(g.x * s - cam.cx, g.y * s - cam.cy, z * 1.2, g.k, (nw - g.t0) / 60); return null; } });
};

// ---------- Interaktion: kein Rundenkampf mehr bei wilden Kreaturen ----------
const _interactablesRT = interactables;
interactables = function () { return _interactablesRT.apply(this, arguments).filter(it => it.kind !== 'wild'); };

// ---------- Bändigerkämpfe in Echtzeit ----------
mbStart = function (o) {
  if (o.kind !== 'trainer') return;
  if (RT) { toast('Du kämpfst bereits!'); return; }
  const pal = me.mon.team.find(c => c.hp > 0); if (!pal) return;
  if (!monFollow() || monFollow().hp <= 0) me.mon.follow = pal.u;
  RT = { o, queue: o.foes.slice(), live: [], total: o.foes.length, down: 0, cx: me.x, cy: me.y, t0: performance.now() };
  pet.x = me.x - .8; pet.y = me.y;
  toast(`${o.name}: Kampf beginnt!`); sfx.roar && tone(392, .15, 'square', .03); [392, 523, 659, 784].forEach((f, i) => tone(f, .12, 'square', .03, i * .08));
  rtSpawnNext(); rtSpawnNext();
};
function rtSpawnNext() {
  if (!RT || !RT.queue.length) return;
  const c = RT.queue.shift(), f = FACE[me.dir], a = Math.random() * 6.28;
  const [x, y] = freeSpot(me.x + f[0] * 3 + Math.cos(a) * 1.2, me.y + f[1] * 3 + Math.sin(a) * 1.2);
  const w = { sid: c.s, lv: c.lv, x, y, hx: x, hy: y, face: -1, born: performance.now(), sh: 0, owner: true, c, aggro: true, angry: true, atkAt: performance.now() + 600, hitAt: 0, target: 'pet', wander: null };
  WILD.push(w); RT.live.push(w); dexSee(c.s);
  effects.push({ k: 'pillar', x, y, t: performance.now(), col: '150,190,255' }); floatText(x, y - 1.6, `${RT.o.name.split(' ').pop()} schickt ${SP[c.s].n}!`, '#9fc8ff', true);
}
function rtFoeDown(w) {
  RT.live = RT.live.filter(x => x !== w); RT.down++;
  if (RT.queue.length) setTimeout(rtSpawnNext, 700);
  else if (!RT.live.length) rtEnd('won');
}
function rtTick(now) {
  if (!RT) return;
  const d = Math.hypot(me.x - RT.cx, me.y - RT.cy);
  if (me.dead || d > 16) { toast(me.dead ? 'Du bist gefallen. Der Kampf ist verloren.' : 'Du bist geflohen. Der Kampf ist verloren.'); rtEnd('lost'); }
}
function rtEnd(res) {
  if (!RT) return; const o = RT.o;
  for (const w of RT.live) { const i = WILD.indexOf(w); if (i >= 0) WILD.splice(i, 1); }
  RT = null;
  if (res === 'won') { me.mon.wins++; if (window.dqProgress) dqProgress('mwin'); sfx.ach(); toast(`Du hast gegen ${o.name} gewonnen!`); }
  else if (res === 'lost') { const lost = Math.min(300, Math.floor(me.gold * .05)); me.gold -= lost; if (lost) addSys(`Niederlage gegen ${o.name}. Du verlierst ${lost} Gold.`); }
  try { o.onEnd && o.onEnd(res); } catch (e) { console.error(e); }
  dirty();
}
// HUD: Bändigerkampf-Anzeige und Begleiter-Leben am Knopf
(function () {
  const bar = document.createElement('div'); bar.className = 'rt-banner'; bar.hidden = true; $('game').append(bar);
  const bm = document.getElementById('bMon'); let hb = null; if (bm) { hb = document.createElement('i'); hb.className = 'pal-hp'; bm.append(hb); }
  setInterval(() => {
    if (RT) { bar.hidden = false; bar.textContent = `${RT.o.name} · ${RT.down}/${RT.total} besiegt`; } else bar.hidden = true;
    const c = me.mon && monFollow(); if (hb) { hb.style.display = c ? '' : 'none'; if (c) { const f = c.hp / monStats(c).hp; hb.style.setProperty('--f', f); hb.style.background = f > .5 ? '#5fd04a' : f > .2 ? '#e8c03a' : '#e0503a'; } }
  }, 250);
})();
window.rtInCombat = () => performance.now() - rtCombatAt < 6000;
// Kräutertrank für den Begleiter im Kreaturen-Fenster
const _renderMonDetailRT = renderMonDetail;
renderMonDetail = function (box, c) {
  _renderMonDetailRT.apply(this, arguments);
  const d = box.lastElementChild; if (!d) return;
  const row = el('div', 'row'), mx = monStats(c).hp;
  const b = el('button', 'btn small', `Kräutertrank geben (${me.mon.it.heal})`); b.disabled = !me.mon.it.heal || c.hp >= mx;
  b.addEventListener('click', () => { if (!me.mon.it.heal) return; me.mon.it.heal--; c.hp = Math.min(mx, c.hp + 60 + Math.round(mx * .2)); sfx.heal(); renderSheet(); dirty(); });
  row.append(b); d.append(row);
};

function drawCrown(X, Y, z, now) {
  const b = Math.sin(now / 300) * 1.5 * z; ctx.save(); ctx.translate(X, Y + b);
  ctx.fillStyle = '#3a2408'; ctx.fillRect(-9 * z, -2 * z, 18 * z, 7 * z);
  ctx.fillStyle = '#ffd23a'; ctx.beginPath(); ctx.moveTo(-8 * z, 4 * z); ctx.lineTo(-8 * z, -6 * z); ctx.lineTo(-4 * z, -1 * z); ctx.lineTo(0, -8 * z); ctx.lineTo(4 * z, -1 * z); ctx.lineTo(8 * z, -6 * z); ctx.lineTo(8 * z, 4 * z); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e0403a'; ctx.fillRect(-1 * z, 0, 2 * z, 2 * z); ctx.fillStyle = '#fff6c0'; ctx.fillRect(-7 * z, 1 * z, 2 * z, 1 * z);
  ctx.restore();
}
// ---------- Alpha-Kreaturen: ein Boss pro Gebiet, täglich neu ----------
const ALPHAS = [
  { sid: 'blütenhirsch', x: CX - 15, y: CY + 9, lv: 18, area: 'Grünland' },
  { sid: 'pilzwächter', x: CX + 9, y: CY + 27, lv: 26, area: 'Südsumpf' },
  { sid: 'gletscherlöwe', x: CX - 7, y: CY - 30, lv: 32, area: 'Nordwald' },
  { sid: 'knochenratte', x: CX - 37, y: CY - 9, lv: 34, area: 'Westruinen' },
  { sid: 'dünenschlinger', x: CX + 33, y: CY + 13, lv: 38, area: 'Ostwüste' },
  { sid: 'magmasalamander', x: LAIR.x - 11, y: LAIR.y + 9, lv: 46, area: 'Aschehort' },
];
ALPHAS.forEach(a => { const [x, y] = freeSpot(a.x, a.y); a.x = x; a.y = y; });
const alphaSaid = new Set();
function alphaTick() {
  if (scene !== 'world' || !me.mon || !me.mon.started) return;
  if (!me.mon.alphaT) me.mon.alphaT = {};
  for (const a of ALPHAS) {
    if (me.mon.alphaT[a.sid] === today() || WILD.some(w => w.alpha && w.sid === a.sid)) continue;
    if (Math.hypot(a.x - me.x, a.y - me.y) > 18) continue;
    WILD.push({ sid: a.sid, lv: a.lv, x: a.x, y: a.y, hx: a.x, hy: a.y, face: -1, born: performance.now(), sh: Math.random() < 1 / 40, alpha: true, wander: null });
    if (!alphaSaid.has(a.sid)) { alphaSaid.add(a.sid); addSys(`Ein Alpha-${SP[a.sid].n} (Stufe ${a.lv}) bewacht ${a.area}! Besiege oder fange ihn für große Belohnungen.`); }
  }
}
setInterval(() => { try { alphaTick(); } catch (e) {} }, 3000);
// Alphas nicht wegräumen
const _wildTickA = wildTick;
wildTick = function (dt, now) {
  for (const w of WILD) if (w.alpha) w.born = now;
  return _wildTickA.apply(this, arguments);
};

// ---------- Rudel ----------
const _spawnWildR = spawnWild;
spawnWild = function () {
  const n = WILD.length; _spawnWildR.apply(this, arguments);
  if (WILD.length > n && Math.random() < .3) {
    const lead = WILD[WILD.length - 1]; if (lead.leg || lead.alpha) return;
    const base = rootOf(lead.sid).id, k = 1 + (Math.random() < .5 ? 1 : 0);
    for (let i = 0; i < k; i++) { const [x, y] = freeSpot(lead.x + rnd(-1.5, 1.5), lead.y + rnd(-1.5, 1.5)); WILD.push({ sid: base, lv: Math.max(2, lead.lv - rint(1, 4)), x, y, hx: x, hy: y, face: lead.face, born: performance.now(), sh: Math.random() < 1 / 220, wander: null, pack: lead }); }
  }
};
// Rudel verteidigen sich gemeinsam
const _hurtWildR = hurtWild;
hurtWild = function (w, dmg, by, opts) {
  const r = _hurtWildR.apply(this, arguments);
  const lead = w.pack || w; for (const o of WILD) if (o !== w && (o === lead || o.pack === lead) && !o.aggro && o.c) { o.aggro = true; o.target = by; }
  return r;
};

// ---------- Partner-Fähigkeit (eigener Knopf) ----------
const PSKILL = {
  glut: { n: 'Flammenatem', d: 'Feuer auf alle Gegner um deinen Begleiter.', cd: 18000 },
  flut: { n: 'Heilwelle', d: 'Heilt dich und deinen Begleiter um 35 %.', cd: 25000 },
  flora: { n: 'Dornenranken', d: 'Fesselt alle Gegner in der Nähe für 3 Sekunden und verletzt sie.', cd: 20000 },
  sturm: { n: 'Kettenblitz', d: 'Ein Blitz springt auf bis zu 4 Gegner.', cd: 16000 },
  fels: { n: 'Felsschild', d: 'Du bist 4 Sekunden unverwundbar.', cd: 24000 },
  frost: { n: 'Eissturm', d: 'Friert alle Gegner in der Nähe ein.', cd: 22000 },
  schatten: { n: 'Seelenraub', d: 'Starker Treffer auf den nächsten Gegner, du wirst um den Schaden geheilt.', cd: 18000 },
  licht: { n: 'Segen', d: '+25 % Angriff für 12 Sekunden, Begleiter wird geheilt.', cd: 26000 },
};
let pskillAt = 0;
function foesAround(x, y, r) { const a = []; for (const w of WILD) if (w.c && !w.catching && (w.aggro || w.owner || w === rtLastTarget) && Math.hypot(w.x - x, w.y - y) < r) a.push({ w }); for (const m of viewMonsters()) if (Math.hypot(m.x - x, m.y - y) < r) a.push({ m }); return a; }
function skillHit(t, c, mult, col, extra = {}) {
  if (t.w) { const mv = bestMove(c, SP[t.w.sid].el), r = rtDmg(c, t.w.c, mv); hurtWild(t.w, Math.round(r.dmg * mult), 'pet', { eff: r.eff, col }); if (extra.freeze) t.w.frozen = performance.now() + 3000; return Math.round(r.dmg * mult); }
  if (t.m) { dealDamage(t.m, clamp(monStats(c).atk / Math.max(1, atkNow()), .3, 2) * mult, { noCrit: true, col, freeze: !!extra.freeze }); return Math.round(monStats(c).atk * mult); }
  return 0;
}
function usePartnerSkill() {
  const c = monFollow(), now = performance.now();
  if (!c) { toast('Du hast keinen Begleiter dabei.'); return; }
  if (c.hp <= 0) { toast(`${monName(c)} ist erschöpft.`); return; }
  if (now < pskillAt) return;
  const el2 = SP[c.s].el, S2 = PSKILL[el2], col = ELEM[el2].col; pskillAt = now + S2.cd;
  floatText(pet.x, pet.y - 1.6, S2.n + '!', col, true); pet.lungeAt = now; rtCombatAt = now;
  const lvlM = 1.4 + c.lv / 60;
  if (el2 === 'glut') { for (const t of foesAround(pet.x, pet.y, 3)) skillHit(t, c, lvlM, col); effects.push({ k: 'boom', x: pet.x, y: pet.y, t: now }); sfx.fire(); shake(5, 200); }
  else if (el2 === 'flut') { me.hp = Math.min(ST.maxHp, me.hp + Math.round(ST.maxHp * .35)); c.hp = Math.min(monStats(c).hp, c.hp + Math.round(monStats(c).hp * .35)); effects.push({ k: 'pillar', x: me.x, y: me.y, t: now, col: '120,190,255' }); sfx.heal(); }
  else if (el2 === 'flora') { for (const t of foesAround(pet.x, pet.y, 3.6)) skillHit(t, c, .8, col, { freeze: true }); effects.push({ k: 'whirl', x: pet.x, y: pet.y, t: now }); sfx.whirl(); }
  else if (el2 === 'sturm') { const ts = foesAround(pet.x, pet.y, 5.5).slice(0, 4); for (const t of ts) { skillHit(t, c, lvlM * .9, col); const o = t.w || t.m; effects.push({ k: 'pillar', x: o.x, y: o.y, t: now, col: '255,230,80' }); } tone(1600, .15, 'square', .04, 0, .3); shake(4, 160); }
  else if (el2 === 'fels') { me.invulnUntil = now + 4000; effects.push({ k: 'pillar', x: me.x, y: me.y, t: now, col: '200,160,110' }); sfx.clang(); }
  else if (el2 === 'frost') { for (const t of foesAround(pet.x, pet.y, 3.6)) skillHit(t, c, 1, col, { freeze: true }); effects.push({ k: 'frost', x: pet.x, y: pet.y, t: now }); sfx.frost(); }
  else if (el2 === 'schatten') { const t = foesAround(pet.x, pet.y, 6)[0]; if (t) { const d = skillHit(t, c, lvlM * 1.6, col); me.hp = Math.min(ST.maxHp, me.hp + d); floatText(me.x, me.y - 1.3, '+' + d, '#7bd35b'); } sfx.boom(); }
  else if (el2 === 'licht') { me.buffUntil = now + 12000; c.hp = Math.min(monStats(c).hp, c.hp + Math.round(monStats(c).hp * .5)); effects.push({ k: 'pillar', x: me.x, y: me.y, t: now, col: '255,240,160' }); sfx.shrine(); }
  dirty();
}
(function () {
  const acts = document.getElementById('actions'); if (!acts) return;
  const b = document.createElement('button'); b.className = 'act pskill'; b.id = 'bPSkill'; b.setAttribute('aria-label', 'Partner-Fähigkeit'); b.hidden = true;
  const cv = document.createElement('canvas'); cv.width = 34; cv.height = 34; b.append(cv);
  acts.append(b); b.addEventListener('click', usePartnerSkill);
  let lk = '';
  setInterval(() => {
    const c = me.mon && me.mon.started && scene === 'world' ? monFollow() : null; b.hidden = !c; if (!c) return;
    const left = Math.max(0, pskillAt - performance.now()), cd = PSKILL[SP[c.s].el].cd;
    b.style.setProperty('--cd', (left / cd * 100) + '%'); b.style.setProperty('--elc', ELEM[SP[c.s].el].col); b.classList.toggle('ko', c.hp <= 0);
    b.title = PSKILL[SP[c.s].el].n;
    const key = c.s + c.sh; if (key !== lk) { lk = key; const g = cv.getContext('2d'); g.clearRect(0, 0, 34, 34); g.imageSmoothingEnabled = false; const s = MS.get(c.s, c.sh), k = Math.min(2, 32 / Math.max(s.c.width, s.c.height)); g.drawImage(s.c, (34 - s.c.width * k) / 2, 34 - s.c.height * k - 1, s.c.width * k, s.c.height * k); }
  }, 200);
})();
// Fähigkeit im Kreaturen-Fenster erklären
const _renderMonDetailPS = renderMonDetail;
renderMonDetail = function (box, c) { _renderMonDetailPS.apply(this, arguments); const d = box.lastElementChild; if (d) { const S2 = PSKILL[SP[c.s].el]; d.append(el('small', 'muted', `Partner-Fähigkeit: ${S2.n} – ${S2.d}` + (rideable(c) ? ' · Kann geritten werden!' : ''))); } };

// ---------- Reiten auf Kreaturen ----------
function rideable(c) { const s = SP[c.s]; return !!(s.leg || (s.pre && SP[s.pre].pre) || ['dünenschlinger', 'magmasalamander', 'panzerkrabbe'].includes(s.id)); }
const rideCre = () => { const c = monFollow(); return c && c.hp > 0 && rideable(c) ? c : null; };
const _toggleRideR = toggleRide;
toggleRide = function () {
  const c = rideCre();
  if (c && scene === 'world' && !me.dead) { me.riding = !me.riding; if (me.riding) { tone(330, .3, 'sawtooth', .03, 0, 1.4); toast(`Du reitest auf ${monName(c)}!`); } sendPresence(); return; }
  return _toggleRideR.apply(this, arguments);
};
const _drawMyHorseR = window.drawMyHorse;
window.drawMyHorse = function (X, Y, z, face, moving, now) {
  const c = rideCre(); if (!c) return _drawMyHorseR ? _drawMyHorseR.apply(this, arguments) : drawHorse(X, Y, z, face, moving, now);
  const s = MS.get(c.s, c.sh), sc = Math.max(1.2, 26 / s.c.height) * z;
  drawMonSprite(c.s, c.sh, X, Y + 2 * z, z, face, now, { moving, scale: sc / z });
};
let rideWas = false;
setInterval(() => {
  const c = rideCre(), on = !!(c && me.riding);
  if (on) { const s = SP[c.s]; window.MOUNT_SPD = s.leg ? 1.45 : s.a === 'bird' ? 1.35 : 1.2; }
  else if (rideWas && typeof applyMount === 'function') applyMount();
  if (!c && me.riding && !me.horse) me.riding = false;
  rideWas = on;
  const bh = document.getElementById('bHorse'); if (bh && c && !me.horse) { bh.hidden = false; bh.textContent = me.riding ? 'Absteigen' : 'Reiten'; }
}, 250);
// Begleiter nicht doppelt zeichnen, wenn man auf ihm reitet
const _extraEntsR = window.extraEnts;
window.extraEnts = function (list, x0, y0, x1, y1, world) {
  const n = list.length; _extraEntsR.apply(this, arguments);
  if (me.riding && rideCre()) { const c = monFollow(); for (let i = list.length - 1; i >= n; i--) if (list[i].y === pet.y && list[i].k === 'x') { list.splice(i, 1); break; } }
};
const _petTickR = petTick;
petTick = function (dt, now) { if (me.riding && rideCre()) { pet.x = me.x; pet.y = me.y; return; } return _petTickR.apply(this, arguments); };
